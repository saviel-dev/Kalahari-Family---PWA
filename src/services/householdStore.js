import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { firebaseAuth, firestoreDb } from "../firebase";
import { LEGACY_DEMO_IDS } from "../data/dashboardData";

export const HOUSEHOLD_COLLECTIONS = [
  "tasks",
  "projects",
  "events",
  "approvals",
  "issues",
  "maintenance",
  "departments",
  "activity",
  "people",
  "teams",
  "reminders",
  "memoryRecords",
  "recommendations",
  "documents",
  "assets",
  "inventory",
  "businesses",
  "transactions",
  "settings",
  "coachSessions",
];

const LEGACY_LOCAL_COLLECTIONS = [
  { collection: "tasks", storageKey: "kalahari_tasks_v2", demoKey: "tasks" },
  { collection: "projects", storageKey: "kalahari_projects_v2", demoKey: "projects" },
  { collection: "events", storageKey: "kalahari_events_v2", demoKey: "events" },
  { collection: "approvals", storageKey: "kalahari_approvals_v2", demoKey: "approvals" },
  { collection: "issues", storageKey: "kalahari_issues_v2", demoKey: "issues" },
  { collection: "maintenance", storageKey: "kalahari_maintenance_v2", demoKey: "maintenance" },
  { collection: "departments", storageKey: "kalahari_departments_v2", demoKey: "departments" },
  { collection: "activity", storageKey: "kalahari_activity_v2", demoKey: "activity" },
  { collection: "people", storageKey: "kalahari_people_v1", demoKey: "people" },
  { collection: "teams", storageKey: "kalahari_teams_v1", demoKey: "teams" },
  {
    collection: "coachSessions",
    storageKey: "kalahari_coach_sessions_v3",
    demoKey: "coachConversations",
  },
];

const BATCH_SIZE = 450;

function requireDatabase() {
  if (!firestoreDb) {
    throw new Error("Firestore no está disponible. Revisa la configuración de Firebase.");
  }
  return firestoreDb;
}

function assertCollectionName(collectionName) {
  if (!HOUSEHOLD_COLLECTIONS.includes(collectionName)) {
    throw new Error(`Colección de hogar no permitida: ${collectionName}`);
  }
}

function assertDocumentId(id) {
  if (typeof id !== "string" || !id.trim() || id.includes("/")) {
    throw new Error("El registro debe tener un identificador válido para Firestore.");
  }
}

function reportFirestoreError(error, operation) {
  console.error(`[Firestore] ${operation}`, error);
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("kalahari:backend-error", {
        detail: { message: getFirestoreErrorMessage(error, operation) },
      })
    );
  }
}

export function getFirestoreErrorMessage(error, operation = "completar la operación") {
  const technicalDetail =
    typeof error?.message === "string" && error.message.trim()
      ? ` Detalle técnico: ${error.message}`
      : "";

  if (error?.code === "permission-denied") {
    return `Firestore rechazó la operación (${operation}). Revisa las reglas de acceso publicadas.`;
  }
  if (error?.code === "unavailable") {
    return `No se pudo contactar con Cloud Firestore (${operation}). Comprueba la conexión y que exista la base de datos predeterminada en Firebase Console > Build > Firestore Database.${technicalDetail}`;
  }
  if (error?.code === "failed-precondition") {
    return `Firestore requiere configuración antes de ${operation}. Confirma que la base de datos esté creada y habilitada.${technicalDetail}`;
  }
  if (error?.code === "not-found") {
    return `No se encontró la base o el recurso de Firestore necesario para ${operation}. Confirma que la base de datos predeterminada esté creada.${technicalDetail}`;
  }
  if (error?.code === "deadline-exceeded") {
    return `La conexión con Firestore tardó demasiado al ${operation}. Revisa la red e inténtalo de nuevo.${technicalDetail}`;
  }
  if (error?.code === "unauthenticated") {
    return "La sesión expiró. Inicia sesión de nuevo para guardar los cambios.";
  }
  return `No se pudo ${operation} en Firestore. ${error?.message || "Inténtalo de nuevo."}`;
}

export async function ensureHouseholdForUser(userId) {
  const db = requireDatabase();
  const authUser = firebaseAuth?.currentUser;
  if (!userId || !authUser || authUser.uid !== userId) {
    throw new Error("No se pudo verificar la cuenta autenticada para inicializar el hogar.");
  }

  const userRef = doc(db, "users", userId);
  const userSnapshot = await getDoc(userRef);
  let householdId = userSnapshot.exists()
    ? userSnapshot.data().householdId
    : userId;

  if (typeof householdId !== "string" || !householdId.trim()) {
    throw new Error("La cuenta no tiene un hogar de Firestore válido asociado.");
  }

  const householdRef = doc(db, "households", householdId);
  let householdSnapshot = await getDoc(householdRef);
  if (!householdSnapshot.exists()) {
    if (householdId !== userId) {
      throw new Error("El hogar asociado a esta cuenta no existe en Firestore.");
    }
    await setDoc(householdRef, {
      ownerUid: userId,
      schemaVersion: 1,
      createdAt: serverTimestamp(),
    });
    householdSnapshot = await getDoc(householdRef);
  }

  const household = householdSnapshot.data();
  if (household.ownerUid !== userId && !userSnapshot.exists()) {
    throw new Error("La cuenta no tiene permiso para inicializar este hogar.");
  }

  const memberRef = doc(db, "households", householdId, "members", userId);
  let memberSnapshot = await getDoc(memberRef);
  if (!memberSnapshot.exists() && household.ownerUid === userId) {
    await setDoc(memberRef, {
      uid: userId,
      role: "owner",
      active: true,
      createdAt: serverTimestamp(),
    });
    memberSnapshot = await getDoc(memberRef);
  }

  if (!memberSnapshot.exists() || memberSnapshot.data().active !== true) {
    throw new Error("La cuenta no tiene una membresía activa en este hogar.");
  }

  const member = memberSnapshot.data();
  if (!userSnapshot.exists()) {
    await setDoc(userRef, {
      uid: userId,
      householdId,
      role: member.role,
      createdAt: serverTimestamp(),
    });
  }

  return { householdId, role: member.role };
}

