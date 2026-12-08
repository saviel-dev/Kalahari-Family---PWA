import { getFirebaseAdminFirestore } from "../firebaseAdmin.js";

const CATEGORY_TO_API = {
  "Miembro del hogar": "adult_household_member",
  "Familia extendida": "extended_family",
  Empleado: "employee",
  "Contratista independiente": "independent_contractor",
  "Prestador de servicios": "service_provider",
  Proveedor: "supplier",
  "Por confirmar": "pending_confirmation",
};

const STATUS_TO_API = {
  Activo: "active",
  Inactivo: "inactive",
  "Pendiente de confirmar": "pending_confirmation",
};

const MEMBER_ROLE_TO_CODE = {
  owner: "system_owner",
  admin: "household_admin",
  finance: "finance_admin",
  agriculture: "department_leader",
  family: "household_member",
  viewer: "viewer",
};

const ROLE_CODE_TO_MEMBER = Object.fromEntries(
  Object.entries(MEMBER_ROLE_TO_CODE).map(([memberRole, roleCode]) => [
    roleCode,
    memberRole,
  ])
);

function nowIso() {
  return new Date().toISOString();
}

function stripUndefined(value) {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item));
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    const clean = {};
    for (const [key, nested] of Object.entries(value)) {
      if (nested !== undefined) {
        clean[key] = stripUndefined(nested);
      }
    }
    return clean;
  }
  return value;
}

function dateToIso(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  return String(value);
}

function recordFromSnapshot(snapshot) {
  if (!snapshot.exists) return null;
  return { ...snapshot.data(), id: snapshot.id };
}

