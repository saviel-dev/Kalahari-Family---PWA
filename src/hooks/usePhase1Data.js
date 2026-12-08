import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { phase1Api } from "../services/phase1Api";

const API_COLLECTIONS = ["people", "departments", "tasks", "events"];

const PERSON_CATEGORY_TO_UI = {
  adult_household_member: "Miembro del hogar",
  extended_family: "Familia extendida",
  employee: "Empleado",
  independent_contractor: "Contratista independiente",
  service_provider: "Prestador de servicios",
  supplier: "Proveedor",
  pending_confirmation: "Por confirmar",
};

const PERSON_CATEGORY_TO_API = Object.fromEntries(
  Object.entries(PERSON_CATEGORY_TO_UI).map(([apiValue, uiValue]) => [uiValue, apiValue])
);

function mapPersonStatusToUi(status) {
  return {
    active: "Activo",
    inactive: "Inactivo",
    pending_confirmation: "Pendiente de confirmar",
  }[status] || status;
}

function mapPersonStatusToApi(status) {
  return {
    Activo: "active",
    Inactivo: "inactive",
    "Pendiente de confirmar": "pending_confirmation",
  }[status] || status;
}

function mapApiRecord(collectionName, record, departments = []) {
  if (collectionName === "people") {
    return {
      ...record,
      name: record.preferredName || record.legalName,
      category: PERSON_CATEGORY_TO_UI[record.category] || record.category,
      status: mapPersonStatusToUi(record.status),
    };
  }
  if (collectionName === "departments") {
    return {
      ...record,
      manager: record.leaderName,
      members: [],
      membersCount: 0,
    };
  }
  if (collectionName === "tasks") {
    const department = departments.find((item) => item.id === record.departmentId);
    return {
      ...record,
      assignedTo: record.ownerName,
      department: department?.name || "",
    };
  }
  if (collectionName === "events") {
    return {
      ...record,
      date: record.eventDate,
      time: record.eventTime,
      location: record.locationName,
      coordinator: record.coordinatorName,
      status: record.status === "scheduled" ? "pending" : record.status,
    };
  }
  return record;
}

function mapToApiRecord(collectionName, record, departments) {
  if (collectionName === "people") {
    return {
      legalName: record.legalName || record.name || record.preferredName,
      preferredName: record.preferredName || record.name || "",
      category:
        PERSON_CATEGORY_TO_API[record.category] ||
        record.category ||
        "adult_household_member",
      operationalRoles: Array.isArray(record.operationalRoles) ? record.operationalRoles : [],
      legalClassification: record.legalClassification || "to_be_confirmed",
      phone: record.phone || "",
      email: record.email || "",
      birthDate: record.birthDate || "",
      locationId: record.locationId || null,
      departmentId: record.departmentId || null,
      status: mapPersonStatusToApi(record.status || "active"),
      sensitiveNotes: record.sensitiveNotes || "",
    };
  }
  if (collectionName === "departments") {
    return {
      name: record.name,
      description: record.description || "",
      leaderPersonId: record.leaderPersonId || null,
      leaderName: record.leaderName || record.manager || "",
    };
  }
  if (collectionName === "tasks") {
    const department =
      departments.find((item) => item.name === record.department) || null;
    return {
      title: record.title,
      description: record.description || "",
      ownerName: record.ownerName || record.assignedTo || "",
      dueDate: record.dueDate || "",
      priority: record.priority || "medium",
      departmentId: record.departmentId || department?.id || null,
      locationId: record.locationId || null,
      status: record.status || "pending",
      visibility: record.visibility === "private" ? "private" : "organization",
    };
  }
  if (collectionName === "events") {
    return {
      title: record.title,
      purpose: record.purpose || "",
      category: record.category || "family",
      eventDate: record.eventDate || record.date || "",
      eventTime: record.eventTime || record.time || "",
      coordinatorName: record.coordinatorName || record.coordinator || "",
      locationId: record.locationId || null,
      locationName: record.locationName || record.location || "",
      participants: Array.isArray(record.participants)
        ? record.participants
        : [record.participants].filter(Boolean),
      status: record.status === "pending" ? "scheduled" : record.status || "scheduled",
      notes: record.notes || "",
    };
  }
  return {};
}

function getListResponse(collectionName, response) {
  return response[collectionName] || [];
}

function getEntityResponse(collectionName, response) {
  const entityKey = {
    people: "person",
    departments: "department",
    tasks: "task",
    events: "event",
  }[collectionName];
  return response[entityKey] || response[collectionName];
}

function dispatchApiError(error, operation) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("kalahari:backend-error", {
      detail: {
        message: `No se pudo ${operation} en la API de Kalahari. ${error?.message || "Inténtalo de nuevo."}`,
      },
    })
  );
}

const LIST_METHODS = {
  people: () => phase1Api.listPeople(),
  departments: () => phase1Api.listDepartments(),
  tasks: () => phase1Api.listTasks(),
  events: () => phase1Api.listEvents(),
};

