import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { PERMISSIONS, ROLE_DEFINITIONS } from "../auth/rbac.js";

const require = createRequire(import.meta.url);

function loadDatabaseSync() {
  const { DatabaseSync } = require("node:sqlite");
  return DatabaseSync;
}

const SQLITE_SCHEMA = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Africa/Sao_Tome',
  default_currency TEXT NOT NULL DEFAULT 'STN',
  default_locale TEXT NOT NULL DEFAULT 'pt',
  setup_completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  preferred_locale TEXT NOT NULL DEFAULT 'es',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS roles (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  is_system INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS permissions (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_code TEXT NOT NULL REFERENCES roles(code) ON DELETE CASCADE,
  permission_code TEXT NOT NULL REFERENCES permissions(code) ON DELETE CASCADE,
  PRIMARY KEY (role_code, permission_code)
);

CREATE TABLE IF NOT EXISTS memberships (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_code TEXT NOT NULL REFERENCES roles(code),
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  parent_location_id TEXT REFERENCES locations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  location_type TEXT NOT NULL DEFAULT 'area',
  description TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  leader_person_id TEXT,
  leader_name TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  legal_name TEXT NOT NULL,
  preferred_name TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'adult_household_member',
  operational_roles_json TEXT NOT NULL DEFAULT '[]',
  legal_classification TEXT NOT NULL DEFAULT 'to_be_confirmed',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  birth_date TEXT NOT NULL DEFAULT '',
  location_id TEXT REFERENCES locations(id) ON DELETE SET NULL,
  department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  sensitive_notes TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  owner_person_id TEXT REFERENCES people(id) ON DELETE SET NULL,
  owner_name TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  priority TEXT NOT NULL DEFAULT 'medium',
  location_id TEXT REFERENCES locations(id) ON DELETE SET NULL,
  department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  visibility TEXT NOT NULL DEFAULT 'organization',
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'family',
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL DEFAULT '',
  coordinator_name TEXT NOT NULL DEFAULT '',
  location_id TEXT REFERENCES locations(id) ON DELETE SET NULL,
  location_name TEXT NOT NULL DEFAULT '',
  participants_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'scheduled',
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS object_files (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  original_filename TEXT NOT NULL,
  display_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  sha256_checksum TEXT NOT NULL,
  sensitivity TEXT NOT NULL DEFAULT 'standard',
  uploaded_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS inbox_items (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL DEFAULT 'text',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  file_id TEXT REFERENCES object_files(id) ON DELETE SET NULL,
  suggested_destination TEXT NOT NULL DEFAULT 'task',
  status TEXT NOT NULL DEFAULT 'open',
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS observations (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  creator_user_id TEXT REFERENCES users(id),
  related_location_id TEXT REFERENCES locations(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  original_file_id TEXT REFERENCES object_files(id) ON DELETE SET NULL,
  sensitivity TEXT NOT NULL DEFAULT 'standard',
  confidence REAL NOT NULL DEFAULT 1.0,
  ai_summary TEXT NOT NULL DEFAULT '',
  linked_entities_json TEXT NOT NULL DEFAULT '[]',
  provenance TEXT NOT NULL DEFAULT 'user_confirmed',
  retention_class TEXT NOT NULL DEFAULT 'operational_record',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workflows (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  workflow_type TEXT NOT NULL,
  current_state TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  missing_fields_json TEXT NOT NULL DEFAULT '[]',
  confidence REAL NOT NULL DEFAULT 1.0,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_user_id TEXT REFERENCES users(id),
  actor_name TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  old_value_json TEXT,
  new_value_json TEXT,
  source TEXT NOT NULL DEFAULT 'api',
  ai_assisted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
`;

function nowIso() {
  return new Date().toISOString();
}

function parseJson(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mapOrganization(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    timezone: row.timezone,
    defaultCurrency: row.default_currency,
    defaultLocale: row.default_locale,
    setupCompleted: Boolean(row.setup_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPerson(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    legalName: row.legal_name,
    preferredName: row.preferred_name,
    category: row.category,
    operationalRoles: parseJson(row.operational_roles_json, []),
    legalClassification: row.legal_classification,
    phone: row.phone,
    email: row.email,
    birthDate: row.birth_date,
    locationId: row.location_id,
    departmentId: row.department_id,
    status: row.status,
    sensitiveNotes: row.sensitive_notes,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapLocation(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    parentLocationId: row.parent_location_id,
    name: row.name,
    locationType: row.location_type,
    description: row.description,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDepartment(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    name: row.name,
    description: row.description,
    leaderPersonId: row.leader_person_id,
    leaderName: row.leader_name,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTask(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    title: row.title,
    description: row.description,
    ownerPersonId: row.owner_person_id,
    ownerName: row.owner_name,
    dueDate: row.due_date,
    priority: row.priority,
    locationId: row.location_id,
    departmentId: row.department_id,
    status: row.status,
    visibility: row.visibility,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapEvent(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    title: row.title,
    purpose: row.purpose,
    category: row.category,
    eventDate: row.event_date,
    eventTime: row.event_time,
    coordinatorName: row.coordinator_name,
    locationId: row.location_id,
    locationName: row.location_name,
    participants: parseJson(row.participants_json, []),
    status: row.status,
    notes: row.notes,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapInboxItem(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    sourceType: row.source_type,
    title: row.title,
    content: row.content,
    fileId: row.file_id,
    suggestedDestination: row.suggested_destination,
    status: row.status,
    linkedEntityType: row.linked_entity_type,
    linkedEntityId: row.linked_entity_id,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapWorkflow(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    workflowType: row.workflow_type,
    currentState: row.current_state,
    toolName: row.tool_name,
    payload: parseJson(row.payload_json, {}),
    missingFields: parseJson(row.missing_fields_json, []),
    confidence: row.confidence,
    actorUserId: row.actor_user_id,
    linkedEntityType: row.linked_entity_type,
    linkedEntityId: row.linked_entity_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapFile(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    storageKey: row.storage_key,
    originalFilename: row.original_filename,
    displayFilename: row.display_filename,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    sha256Checksum: row.sha256_checksum,
    sensitivity: row.sensitivity,
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
  };
}

function mapAuditEvent(row) {
  if (!row) return null;
  return {
    id: row.id,
    organizationId: row.organization_id,
    actorUserId: row.actor_user_id,
    actorName: row.actor_name,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    oldValue: parseJson(row.old_value_json, null),
    newValue: parseJson(row.new_value_json, null),
    source: row.source,
    aiAssisted: Boolean(row.ai_assisted),
    createdAt: row.created_at,
  };
}

export class SqliteStore {
  constructor(dbPath) {
    this.driver = "sqlite-local";
    this.dbPath = dbPath;
    if (dbPath !== ":memory:") {
      fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
    }
    const DatabaseSync = loadDatabaseSync();
    this.db = new DatabaseSync(dbPath);
    this.db.exec(SQLITE_SCHEMA);
    this.seedReferenceRoles();
  }

  close() {
    this.db.close();
  }

  seedReferenceRoles() {
    const insertPerm = this.db.prepare(
      "INSERT OR IGNORE INTO permissions (code, description) VALUES (?, ?)"
    );
    Object.values(PERMISSIONS).forEach((code) => insertPerm.run(code, code));

    const insertRole = this.db.prepare(
      "INSERT OR IGNORE INTO roles (code, name, description, is_system) VALUES (?, ?, ?, 1)"
    );
    const insertLink = this.db.prepare(
      "INSERT OR IGNORE INTO role_permissions (role_code, permission_code) VALUES (?, ?)"
    );

    Object.values(ROLE_DEFINITIONS).forEach((role) => {
      insertRole.run(role.code, role.name, role.description);
      role.permissions.forEach((perm) => insertLink.run(role.code, perm));
    });
  }

  // --- Organizations & Auth ---
  createOrganization({
    id,
    name,
    timezone = "Africa/Sao_Tome",
    defaultCurrency = "STN",
    defaultLocale = "pt",
    setupCompleted = false,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO organizations (id, name, timezone, default_currency, default_locale, setup_completed, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, name, timezone, defaultCurrency, defaultLocale, setupCompleted ? 1 : 0, ts, ts);
    return this.getOrganizationById(id);
  }

  getOrganizationById(id) {
    const row = this.db.prepare("SELECT * FROM organizations WHERE id = ?").get(id);
    return mapOrganization(row);
  }

  updateOrganization(id, patch) {
    const current = this.getOrganizationById(id);
    if (!current) return null;
    const next = {
      name: patch.name ?? current.name,
      timezone: patch.timezone ?? current.timezone,
      defaultCurrency: patch.defaultCurrency ?? current.defaultCurrency,
      defaultLocale: patch.defaultLocale ?? current.defaultLocale,
      setupCompleted:
        typeof patch.setupCompleted === "boolean"
          ? patch.setupCompleted
          : current.setupCompleted,
    };
    this.db
      .prepare(
        `UPDATE organizations
         SET name = ?, timezone = ?, default_currency = ?, default_locale = ?, setup_completed = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        next.name,
        next.timezone,
        next.defaultCurrency,
        next.defaultLocale,
        next.setupCompleted ? 1 : 0,
        nowIso(),
        id
      );
    return this.getOrganizationById(id);
  }

  createUser({ id, email, passwordHash, displayName, preferredLocale = "es" }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO users (id, email, password_hash, display_name, preferred_locale, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`
      )
      .run(id, email.toLowerCase(), passwordHash, displayName, preferredLocale, ts, ts);
    return this.getUserById(id);
  }

  getUserByEmail(email) {
    return (
      this.db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get(String(email || "").toLowerCase()) || null
    );
  }

  getUserById(id) {
    return this.db.prepare("SELECT * FROM users WHERE id = ?").get(id) || null;
  }

  updateUserPassword(userId, passwordHash) {
    this.db
      .prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
      .run(passwordHash, nowIso(), userId);
  }

  updateUserDisplayName(userId, displayName) {
    this.db
      .prepare("UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?")
      .run(displayName, nowIso(), userId);
    return this.getUserById(userId);
  }

  createMembership({ id, organizationId, userId, roleCode }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO memberships (id, organization_id, user_id, role_code, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'active', ?, ?)`
      )
      .run(id, organizationId, userId, roleCode, ts, ts);
    return this.getMembership(organizationId, userId);
  }

  getMembership(organizationId, userId) {
    return (
      this.db
        .prepare(
          "SELECT * FROM memberships WHERE organization_id = ? AND user_id = ? AND status = 'active'"
        )
        .get(organizationId, userId) || null
    );
  }

  getMembershipRecord(organizationId, userId) {
    return (
      this.db
        .prepare(
          "SELECT status FROM memberships WHERE organization_id = ? AND user_id = ?"
        )
        .get(organizationId, userId) || null
    );
  }

  getPrimaryMembershipForUser(userId) {
    return (
      this.db
        .prepare(
          "SELECT * FROM memberships WHERE user_id = ? AND status = 'active' ORDER BY created_at ASC LIMIT 1"
        )
        .get(userId) || null
    );
  }

  listMembers(organizationId) {
    return this.db
      .prepare(
        `SELECT m.id, m.organization_id, m.user_id, m.role_code, m.status, m.created_at,
                u.email, u.display_name, u.preferred_locale
         FROM memberships m
         JOIN users u ON u.id = m.user_id
         WHERE m.organization_id = ?
         ORDER BY m.created_at ASC`
      )
      .all(organizationId)
      .map((row) => ({
        id: row.id,
        organizationId: row.organization_id,
        userId: row.user_id,
        roleCode: row.role_code,
        status: row.status,
        email: row.email,
        displayName: row.display_name,
        preferredLocale: row.preferred_locale,
        createdAt: row.created_at,
      }));
  }

  createSession({ id, userId, organizationId, tokenHash, expiresAt }) {
    this.db
      .prepare(
        `INSERT INTO sessions (id, user_id, organization_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, userId, organizationId, tokenHash, expiresAt, nowIso());
  }

  getSessionByTokenHash(tokenHash) {
    const row = this.db
      .prepare(
        `SELECT s.id AS session_id, s.user_id, s.organization_id, s.expires_at, s.revoked_at,
                u.email, u.display_name, u.preferred_locale, u.status AS user_status,
                m.role_code, m.status AS membership_status
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         JOIN memberships m ON m.user_id = s.user_id AND m.organization_id = s.organization_id
         WHERE s.token_hash = ?`
      )
      .get(tokenHash);
    if (!row) return null;
    if (row.revoked_at || row.user_status !== "active" || row.membership_status !== "active") {
      return null;
    }
    if (Date.parse(row.expires_at) <= Date.now()) {
      return null;
    }
    return {
      sessionId: row.session_id,
      userId: row.user_id,
      organizationId: row.organization_id,
      email: row.email,
      displayName: row.display_name,
      preferredLocale: row.preferred_locale,
      roleCode: row.role_code,
      expiresAt: row.expires_at,
    };
  }

  revokeSession(tokenHash) {
    this.db
      .prepare("UPDATE sessions SET revoked_at = ? WHERE token_hash = ?")
      .run(nowIso(), tokenHash);
  }

  createPasswordResetToken({ id, userId, tokenHash, expiresAt }) {
    this.db
      .prepare(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(id, userId, tokenHash, expiresAt, nowIso());
  }

  consumePasswordResetToken(tokenHash) {
    const row = this.db
      .prepare("SELECT * FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL")
      .get(tokenHash);
    if (!row || Date.parse(row.expires_at) <= Date.now()) return null;
    this.db
      .prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?")
      .run(nowIso(), row.id);
    return row;
  }

  // --- Locations (hierarchical) ---
  listLocations(organizationId) {
    return this.db
      .prepare(
        "SELECT * FROM locations WHERE organization_id = ? AND deleted_at IS NULL ORDER BY created_at ASC"
      )
      .all(organizationId)
      .map(mapLocation);
  }

  getLocationById(organizationId, id) {
    const row = this.db
      .prepare(
        "SELECT * FROM locations WHERE organization_id = ? AND id = ? AND deleted_at IS NULL"
      )
      .get(organizationId, id);
    return mapLocation(row);
  }

  createLocation({ id, organizationId, parentLocationId = null, name, locationType = "area", description = "", createdBy }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO locations (id, organization_id, parent_location_id, name, location_type, description, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, organizationId, parentLocationId || null, name, locationType, description, createdBy, ts, ts);
    return this.getLocationById(organizationId, id);
  }

  updateLocation(organizationId, id, patch) {
    const current = this.getLocationById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE locations SET parent_location_id = ?, name = ?, location_type = ?, description = ?, updated_at = ?
         WHERE organization_id = ? AND id = ? AND deleted_at IS NULL`
      )
      .run(
        patch.parentLocationId !== undefined ? patch.parentLocationId : current.parentLocationId,
        patch.name ?? current.name,
        patch.locationType ?? current.locationType,
        patch.description ?? current.description,
        nowIso(),
        organizationId,
        id
      );
    return this.getLocationById(organizationId, id);
  }

  softDeleteLocation(organizationId, id) {
    const current = this.getLocationById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare("UPDATE locations SET deleted_at = ?, updated_at = ? WHERE organization_id = ? AND id = ?")
      .run(nowIso(), nowIso(), organizationId, id);
    return current;
  }

  // --- Departments ---
  listDepartments(organizationId) {
    return this.db
      .prepare(
        "SELECT * FROM departments WHERE organization_id = ? AND deleted_at IS NULL ORDER BY name ASC"
      )
      .all(organizationId)
      .map(mapDepartment);
  }

  getDepartmentById(organizationId, id) {
    const row = this.db
      .prepare(
        "SELECT * FROM departments WHERE organization_id = ? AND id = ? AND deleted_at IS NULL"
      )
      .get(organizationId, id);
    return mapDepartment(row);
  }

  createDepartment({ id, organizationId, name, description = "", leaderPersonId = null, leaderName = "", createdBy }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO departments (id, organization_id, name, description, leader_person_id, leader_name, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, organizationId, name, description, leaderPersonId, leaderName, createdBy, ts, ts);
    return this.getDepartmentById(organizationId, id);
  }

  updateDepartment(organizationId, id, patch) {
    const current = this.getDepartmentById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE departments SET name = ?, description = ?, leader_person_id = ?, leader_name = ?, updated_at = ?
         WHERE organization_id = ? AND id = ? AND deleted_at IS NULL`
      )
      .run(
        patch.name ?? current.name,
        patch.description ?? current.description,
        patch.leaderPersonId !== undefined ? patch.leaderPersonId : current.leaderPersonId,
        patch.leaderName ?? current.leaderName,
        nowIso(),
        organizationId,
        id
      );
    return this.getDepartmentById(organizationId, id);
  }

  softDeleteDepartment(organizationId, id) {
    const current = this.getDepartmentById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare("UPDATE departments SET deleted_at = ?, updated_at = ? WHERE organization_id = ? AND id = ?")
      .run(nowIso(), nowIso(), organizationId, id);
    return current;
  }

  // --- People ---
  listPeople(organizationId) {
    return this.db
      .prepare(
        "SELECT * FROM people WHERE organization_id = ? AND deleted_at IS NULL ORDER BY legal_name ASC"
      )
      .all(organizationId)
      .map(mapPerson);
  }

  getPersonById(organizationId, id) {
    const row = this.db
      .prepare(
        "SELECT * FROM people WHERE organization_id = ? AND id = ? AND deleted_at IS NULL"
      )
      .get(organizationId, id);
    return mapPerson(row);
  }

  createPerson({
    id,
    organizationId,
    legalName,
    preferredName = "",
    category = "adult_household_member",
    operationalRoles = [],
    legalClassification = "to_be_confirmed",
    phone = "",
    email = "",
    birthDate = "",
    locationId = null,
    departmentId = null,
    status = "active",
    sensitiveNotes = "",
    createdBy,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO people (
          id, organization_id, legal_name, preferred_name, category, operational_roles_json,
          legal_classification, phone, email, birth_date, location_id, department_id, status,
          sensitive_notes, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        legalName,
        preferredName,
        category,
        JSON.stringify(Array.isArray(operationalRoles) ? operationalRoles : []),
        legalClassification,
        phone,
        email,
        birthDate,
        locationId || null,
        departmentId || null,
        status,
        sensitiveNotes,
        createdBy,
        ts,
        ts
      );
    return this.getPersonById(organizationId, id);
  }

  updatePerson(organizationId, id, patch) {
    const current = this.getPersonById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE people
         SET legal_name = ?, preferred_name = ?, category = ?, operational_roles_json = ?,
             legal_classification = ?, phone = ?, email = ?, birth_date = ?, location_id = ?,
             department_id = ?, status = ?, sensitive_notes = ?, updated_at = ?
         WHERE organization_id = ? AND id = ? AND deleted_at IS NULL`
      )
      .run(
        patch.legalName ?? current.legalName,
        patch.preferredName ?? current.preferredName,
        patch.category ?? current.category,
        JSON.stringify(
          Array.isArray(patch.operationalRoles)
            ? patch.operationalRoles
            : current.operationalRoles
        ),
        patch.legalClassification ?? current.legalClassification,
        patch.phone ?? current.phone,
        patch.email ?? current.email,
        patch.birthDate ?? current.birthDate,
        patch.locationId !== undefined ? patch.locationId : current.locationId,
        patch.departmentId !== undefined ? patch.departmentId : current.departmentId,
        patch.status ?? current.status,
        patch.sensitiveNotes ?? current.sensitiveNotes,
        nowIso(),
        organizationId,
        id
      );
    return this.getPersonById(organizationId, id);
  }

  softDeletePerson(organizationId, id) {
    const current = this.getPersonById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare("UPDATE people SET deleted_at = ?, updated_at = ? WHERE organization_id = ? AND id = ?")
      .run(nowIso(), nowIso(), organizationId, id);
    return current;
  }

  // --- Tasks ---
  listTasks(organizationId) {
    return this.db
      .prepare(
        "SELECT * FROM tasks WHERE organization_id = ? AND deleted_at IS NULL ORDER BY created_at DESC"
      )
      .all(organizationId)
      .map(mapTask);
  }

  getTaskById(organizationId, id) {
    const row = this.db
      .prepare("SELECT * FROM tasks WHERE organization_id = ? AND id = ? AND deleted_at IS NULL")
      .get(organizationId, id);
    return mapTask(row);
  }

  createTask({
    id,
    organizationId,
    title,
    description = "",
    ownerPersonId = null,
    ownerName = "",
    dueDate = "",
    priority = "medium",
    locationId = null,
    departmentId = null,
    status = "pending",
    visibility = "organization",
    createdBy,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO tasks (
          id, organization_id, title, description, owner_person_id, owner_name, due_date,
          priority, location_id, department_id, status, visibility, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        title,
        description,
        ownerPersonId || null,
        ownerName,
        dueDate,
        priority,
        locationId || null,
        departmentId || null,
        status,
        visibility,
        createdBy,
        ts,
        ts
      );
    return this.getTaskById(organizationId, id);
  }

  updateTask(organizationId, id, patch) {
    const current = this.getTaskById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE tasks
         SET title = ?, description = ?, owner_person_id = ?, owner_name = ?, due_date = ?,
             priority = ?, location_id = ?, department_id = ?, status = ?, visibility = ?, updated_at = ?
         WHERE organization_id = ? AND id = ? AND deleted_at IS NULL`
      )
      .run(
        patch.title ?? current.title,
        patch.description ?? current.description,
        patch.ownerPersonId !== undefined ? patch.ownerPersonId : current.ownerPersonId,
        patch.ownerName ?? current.ownerName,
        patch.dueDate ?? current.dueDate,
        patch.priority ?? current.priority,
        patch.locationId !== undefined ? patch.locationId : current.locationId,
        patch.departmentId !== undefined ? patch.departmentId : current.departmentId,
        patch.status ?? current.status,
        patch.visibility ?? current.visibility,
        nowIso(),
        organizationId,
        id
      );
    return this.getTaskById(organizationId, id);
  }

  softDeleteTask(organizationId, id) {
    const current = this.getTaskById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare("UPDATE tasks SET deleted_at = ?, updated_at = ? WHERE organization_id = ? AND id = ?")
      .run(nowIso(), nowIso(), organizationId, id);
    return current;
  }

  // --- Events ---
  listEvents(organizationId) {
    return this.db
      .prepare(
        "SELECT * FROM events WHERE organization_id = ? AND deleted_at IS NULL ORDER BY event_date ASC, created_at DESC"
      )
      .all(organizationId)
      .map(mapEvent);
  }

  getEventById(organizationId, id) {
    const row = this.db
      .prepare("SELECT * FROM events WHERE organization_id = ? AND id = ? AND deleted_at IS NULL")
      .get(organizationId, id);
    return mapEvent(row);
  }

  createEvent({
    id,
    organizationId,
    title,
    purpose = "",
    category = "family",
    eventDate,
    eventTime = "",
    coordinatorName = "",
    locationId = null,
    locationName = "",
    participants = [],
    status = "scheduled",
    notes = "",
    createdBy,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO events (
          id, organization_id, title, purpose, category, event_date, event_time,
          coordinator_name, location_id, location_name, participants_json, status, notes,
          created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        title,
        purpose,
        category,
        eventDate,
        eventTime,
        coordinatorName,
        locationId || null,
        locationName,
        JSON.stringify(Array.isArray(participants) ? participants : []),
        status,
        notes,
        createdBy,
        ts,
        ts
      );
    return this.getEventById(organizationId, id);
  }

  updateEvent(organizationId, id, patch) {
    const current = this.getEventById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE events
         SET title = ?, purpose = ?, category = ?, event_date = ?, event_time = ?,
             coordinator_name = ?, location_id = ?, location_name = ?, participants_json = ?,
             status = ?, notes = ?, updated_at = ?
         WHERE organization_id = ? AND id = ? AND deleted_at IS NULL`
      )
      .run(
        patch.title ?? current.title,
        patch.purpose ?? current.purpose,
        patch.category ?? current.category,
        patch.eventDate ?? current.eventDate,
        patch.eventTime ?? current.eventTime,
        patch.coordinatorName ?? current.coordinatorName,
        patch.locationId !== undefined ? patch.locationId : current.locationId,
        patch.locationName ?? current.locationName,
        JSON.stringify(
          Array.isArray(patch.participants) ? patch.participants : current.participants
        ),
        patch.status ?? current.status,
        patch.notes ?? current.notes,
        nowIso(),
        organizationId,
        id
      );
    return this.getEventById(organizationId, id);
  }

  softDeleteEvent(organizationId, id) {
    const current = this.getEventById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare("UPDATE events SET deleted_at = ?, updated_at = ? WHERE organization_id = ? AND id = ?")
      .run(nowIso(), nowIso(), organizationId, id);
    return current;
  }

  // --- Inbox ---
  listInboxItems(organizationId) {
    return this.db
      .prepare(
        "SELECT * FROM inbox_items WHERE organization_id = ? AND deleted_at IS NULL ORDER BY created_at DESC"
      )
      .all(organizationId)
      .map(mapInboxItem);
  }

  getInboxItemById(organizationId, id) {
    const row = this.db
      .prepare(
        "SELECT * FROM inbox_items WHERE organization_id = ? AND id = ? AND deleted_at IS NULL"
      )
      .get(organizationId, id);
    return mapInboxItem(row);
  }

  createInboxItem({
    id,
    organizationId,
    sourceType = "text",
    title,
    content = "",
    fileId = null,
    suggestedDestination = "task",
    createdBy,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO inbox_items (
          id, organization_id, source_type, title, content, file_id, suggested_destination,
          status, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)`
      )
      .run(id, organizationId, sourceType, title, content, fileId, suggestedDestination, createdBy, ts, ts);
    return this.getInboxItemById(organizationId, id);
  }

  updateInboxItem(organizationId, id, patch) {
    const current = this.getInboxItemById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE inbox_items
         SET title = ?, content = ?, status = ?, linked_entity_type = ?, linked_entity_id = ?, updated_at = ?
         WHERE organization_id = ? AND id = ? AND deleted_at IS NULL`
      )
      .run(
        patch.title ?? current.title,
        patch.content ?? current.content,
        patch.status ?? current.status,
        patch.linkedEntityType !== undefined
          ? patch.linkedEntityType
          : current.linkedEntityType,
        patch.linkedEntityId !== undefined ? patch.linkedEntityId : current.linkedEntityId,
        nowIso(),
        organizationId,
        id
      );
    return this.getInboxItemById(organizationId, id);
  }

  softDeleteInboxItem(organizationId, id) {
    const current = this.getInboxItemById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare("UPDATE inbox_items SET deleted_at = ?, updated_at = ? WHERE organization_id = ? AND id = ?")
      .run(nowIso(), nowIso(), organizationId, id);
    return current;
  }

  // --- Object Files metadata ---
  createFileRecord({
    id,
    organizationId,
    storageKey,
    originalFilename,
    displayFilename,
    mimeType,
    sizeBytes,
    sha256Checksum,
    sensitivity = "standard",
    uploadedBy,
  }) {
    this.db
      .prepare(
        `INSERT INTO object_files (
          id, organization_id, storage_key, original_filename, display_filename,
          mime_type, size_bytes, sha256_checksum, sensitivity, uploaded_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        storageKey,
        originalFilename,
        displayFilename,
        mimeType,
        sizeBytes,
        sha256Checksum,
        sensitivity,
        uploadedBy,
        nowIso()
      );
    return this.getFileById(organizationId, id);
  }

  getFileById(organizationId, id) {
    const row = this.db
      .prepare(
        "SELECT * FROM object_files WHERE organization_id = ? AND id = ? AND deleted_at IS NULL"
      )
      .get(organizationId, id);
    return mapFile(row);
  }

  // --- Observations ---
  createObservation({
    id,
    organizationId,
    sourceType,
    creatorUserId,
    relatedLocationId = null,
    content,
    originalFileId = null,
    sensitivity = "standard",
    confidence = 1.0,
    aiSummary = "",
    linkedEntities = [],
    provenance = "user_confirmed",
    retentionClass = "operational_record",
  }) {
    this.db
      .prepare(
        `INSERT INTO observations (
          id, organization_id, source_type, creator_user_id, related_location_id, content,
          original_file_id, sensitivity, confidence, ai_summary, linked_entities_json,
          provenance, retention_class, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        sourceType,
        creatorUserId,
        relatedLocationId,
        content,
        originalFileId,
        sensitivity,
        confidence,
        aiSummary,
        JSON.stringify(linkedEntities),
        provenance,
        retentionClass,
        nowIso()
      );
  }

  // --- Workflows ---
  createWorkflow({
    id,
    organizationId,
    workflowType,
    currentState,
    toolName,
    payload,
    missingFields = [],
    confidence = 1.0,
    actorUserId,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO workflows (
          id, organization_id, workflow_type, current_state, tool_name, payload_json,
          missing_fields_json, confidence, actor_user_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        workflowType,
        currentState,
        toolName,
        JSON.stringify(payload || {}),
        JSON.stringify(missingFields),
        confidence,
        actorUserId,
        ts,
        ts
      );
    return this.getWorkflowById(organizationId, id);
  }

  getWorkflowById(organizationId, id) {
    const row = this.db
      .prepare("SELECT * FROM workflows WHERE organization_id = ? AND id = ?")
      .get(organizationId, id);
    return mapWorkflow(row);
  }

  getLatestPendingWorkflowForUser(organizationId, actorUserId) {
    const row = this.db
      .prepare(
        `SELECT * FROM workflows
         WHERE organization_id = ? AND actor_user_id = ? AND current_state IN ('needs_info', 'awaiting_confirmation')
         ORDER BY updated_at DESC LIMIT 1`
      )
      .get(organizationId, actorUserId);
    return mapWorkflow(row);
  }

  listPendingWorkflows(organizationId, actorUserId = null) {
    if (actorUserId) {
      return this.db
        .prepare(
          `SELECT * FROM workflows
           WHERE organization_id = ? AND actor_user_id = ? AND current_state IN ('needs_info', 'awaiting_confirmation')
           ORDER BY updated_at DESC`
        )
        .all(organizationId, actorUserId)
        .map(mapWorkflow);
    }
    return this.db
      .prepare(
        `SELECT * FROM workflows
         WHERE organization_id = ? AND current_state IN ('needs_info', 'awaiting_confirmation')
         ORDER BY updated_at DESC`
      )
      .all(organizationId)
      .map(mapWorkflow);
  }

  updateWorkflow(organizationId, id, patch) {
    const current = this.getWorkflowById(organizationId, id);
    if (!current) return null;
    this.db
      .prepare(
        `UPDATE workflows
         SET current_state = ?, payload_json = ?, missing_fields_json = ?, confidence = ?,
             linked_entity_type = ?, linked_entity_id = ?, updated_at = ?
         WHERE organization_id = ? AND id = ?`
      )
      .run(
        patch.currentState ?? current.currentState,
        JSON.stringify(patch.payload !== undefined ? patch.payload : current.payload),
        JSON.stringify(
          patch.missingFields !== undefined ? patch.missingFields : current.missingFields
        ),
        patch.confidence ?? current.confidence,
        patch.linkedEntityType !== undefined
          ? patch.linkedEntityType
          : current.linkedEntityType,
        patch.linkedEntityId !== undefined ? patch.linkedEntityId : current.linkedEntityId,
        nowIso(),
        organizationId,
        id
      );
    return this.getWorkflowById(organizationId, id);
  }

  // --- Audit Events (append-only) ---
  appendAuditEvent({
    id,
    organizationId,
    actorUserId,
    actorName = "",
    action,
    entityType,
    entityId,
    oldValue = null,
    newValue = null,
    source = "api",
    aiAssisted = false,
  }) {
    const ts = nowIso();
    this.db
      .prepare(
        `INSERT INTO audit_events (
          id, organization_id, actor_user_id, actor_name, action, entity_type, entity_id,
          old_value_json, new_value_json, source, ai_assisted, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        organizationId,
        actorUserId || null,
        actorName,
        action,
        entityType,
        entityId,
        oldValue ? JSON.stringify(oldValue) : null,
        newValue ? JSON.stringify(newValue) : null,
        source,
        aiAssisted ? 1 : 0,
        ts
      );
  }

  listAuditEvents(organizationId, limit = 100) {
    return this.db
      .prepare(
        "SELECT * FROM audit_events WHERE organization_id = ? ORDER BY created_at DESC LIMIT ?"
      )
      .all(organizationId, limit)
      .map(mapAuditEvent);
  }
}