function mapOrganization(id, data) {
  if (!data) return null;
  return {
    id,
    ownerUid: data.ownerUid || data.owner_uid || "",
    name: data.name || `Hogar de ${id}`,
    timezone: data.timezone || "Africa/Sao_Tome",
    defaultCurrency: data.defaultCurrency || "STN",
    defaultLocale: data.defaultLocale || "es",
    setupCompleted: Boolean(data.setupCompleted),
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapUser(id, data) {
  if (!data) return null;
  return {
    id,
    email: String(data.email || "").trim().toLowerCase(),
    password_hash: data.password_hash || data.passwordHash || "",
    display_name: data.displayName || data.display_name || data.name || "",
    preferred_locale: data.preferredLocale || data.preferred_locale || "es",
    status: data.status || (data.active === false ? "inactive" : "active"),
    household_id: data.householdId || data.household_id || "",
    created_at: dateToIso(data.createdAt || data.created_at),
    updated_at: dateToIso(data.updatedAt || data.updated_at),
  };
}

function mapMembership(householdId, userId, data) {
  if (!data || data.active === false || data.status === "inactive") return null;
  const memberRole = data.role || data.roleCode || data.role_code || "family";
  return {
    id: data.id || `${householdId}:${userId}`,
    organization_id: householdId,
    user_id: userId,
    role_code: MEMBER_ROLE_TO_CODE[memberRole] || memberRole,
    status: "active",
    created_at: dateToIso(data.createdAt || data.created_at),
    updated_at: dateToIso(data.updatedAt || data.updated_at),
  };
}

function mapLocation(data, organizationId) {
  return {
    ...data,
    organizationId,
    parentLocationId: data.parentLocationId || null,
    locationType: data.locationType || data.type || "area",
    description: data.description || "",
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapDepartment(data, organizationId) {
  return {
    ...data,
    organizationId,
    description: data.description || "",
    leaderPersonId: data.leaderPersonId || null,
    leaderName: data.leaderName || data.manager || data.leader || "",
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapPerson(data, organizationId) {
  return {
    ...data,
    organizationId,
    legalName: data.legalName || data.name || data.preferredName || "",
    preferredName: data.preferredName || "",
    category: CATEGORY_TO_API[data.category] || data.category || "adult_household_member",
    operationalRoles: Array.isArray(data.operationalRoles)
      ? data.operationalRoles
      : data.role
        ? [data.role]
        : [],
    legalClassification: data.legalClassification || "to_be_confirmed",
    phone: data.phone || "",
    email: data.email || "",
    birthDate: data.birthDate || "",
    locationId: data.locationId || null,
    departmentId: data.departmentId || null,
    status: STATUS_TO_API[data.status] || data.status || "active",
    sensitiveNotes: data.sensitiveNotes || "",
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapTask(data, organizationId, departmentsByName = new Map()) {
  return {
    ...data,
    organizationId,
    description: data.description || "",
    ownerPersonId: data.ownerPersonId || null,
    ownerName: data.ownerName || data.assignedTo || data.owner || "",
    dueDate: data.dueDate || data.date || "",
    priority: data.priority || "medium",
    locationId: data.locationId || null,
    departmentId:
      data.departmentId || departmentsByName.get(data.department || "")?.id || null,
    status: data.status || "pending",
    visibility: data.visibility === "private" ? "private" : "organization",
    createdBy: data.createdBy || data.createdByUid || null,
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapEvent(data, organizationId) {
  return {
    ...data,
    organizationId,
    purpose: data.purpose || "",
    category: data.category || "family",
    eventDate: data.eventDate || data.date || "",
    eventTime: data.eventTime || data.time || "",
    coordinatorName: data.coordinatorName || data.coordinator || "",
    locationId: data.locationId || null,
    locationName: data.locationName || data.location || "",
    participants: Array.isArray(data.participants)
      ? data.participants
      : [data.participants].filter(Boolean),
    status: data.status === "pending" ? "scheduled" : data.status || "scheduled",
    notes: data.notes || "",
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapInboxItem(data, organizationId) {
  return {
    ...data,
    organizationId,
    sourceType: data.sourceType || "text",
    content: data.content || "",
    fileId: data.fileId || null,
    suggestedDestination: data.suggestedDestination || "task",
    status: data.status || "open",
    linkedEntityType: data.linkedEntityType || null,
    linkedEntityId: data.linkedEntityId || null,
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapWorkflow(data, organizationId) {
  return {
    ...data,
    organizationId,
    payload: data.payload || {},
    missingFields: Array.isArray(data.missingFields) ? data.missingFields : [],
    confidence: Number.isFinite(data.confidence) ? data.confidence : 1,
    actorUserId: data.actorUserId || null,
    linkedEntityType: data.linkedEntityType || null,
    linkedEntityId: data.linkedEntityId || null,
    createdAt: dateToIso(data.createdAt),
    updatedAt: dateToIso(data.updatedAt),
  };
}

function mapFile(data, organizationId) {
  return {
    ...data,
    organizationId,
    createdAt: dateToIso(data.createdAt),
  };
}

function mapAuditEvent(data, organizationId) {
  return {
    ...data,
    organizationId,
    actorUserId: data.actorUserId || null,
    actorName: data.actorName || "",
    oldValue: data.oldValue ?? null,
    newValue: data.newValue ?? null,
    aiAssisted: Boolean(data.aiAssisted),
    createdAt: dateToIso(data.createdAt),
  };
}

function sortByDate(records, field, direction = 1) {
  return records.sort(
    (left, right) =>
      direction *
      (Date.parse(left[field] || 0) - Date.parse(right[field] || 0))
  );
}

export class FirestoreStore {
  constructor({ db = null } = {}) {
    this.driver = "firestore";
    this.dbPromise = db ? Promise.resolve(db) : null;
  }

  async db() {
    if (!this.dbPromise) {
      this.dbPromise = getFirebaseAdminFirestore();
    }
    return this.dbPromise;
  }

  async close() {}

  async seedReferenceRoles() {}

  householdCollection(db, organizationId, collectionName) {
    return db.collection("households").doc(organizationId).collection(collectionName);
  }

  async listRecords(organizationId, collectionName, mapRecord) {
    const db = await this.db();
    const snapshot = await this.householdCollection(
      db,
      organizationId,
      collectionName
    ).get();
    return snapshot.docs
      .map((document) => ({ ...document.data(), id: document.id }))
      .filter((record) => !record.deletedAt && !record.deleted_at)
      .map((record) => mapRecord(record, organizationId));
  }

  async getRecord(organizationId, collectionName, id, mapRecord) {
    const db = await this.db();
    const snapshot = await this.householdCollection(
      db,
      organizationId,
      collectionName
    )
      .doc(id)
      .get();
    const record = recordFromSnapshot(snapshot);
    if (!record || record.deletedAt || record.deleted_at) return null;
    return mapRecord(record, organizationId);
  }

  async createRecord(organizationId, collectionName, record, mapRecord) {
    const db = await this.db();
    const createdAt = record.createdAt || nowIso();
    const newRecord = stripUndefined({
      ...record,
      organizationId,
      createdAt,
      updatedAt: record.updatedAt || createdAt,
    });
    await this.householdCollection(db, organizationId, collectionName)
      .doc(record.id)
      .create(newRecord);
    return mapRecord(newRecord, organizationId);
  }

  async updateRecord(organizationId, collectionName, id, patch, mapRecord) {
    const db = await this.db();
    const ref = this.householdCollection(db, organizationId, collectionName).doc(id);
    const snapshot = await ref.get();
    const existing = recordFromSnapshot(snapshot);
    if (!existing || existing.deletedAt || existing.deleted_at) return null;
    const cleanPatch = stripUndefined(patch || {});
    const updated = stripUndefined({
      ...existing,
      ...cleanPatch,
      id,
      organizationId,
      updatedAt: nowIso(),
    });
    await ref.set(updated);
    return mapRecord(updated, organizationId);
  }

  async softDeleteRecord(organizationId, collectionName, id, mapRecord) {
    const existing = await this.getRecord(
      organizationId,
      collectionName,
      id,
      mapRecord
    );
    if (!existing) return null;
    const db = await this.db();
    await this.householdCollection(db, organizationId, collectionName)
      .doc(id)
      .set({ deletedAt: nowIso(), updatedAt: nowIso() }, { merge: true });
    return existing;
  }

  async createOrganization({
    id,
    name,
    ownerUid = id,
    timezone = "Africa/Sao_Tome",
    defaultCurrency = "STN",
    defaultLocale = "es",
    setupCompleted = false,
  }) {
    const db = await this.db();
    const ref = db.collection("households").doc(id);
    const snapshot = await ref.get();
    const existing = snapshot.exists ? snapshot.data() : {};
    if (existing.ownerUid && existing.ownerUid !== ownerUid) {
      throw Object.assign(new Error("El hogar existente pertenece a otra identidad."), {
        statusCode: 403,
      });
    }
    const createdAt = dateToIso(existing.createdAt) || nowIso();
    await ref.set(
      {
        ownerUid,
        schemaVersion: existing.schemaVersion || 1,
        name: name || existing.name || `Hogar de ${ownerUid}`,
        timezone,
        defaultCurrency,
        defaultLocale,
        setupCompleted: Boolean(setupCompleted || existing.setupCompleted),
        createdAt,
        updatedAt: nowIso(),
      },
      { merge: true }
    );
    return this.getOrganizationById(id);
  }

  async getOrganizationById(id) {
    const db = await this.db();
    const snapshot = await db.collection("households").doc(id).get();
    return mapOrganization(id, snapshot.exists ? snapshot.data() : null);
  }

  async updateOrganization(id, patch) {
    const current = await this.getOrganizationById(id);
    if (!current) return null;
    const updated = stripUndefined({
      ...current,
      ...stripUndefined(patch || {}),
      id,
      updatedAt: nowIso(),
    });
    const db = await this.db();
    await db.collection("households").doc(id).set(updated, { merge: true });
    return mapOrganization(id, updated);
  }

  async createUser({
    id,
    email,
    passwordHash,
    displayName,
    preferredLocale = "es",
    householdId = id,
  }) {
    const db = await this.db();
    const createdAt = nowIso();
    const data = {
      uid: id,
      email: String(email || "").trim().toLowerCase(),
      password_hash: passwordHash,
      displayName,
      preferredLocale,
      householdId,
      role: "owner",
      status: "active",
      createdAt,
      updatedAt: createdAt,
    };
    await db.collection("users").doc(id).create(data);
    return mapUser(id, data);
  }

  async getUserByEmail(email) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const db = await this.db();
    const snapshot = await db
      .collection("users")
      .where("email", "==", normalizedEmail)
      .limit(1)
      .get();
    const document = snapshot.docs[0];
    return document ? mapUser(document.id, document.data()) : null;
  }

  async getUserById(id) {
    const db = await this.db();
    const snapshot = await db.collection("users").doc(id).get();
    return snapshot.exists ? mapUser(id, snapshot.data()) : null;
  }

  async updateUserPassword(userId, passwordHash) {
    const db = await this.db();
    await db.collection("users").doc(userId).set(
      { password_hash: passwordHash, updatedAt: nowIso() },
      { merge: true }
    );
  }

  async updateUserDisplayName(userId, displayName) {
    const db = await this.db();
    await db.collection("users").doc(userId).set(
      { displayName, updatedAt: nowIso() },
      { merge: true }
    );
    return this.getUserById(userId);
  }

  async createMembership({ id, organizationId, userId, roleCode }) {
    const db = await this.db();
    const memberRef = db
      .collection("households")
      .doc(organizationId)
      .collection("members")
      .doc(userId);
    const createdAt = nowIso();
    await memberRef.set(
      {
        id,
        uid: userId,
        role: ROLE_CODE_TO_MEMBER[roleCode] || roleCode,
        roleCode,
        active: true,
        createdAt,
        updatedAt: createdAt,
      },
      { merge: true }
    );
    return this.getMembership(organizationId, userId);
  }

  async getMembership(organizationId, userId) {
    const db = await this.db();
    const snapshot = await db
      .collection("households")
      .doc(organizationId)
      .collection("members")
      .doc(userId)
      .get();
    return mapMembership(
      organizationId,
      userId,
      snapshot.exists ? snapshot.data() : null
    );
  }

  async getMembershipRecord(organizationId, userId) {
    const db = await this.db();
    const snapshot = await db
      .collection("households")
      .doc(organizationId)
      .collection("members")
      .doc(userId)
      .get();
    if (!snapshot.exists) return null;
    const data = snapshot.data();
    return {
      status: data.status || (data.active === false ? "inactive" : "active"),
    };
  }

  async getPrimaryMembershipForUser(userId) {
    const user = await this.getUserById(userId);
    if (!user?.household_id) return null;
    return this.getMembership(user.household_id, userId);
  }

  async listMembers(organizationId) {
    const db = await this.db();
    const snapshot = await db
      .collection("households")
      .doc(organizationId)
      .collection("members")
      .get();
    return Promise.all(
      snapshot.docs.map(async (document) => {
        const membership = mapMembership(
          organizationId,
          document.id,
          document.data()
        );
        if (!membership) return null;
        const user = await this.getUserById(document.id);
        return {
          id: membership.id,
          organization_id: organizationId,
          user_id: document.id,
          role_code: membership.role_code,
          status: membership.status,
          email: user?.email || "",
          display_name: user?.display_name || "",
          preferred_locale: user?.preferred_locale || "es",
          created_at: membership.created_at,
        };
      })
    ).then((members) => members.filter(Boolean));
  }

  async createSession({ id, userId, organizationId, tokenHash, expiresAt }) {
    const db = await this.db();
    await db.collection("apiSessions").doc(tokenHash).create({
      id,
      userId,
      organizationId,
      expiresAt,
      createdAt: nowIso(),
      revokedAt: null,
    });
  }

  async getSessionByTokenHash(tokenHash) {
    const db = await this.db();
    const snapshot = await db.collection("apiSessions").doc(tokenHash).get();
    if (!snapshot.exists) return null;
    const session = snapshot.data();
    if (session.revokedAt || Date.parse(session.expiresAt) <= Date.now()) return null;
    const [user, membership] = await Promise.all([
      this.getUserById(session.userId),
      this.getMembership(session.organizationId, session.userId),
    ]);
    if (!user || user.status !== "active" || !membership) return null;
    return {
      sessionId: session.id,
      userId: session.userId,
      organizationId: session.organizationId,
      email: user.email,
      displayName: user.display_name,
      preferredLocale: user.preferred_locale,
      roleCode: membership.role_code,
      expiresAt: session.expiresAt,
    };
  }

  async revokeSession(tokenHash) {
    const db = await this.db();
    await db.collection("apiSessions").doc(tokenHash).set(
      { revokedAt: nowIso() },
      { merge: true }
    );
  }

  async createPasswordResetToken({ id, userId, tokenHash, expiresAt }) {
    const db = await this.db();
    await db.collection("passwordResetTokens").doc(tokenHash).create({
      id,
      userId,
      tokenHash,
      expiresAt,
      usedAt: null,
      createdAt: nowIso(),
    });
  }

  async consumePasswordResetToken(tokenHash) {
    const db = await this.db();
    const ref = db.collection("passwordResetTokens").doc(tokenHash);
    return db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) return null;
      const token = snapshot.data();
      if (token.usedAt || Date.parse(token.expiresAt) <= Date.now()) return null;
      transaction.update(ref, { usedAt: nowIso() });
      return {
        id: token.id,
        user_id: token.userId,
        token_hash: token.tokenHash,
        expires_at: token.expiresAt,
        used_at: null,
      };
    });
  }

  async listLocations(organizationId) {
    const records = await this.listRecords(organizationId, "locations", mapLocation);
    return sortByDate(records, "createdAt");
  }

  getLocationById(organizationId, id) {
    return this.getRecord(organizationId, "locations", id, mapLocation);
  }

  createLocation(record) {
    return this.createRecord(record.organizationId, "locations", record, mapLocation);
  }

  updateLocation(organizationId, id, patch) {
    return this.updateRecord(organizationId, "locations", id, patch, mapLocation);
  }

  softDeleteLocation(organizationId, id) {
    return this.softDeleteRecord(organizationId, "locations", id, mapLocation);
  }

  async listDepartments(organizationId) {
    const records = await this.listRecords(
      organizationId,
      "departments",
      mapDepartment
    );
    return records.sort((left, right) => left.name.localeCompare(right.name));
  }

  getDepartmentById(organizationId, id) {
    return this.getRecord(organizationId, "departments", id, mapDepartment);
  }

  createDepartment(record) {
    return this.createRecord(record.organizationId, "departments", record, mapDepartment);
  }

  updateDepartment(organizationId, id, patch) {
    return this.updateRecord(organizationId, "departments", id, patch, mapDepartment);
  }

  softDeleteDepartment(organizationId, id) {
    return this.softDeleteRecord(organizationId, "departments", id, mapDepartment);
  }

  async listPeople(organizationId) {
    const records = await this.listRecords(organizationId, "people", mapPerson);
    return records.sort((left, right) => left.legalName.localeCompare(right.legalName));
  }

  getPersonById(organizationId, id) {
    return this.getRecord(organizationId, "people", id, mapPerson);
  }

  createPerson(record) {
    return this.createRecord(record.organizationId, "people", record, mapPerson);
  }

  updatePerson(organizationId, id, patch) {
    return this.updateRecord(organizationId, "people", id, patch, mapPerson);
  }

  softDeletePerson(organizationId, id) {
    return this.softDeleteRecord(organizationId, "people", id, mapPerson);
  }

  async listTasks(organizationId) {
    const [records, departments] = await Promise.all([
      this.listRecords(organizationId, "tasks", mapTask),
      this.listDepartments(organizationId),
    ]);
    const departmentsByName = new Map(
      departments.map((department) => [department.name, department])
    );
    const mapped = records.map((record) => mapTask(record, organizationId, departmentsByName));
    return sortByDate(mapped, "createdAt", -1);
  }

  async getTaskById(organizationId, id) {
    const [record, departments] = await Promise.all([
      this.getRecord(organizationId, "tasks", id, mapTask),
      this.listDepartments(organizationId),
    ]);
    if (!record) return null;
    const departmentsByName = new Map(
      departments.map((department) => [department.name, department])
    );
    return mapTask(record, organizationId, departmentsByName);
  }

  createTask(record) {
    return this.createRecord(record.organizationId, "tasks", record, mapTask);
  }

  updateTask(organizationId, id, patch) {
    return this.updateRecord(organizationId, "tasks", id, patch, mapTask);
  }

  softDeleteTask(organizationId, id) {
    return this.softDeleteRecord(organizationId, "tasks", id, mapTask);
  }

  async listEvents(organizationId) {
    const records = await this.listRecords(organizationId, "events", mapEvent);
    return records.sort(
      (left, right) =>
        left.eventDate.localeCompare(right.eventDate) ||
        Date.parse(right.createdAt || 0) - Date.parse(left.createdAt || 0)
    );
  }

  getEventById(organizationId, id) {
    return this.getRecord(organizationId, "events", id, mapEvent);
  }

  createEvent(record) {
    return this.createRecord(record.organizationId, "events", record, mapEvent);
  }

  updateEvent(organizationId, id, patch) {
    return this.updateRecord(organizationId, "events", id, patch, mapEvent);
  }

  softDeleteEvent(organizationId, id) {
    return this.softDeleteRecord(organizationId, "events", id, mapEvent);
  }

  async listInboxItems(organizationId) {
    const records = await this.listRecords(organizationId, "inbox", mapInboxItem);
    return sortByDate(records, "createdAt", -1);
  }

  getInboxItemById(organizationId, id) {
    return this.getRecord(organizationId, "inbox", id, mapInboxItem);
  }

  createInboxItem(record) {
    return this.createRecord(record.organizationId, "inbox", record, mapInboxItem);
  }

  updateInboxItem(organizationId, id, patch) {
    return this.updateRecord(organizationId, "inbox", id, patch, mapInboxItem);
  }

  softDeleteInboxItem(organizationId, id) {
    return this.softDeleteRecord(organizationId, "inbox", id, mapInboxItem);
  }

  async createFileRecord(record) {
    return this.createRecord(record.organizationId, "files", record, mapFile);
  }

  getFileById(organizationId, id) {
    return this.getRecord(organizationId, "files", id, mapFile);
  }

  async createObservation(record) {
    return this.createRecord(
      record.organizationId,
      "observations",
      record,
      (data, organizationId) => ({ ...data, organizationId })
    );
  }

  async createWorkflow(record) {
    return this.createRecord(record.organizationId, "workflows", record, mapWorkflow);
  }

  getWorkflowById(organizationId, id) {
    return this.getRecord(organizationId, "workflows", id, mapWorkflow);
  }

  async getLatestPendingWorkflowForUser(organizationId, actorUserId) {
    const workflows = await this.listRecords(
      organizationId,
      "workflows",
      mapWorkflow
    );
    return (
      sortByDate(
        workflows.filter(
          (workflow) =>
            workflow.actorUserId === actorUserId &&
            ["needs_info", "awaiting_confirmation"].includes(workflow.currentState)
        ),
        "updatedAt",
        -1
      )[0] || null
    );
  }

  async listPendingWorkflows(organizationId, actorUserId = null) {
    const workflows = await this.listRecords(
      organizationId,
      "workflows",
      mapWorkflow
    );
    return sortByDate(
      workflows.filter(
        (workflow) =>
          ["needs_info", "awaiting_confirmation"].includes(workflow.currentState) &&
          (!actorUserId || workflow.actorUserId === actorUserId)
      ),
      "updatedAt",
      -1
    );
  }

  updateWorkflow(organizationId, id, patch) {
    return this.updateRecord(organizationId, "workflows", id, patch, mapWorkflow);
  }

  async appendAuditEvent(record) {
    return this.createRecord(
      record.organizationId,
      "auditEvents",
      record,
      mapAuditEvent
    );
  }

  async listAuditEvents(organizationId, limit = 100) {
    const events = await this.listRecords(
      organizationId,
      "auditEvents",
      mapAuditEvent
    );
    return sortByDate(events, "createdAt", -1).slice(0, limit);
  }
}
