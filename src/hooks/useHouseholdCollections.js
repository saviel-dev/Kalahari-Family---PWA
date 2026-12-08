import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applyHouseholdCollectionChanges,
  ensureHouseholdForUser,
  HOUSEHOLD_COLLECTIONS,
  migrateLegacyLocalData,
  reportFirestoreError,
  subscribeToHouseholdCollection,
} from "../services/householdStore";

function createEmptyCollections() {
  return Object.fromEntries(HOUSEHOLD_COLLECTIONS.map((name) => [name, []]));
}

const EMPTY_COLLECTIONS = createEmptyCollections();
const API_OWNED_COLLECTIONS = new Set([
  "people",
  "departments",
  "tasks",
  "events",
]);
const FIRESTORE_COLLECTIONS = HOUSEHOLD_COLLECTIONS.filter(
  (name) => !API_OWNED_COLLECTIONS.has(name)
);

function recordsDiffer(left, right) {
  try {
    return JSON.stringify(left) !== JSON.stringify(right);
  } catch {
    return left !== right;
  }
}

function getCollectionChanges(previous, next) {
  const previousById = new Map(previous.map((record) => [record.id, record]));
  const nextById = new Map();
  next.forEach((record) => {
    if (typeof record?.id !== "string" || !record.id.trim() || record.id.includes("/")) {
      throw new Error("No se puede guardar un registro sin un identificador válido.");
    }
    nextById.set(record.id, record);
  });

  const changes = [];
  nextById.forEach((record, id) => {
    const previousRecord = previousById.get(id);
    if (!previousRecord || recordsDiffer(previousRecord, record)) {
      changes.push({ type: "save", record });
    }
  });
  previousById.forEach((record, id) => {
    if (!nextById.has(id)) changes.push({ type: "delete", id });
  });
  return changes;
}

export default function useHouseholdCollections(userId) {
  const [collections, setCollections] = useState(createEmptyCollections);
  const [connectedUserId, setConnectedUserId] = useState("");
  const [status, setStatus] = useState("idle");
  const [householdId, setHouseholdId] = useState("");
  const [membershipRole, setMembershipRole] = useState("");
  const collectionsRef = useRef(collections);
  const connectionRef = useRef({
    userId: "",
    householdId: "",
    ready: new Promise(() => {}),
  });
  const writeQueuesRef = useRef({});

  const replaceCollection = useCallback((name, records) => {
    const nextCollections = { ...collectionsRef.current, [name]: records };
    collectionsRef.current = nextCollections;
    setCollections(nextCollections);
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = [];
    let rejectInitialSnapshots;
    const connection = {
      userId: userId || "",
      householdId: "",
      ready: new Promise(() => {}),
    };
    connectionRef.current = connection;
    writeQueuesRef.current = {};
    collectionsRef.current = createEmptyCollections();
    setCollections(collectionsRef.current);
    setConnectedUserId("");
    setHouseholdId("");
    setMembershipRole("");

    if (!userId) {
      setStatus("idle");
      return () => {
        active = false;
      };
    }

    setStatus("connecting");
    const connect = async () => {
      const household = await ensureHouseholdForUser(userId);
      if (!active) return;

      connection.householdId = household.householdId;
      setConnectedUserId(userId);
      setHouseholdId(household.householdId);
      setMembershipRole(household.role);
      await migrateLegacyLocalData(
        household.householdId,
        userId,
        API_OWNED_COLLECTIONS
      );
      if (!active) return;

      try {
        await new Promise((resolve, reject) => {
          rejectInitialSnapshots = reject;
          const receivedInitialSnapshot = new Set();
          FIRESTORE_COLLECTIONS.forEach((name) => {
            let receivedSnapshot = false;
            const stop = subscribeToHouseholdCollection(
              household.householdId,
              name,
              (records) => {
                if (!active) return;
                replaceCollection(name, records);
                if (!receivedSnapshot) {
                  receivedSnapshot = true;
                  receivedInitialSnapshot.add(name);
                  if (receivedInitialSnapshot.size === FIRESTORE_COLLECTIONS.length) {
                    resolve();
                  }
                }
              },
              (error) => {
                if (!receivedSnapshot) {
                  reject(error);
                } else {
                  reportFirestoreError(error, `sincronizar ${name}`);
                }
              }
            );
            unsubscribe.push(stop);
          });
        });
      } catch (error) {
        unsubscribe.splice(0).forEach((stop) => stop());
        throw error;
      }

      if (active) setStatus("ready");
    };

    connection.ready = connect();
    connection.ready.catch((error) => {
      if (!active) return;
      setStatus("error");
      reportFirestoreError(error, "conectar los datos del hogar");
    });

    return () => {
      active = false;
      if (rejectInitialSnapshots) {
        rejectInitialSnapshots(new Error("La sesión cambió durante la sincronización."));
      }
      unsubscribe.forEach((stop) => stop());
    };
  }, [userId, replaceCollection]);

  const setCollection = useCallback(
    (name, updater) => {
      if (!FIRESTORE_COLLECTIONS.includes(name)) {
        return Promise.reject(new Error(`Colección de hogar no permitida: ${name}`));
      }

      const previous = collectionsRef.current[name] || [];
      const next =
        typeof updater === "function" ? updater(previous) : updater;
      if (!Array.isArray(next)) {
        return Promise.reject(new Error(`Los datos de ${name} deben ser una lista.`));
      }

      let changes;
      try {
        changes = getCollectionChanges(previous, next);
      } catch (error) {
        reportFirestoreError(error, `validar ${name}`);
        return Promise.resolve(false);
      }

      if (changes.length === 0) return Promise.resolve(true);

      replaceCollection(name, next);
      const connection = connectionRef.current;
      const persistence = (writeQueuesRef.current[name] || Promise.resolve())
        .then(() => connection.ready)
        .then(async () => {
          if (connectionRef.current !== connection) {
            return false;
          }
          const activeHouseholdId = connection.householdId;
          if (!activeHouseholdId) {
            throw new Error("No hay un hogar activo para guardar este registro.");
          }
          await applyHouseholdCollectionChanges(
            activeHouseholdId,
            name,
            changes
          );
          return true;
        })
        .catch((error) => {
          if (connectionRef.current !== connection) {
            return false;
          }
          reportFirestoreError(error, `guardar ${name}`);
          if (collectionsRef.current[name] === next) {
            replaceCollection(name, previous);
          }
          return false;
        });

      writeQueuesRef.current[name] = persistence.then(() => undefined);
      return persistence;
    },
    [replaceCollection]
  );

  const collectionSetters = useMemo(
    () =>
      Object.fromEntries(
        HOUSEHOLD_COLLECTIONS.map((name) => [
          name,
          (updater) => setCollection(name, updater),
        ])
      ),
    [setCollection]
  );

  const visibleCollections =
    connectedUserId === userId ? collections : EMPTY_COLLECTIONS;

  return {
    collections: visibleCollections,
    collectionSetters,
    householdId,
    membershipRole,
    status,
  };
}