function readLegacyRecords(excludedCollections = new Set()) {
  if (typeof localStorage === "undefined") return [];

  return LEGACY_LOCAL_COLLECTIONS.flatMap(
    ({ collection: collectionName, storageKey, demoKey }) => {
      if (excludedCollections.has(collectionName)) return [];
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        throw new Error(`No se pudo leer ${storageKey} para importarlo: ${error.message}`);
      }

      if (!Array.isArray(parsed)) {
        throw new Error(`El contenido local de ${storageKey} no es una lista válida.`);
      }

      const demoIds = new Set(LEGACY_DEMO_IDS[demoKey] || []);
      return parsed
        .filter((record) => !demoIds.has(record?.id))
        .map((record) => ({ collectionName, record }));
    }
  );
}

function sanitizeRecord(record) {
  if (Array.isArray(record)) {
    return record.map(sanitizeRecord);
  }
  if (record && typeof record === "object" && !(record instanceof Date)) {
    return Object.fromEntries(
      Object.entries(record)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => [key, sanitizeRecord(value)])
    );
  }
  return record;
}

export async function migrateLegacyLocalData(
  householdId,
  userId,
  excludedCollections = new Set()
) {
  const db = requireDatabase();
  assertDocumentId(userId);
  const markerRef = doc(db, "households", householdId, "meta", userId);
  const markerSnapshot = await getDoc(markerRef);
  if (markerSnapshot.exists() && markerSnapshot.data().status === "complete") {
    return { importedCount: markerSnapshot.data().importedCount || 0 };
  }

  const legacyRecords = readLegacyRecords(excludedCollections);
  const existingIdsByCollection = new Map();
  for (const { collectionName } of legacyRecords) {
    if (existingIdsByCollection.has(collectionName)) continue;
    const snapshot = await getDocs(
      collection(db, "households", householdId, collectionName)
    );
    existingIdsByCollection.set(
      collectionName,
      new Set(snapshot.docs.map((entry) => entry.id))
    );
  }

  const recordsToImport = legacyRecords.filter(({ collectionName, record }) => {
    assertDocumentId(record?.id);
    return !existingIdsByCollection.get(collectionName).has(record.id);
  });

  for (let offset = 0; offset < recordsToImport.length; offset += BATCH_SIZE) {
    const batch = writeBatch(db);
    const entries = recordsToImport.slice(offset, offset + BATCH_SIZE);
    entries.forEach(({ collectionName, record }) => {
      const recordRef = doc(
        db,
        "households",
        householdId,
        collectionName,
        record.id
      );
      batch.set(recordRef, {
        ...sanitizeRecord(record),
        id: record.id,
        serverUpdatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }

  await setDoc(markerRef, {
    status: "complete",
    importedCount: recordsToImport.length,
    completedAt: serverTimestamp(),
  });

  return { importedCount: recordsToImport.length };
}

export function subscribeToHouseholdCollection(
  householdId,
  collectionName,
  onRecords,
  onError
) {
  const db = requireDatabase();
  assertCollectionName(collectionName);
  return onSnapshot(
    collection(db, "households", householdId, collectionName),
    (snapshot) => {
      onRecords(snapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id })));
    },
    onError
  );
}

export async function applyHouseholdCollectionChanges(
  householdId,
  collectionName,
  changes
) {
  const db = requireDatabase();
  assertCollectionName(collectionName);
  if (!Array.isArray(changes)) {
    throw new Error("Los cambios de Firestore deben enviarse como una lista.");
  }

  for (let offset = 0; offset < changes.length; offset += BATCH_SIZE) {
    const batch = writeBatch(db);
    changes.slice(offset, offset + BATCH_SIZE).forEach((change) => {
      if (change.type === "save") {
        assertDocumentId(change.record?.id);
        batch.set(
          doc(
            db,
            "households",
            householdId,
            collectionName,
            change.record.id
          ),
          {
            ...sanitizeRecord(change.record),
            id: change.record.id,
            serverUpdatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        return;
      }

      if (change.type === "delete") {
        assertDocumentId(change.id);
        batch.delete(
          doc(db, "households", householdId, collectionName, change.id)
        );
        return;
      }

      throw new Error(`Tipo de cambio no permitido en ${collectionName}.`);
    });
    await batch.commit();
  }
}

export { reportFirestoreError };