const CREATE_METHODS = {
  people: (record) => phase1Api.createPerson(record),
  departments: (record) => phase1Api.createDepartment(record),
  tasks: (record) => phase1Api.createTask(record),
  events: (record) => phase1Api.createEvent(record),
};

const UPDATE_METHODS = {
  people: (id, record) => phase1Api.updatePerson(id, record),
  departments: (id, record) => phase1Api.updateDepartment(id, record),
  tasks: (id, record) => phase1Api.updateTask(id, record),
  events: (id, record) => phase1Api.updateEvent(id, record),
};

const DELETE_METHODS = {
  people: (id) => phase1Api.deletePerson(id),
  departments: (id) => phase1Api.deleteDepartment(id),
  tasks: (id) => phase1Api.deleteTask(id),
  events: (id) => phase1Api.deleteEvent(id),
};

export default function usePhase1Data(userId) {
  const [collections, setCollections] = useState({
    people: [],
    departments: [],
    tasks: [],
    events: [],
    locations: [],
    inboxItems: [],
    inboxAccessDenied: false,
    actionCenter: null,
  });
  const [status, setStatus] = useState("idle");
  const collectionsRef = useRef(collections);
  const queuesRef = useRef({});

  const replaceCollection = useCallback((name, records) => {
    const next = { ...collectionsRef.current, [name]: records };
    collectionsRef.current = next;
    setCollections(next);
  }, []);

  const refreshActionCenter = useCallback(async () => {
    try {
      replaceCollection("actionCenter", await phase1Api.actionCenter());
    } catch (error) {
      dispatchApiError(error, "actualizar el Centro de acciones");
    }
  }, [replaceCollection]);

  const refresh = useCallback(async () => {
    let inboxAccessDenied = false;
    const [
      peopleResponse,
      departmentsResponse,
      tasksResponse,
      eventsResponse,
      locationsResponse,
      inboxResponse,
      actionCenterResponse,
    ] =
      await Promise.all([
        phase1Api.listPeople(),
        phase1Api.listDepartments(),
        phase1Api.listTasks(),
        phase1Api.listEvents(),
        phase1Api.listLocations(),
        phase1Api.listInbox().catch((error) => {
          if (error.statusCode !== 403) throw error;
          inboxAccessDenied = true;
          return { items: [] };
        }),
        phase1Api.actionCenter(),
      ]);
    const departments = departmentsResponse.departments || [];
    const next = {
      people: (peopleResponse.people || []).map((record) =>
        mapApiRecord("people", record, departments)
      ),
      departments: departments.map((record) =>
        mapApiRecord("departments", record, departments)
      ),
      tasks: (tasksResponse.tasks || []).map((record) =>
        mapApiRecord("tasks", record, departments)
      ),
      events: (eventsResponse.events || []).map((record) =>
        mapApiRecord("events", record, departments)
      ),
      locations: locationsResponse.locations || [],
      inboxItems: inboxResponse.items || [],
      inboxAccessDenied,
      actionCenter: actionCenterResponse,
    };
    collectionsRef.current = next;
    setCollections(next);
    return next;
  }, []);

  useEffect(() => {
    let active = true;
    queuesRef.current = {};
    if (!userId) {
      const empty = {
        people: [],
        departments: [],
        tasks: [],
        events: [],
        locations: [],
        inboxItems: [],
        inboxAccessDenied: false,
        actionCenter: null,
      };
      collectionsRef.current = empty;
      setCollections(empty);
      setStatus("idle");
      return undefined;
    }

    setStatus("loading");
    refresh()
      .then(() => {
        if (active) setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        setStatus("error");
        dispatchApiError(error, "cargar los datos de Fase 1");
      });

    return () => {
      active = false;
    };
  }, [userId, refresh]);

  const setApiCollection = useCallback(
    (collectionName, updater) => {
      if (!API_COLLECTIONS.includes(collectionName)) {
        return Promise.reject(new Error(`Colección API no permitida: ${collectionName}`));
      }

      const previous = collectionsRef.current[collectionName] || [];
      const next =
        typeof updater === "function" ? updater(previous) : updater;
      if (!Array.isArray(next)) {
        return Promise.reject(new Error(`Los datos de ${collectionName} deben ser una lista.`));
      }

      const previousById = new Map(previous.map((record) => [record.id, record]));
      const nextById = new Map(next.map((record) => [record.id, record]));
      replaceCollection(collectionName, next);

      const operation = async () => {
        try {
          for (const record of next) {
            const oldRecord = previousById.get(record.id);
            const payload = mapToApiRecord(
              collectionName,
              record,
              collectionsRef.current.departments
            );
            if (!oldRecord) {
              const response = await CREATE_METHODS[collectionName](payload);
              const saved = mapApiRecord(
                collectionName,
                getEntityResponse(collectionName, response),
                collectionsRef.current.departments
              );
              replaceCollection(
                collectionName,
                (collectionsRef.current[collectionName] || []).map((item) =>
                  item.id === record.id ? saved : item
                )
              );
            } else if (JSON.stringify(oldRecord) !== JSON.stringify(record)) {
              const response = await UPDATE_METHODS[collectionName](record.id, payload);
              const saved = mapApiRecord(
                collectionName,
                getEntityResponse(collectionName, response),
                collectionsRef.current.departments
              );
              replaceCollection(
                collectionName,
                (collectionsRef.current[collectionName] || []).map((item) =>
                  item.id === record.id ? saved : item
                )
              );
            }
          }

          for (const oldRecord of previous) {
            if (nextById.has(oldRecord.id)) continue;
            const deleteMethod = DELETE_METHODS[collectionName];
            if (!deleteMethod) {
              throw new Error(`La API todavía no permite eliminar registros de ${collectionName}.`);
            }
            await deleteMethod(oldRecord.id);
          }
          if (collectionName === "tasks" || collectionName === "events") {
            await refreshActionCenter();
          }
          return true;
        } catch (error) {
          dispatchApiError(error, `guardar ${collectionName}`);
          try {
            await refresh();
          } catch (refreshError) {
            dispatchApiError(refreshError, `recargar ${collectionName}`);
          }
          return false;
        }
      };

      const queued = (queuesRef.current[collectionName] || Promise.resolve()).then(operation);
      queuesRef.current[collectionName] = queued.then(() => undefined);
      return queued;
    },
    [refresh, refreshActionCenter, replaceCollection]
  );

  const collectionSetters = useMemo(
    () =>
      Object.fromEntries(
        API_COLLECTIONS.map((name) => [
          name,
          (updater) => setApiCollection(name, updater),
        ])
      ),
    [setApiCollection]
  );

  const createLocation = useCallback(
    async (payload) => {
      try {
        const { location } = await phase1Api.createLocation(payload);
        replaceCollection("locations", [...collectionsRef.current.locations, location]);
        return location;
      } catch (error) {
        dispatchApiError(error, "crear la ubicación");
        throw error;
      }
    },
    [replaceCollection]
  );

  const updateLocation = useCallback(
    async (id, payload) => {
      try {
        const { location } = await phase1Api.updateLocation(id, payload);
        replaceCollection(
          "locations",
          collectionsRef.current.locations.map((item) => (item.id === id ? location : item))
        );
        return location;
      } catch (error) {
        dispatchApiError(error, "actualizar la ubicación");
        throw error;
      }
    },
    [replaceCollection]
  );

  const deleteLocation = useCallback(
    async (id) => {
      try {
        await phase1Api.deleteLocation(id);
        replaceCollection(
          "locations",
          collectionsRef.current.locations.filter((location) => location.id !== id)
        );
        return true;
      } catch (error) {
        dispatchApiError(error, "eliminar la ubicación");
        return false;
      }
    },
    [replaceCollection]
  );

  const createInboxItem = useCallback(
    async (payload) => {
      try {
        const { item } = await phase1Api.createInboxItem(payload);
        replaceCollection("inboxItems", [item, ...collectionsRef.current.inboxItems]);
        await refreshActionCenter();
        return item;
      } catch (error) {
        dispatchApiError(error, "capturar el elemento en Inbox");
        throw error;
      }
    },
    [refreshActionCenter, replaceCollection]
  );

  const convertInboxItem = useCallback(
    async (item, destination) => {
      try {
        const result = await phase1Api.convertInboxItem(item.id, {
          targetType: destination,
          payload:
            destination === "task"
              ? {
                  title: item.title,
                  description: item.content,
                  dueDate: item.dueDate || new Date().toISOString().slice(0, 10),
                }
              : {
                  title: item.title,
                  purpose: item.content,
                  eventDate: item.eventDate || new Date().toISOString().slice(0, 10),
                },
        });
        await refresh();
        return result;
      } catch (error) {
        dispatchApiError(error, "convertir el elemento de Inbox");
        throw error;
      }
    },
    [refresh]
  );

  const archiveInboxItem = useCallback(
    async (id) => {
      try {
        await phase1Api.archiveInboxItem(id);
        replaceCollection(
          "inboxItems",
          collectionsRef.current.inboxItems.map((item) =>
            item.id === id ? { ...item, status: "archived" } : item
          )
        );
        await refreshActionCenter();
        return true;
      } catch (error) {
        dispatchApiError(error, "archivar el elemento de Inbox");
        return false;
      }
    },
    [refreshActionCenter, replaceCollection]
  );

  const deleteInboxItem = useCallback(
    async (id) => {
      try {
        await phase1Api.deleteInboxItem(id);
        replaceCollection(
          "inboxItems",
          collectionsRef.current.inboxItems.filter((item) => item.id !== id)
        );
        await refreshActionCenter();
        return true;
      } catch (error) {
        dispatchApiError(error, "eliminar el elemento de Inbox");
        return false;
      }
    },
    [refreshActionCenter, replaceCollection]
  );

  return {
    collections,
    collectionSetters,
    status,
    refresh,
    createLocation,
    updateLocation,
    deleteLocation,
    createInboxItem,
    convertInboxItem,
    archiveInboxItem,
    deleteInboxItem,
  };
}
