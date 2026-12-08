// Matriz de roles y permisos en servidor para la Fase 1 (least privilege).

export const PERMISSIONS = {
  ORGANIZATION_READ: "organization:read",
  ORGANIZATION_MANAGE: "organization:manage",
  MEMBERS_READ: "members:read",
  MEMBERS_MANAGE: "members:manage",
  PEOPLE_READ: "people:read",
  PEOPLE_READ_SENSITIVE: "people:read_sensitive",
  PEOPLE_WRITE: "people:write",
  LOCATIONS_READ: "locations:read",
  LOCATIONS_WRITE: "locations:write",
  DEPARTMENTS_READ: "departments:read",
  DEPARTMENTS_WRITE: "departments:write",
  TASKS_READ: "tasks:read",
  TASKS_WRITE: "tasks:write",
  EVENTS_READ: "events:read",
  EVENTS_WRITE: "events:write",
  INBOX_READ: "inbox:read",
  INBOX_WRITE: "inbox:write",
  FILES_READ: "files:read",
  FILES_WRITE: "files:write",
  COACH_USE: "coach:use",
  SEARCH_READ: "search:read",
  ACTION_CENTER_READ: "action_center:read",
  AUDIT_READ: "audit:read",
};

export const ROLE_DEFINITIONS = {
  system_owner: {
    code: "system_owner",
    name: "System Owner",
    description: "Control total de la organización, permisos, auditoría y datos sensibles.",
    permissions: Object.values(PERMISSIONS),
  },
  household_admin: {
    code: "household_admin",
    name: "Household Administrator",
    description: "Administración operativa del hogar, personas, ubicaciones y departamentos.",
    permissions: [
      PERMISSIONS.ORGANIZATION_READ,
      PERMISSIONS.ORGANIZATION_MANAGE,
      PERMISSIONS.MEMBERS_READ,
      PERMISSIONS.PEOPLE_READ,
      PERMISSIONS.PEOPLE_READ_SENSITIVE,
      PERMISSIONS.PEOPLE_WRITE,
      PERMISSIONS.LOCATIONS_READ,
      PERMISSIONS.LOCATIONS_WRITE,
      PERMISSIONS.DEPARTMENTS_READ,
      PERMISSIONS.DEPARTMENTS_WRITE,
      PERMISSIONS.TASKS_READ,
      PERMISSIONS.TASKS_WRITE,
      PERMISSIONS.EVENTS_READ,
      PERMISSIONS.EVENTS_WRITE,
      PERMISSIONS.INBOX_READ,
      PERMISSIONS.INBOX_WRITE,
      PERMISSIONS.FILES_READ,
      PERMISSIONS.FILES_WRITE,
      PERMISSIONS.COACH_USE,
      PERMISSIONS.SEARCH_READ,
      PERMISSIONS.ACTION_CENTER_READ,
      PERMISSIONS.AUDIT_READ,
    ],
  },
  finance_admin: {
    code: "finance_admin",
    name: "Finance Administrator",
    description: "Gestión administrativa y seguimiento operativo autorizado.",
    permissions: [
      PERMISSIONS.ORGANIZATION_READ,
      PERMISSIONS.PEOPLE_READ,
      PERMISSIONS.LOCATIONS_READ,
      PERMISSIONS.DEPARTMENTS_READ,
      PERMISSIONS.TASKS_READ,
      PERMISSIONS.TASKS_WRITE,
      PERMISSIONS.EVENTS_READ,
      PERMISSIONS.EVENTS_WRITE,
      PERMISSIONS.INBOX_READ,
      PERMISSIONS.INBOX_WRITE,
      PERMISSIONS.FILES_READ,
      PERMISSIONS.FILES_WRITE,
      PERMISSIONS.COACH_USE,
      PERMISSIONS.SEARCH_READ,
      PERMISSIONS.ACTION_CENTER_READ,
    ],
  },
  department_leader: {
    code: "department_leader",
    name: "Department Leader",
    description: "Coordinación de tareas, eventos y ubicaciones de su área.",
    permissions: [
      PERMISSIONS.ORGANIZATION_READ,
      PERMISSIONS.PEOPLE_READ,
      PERMISSIONS.LOCATIONS_READ,
      PERMISSIONS.LOCATIONS_WRITE,
      PERMISSIONS.DEPARTMENTS_READ,
      PERMISSIONS.TASKS_READ,
      PERMISSIONS.TASKS_WRITE,
      PERMISSIONS.EVENTS_READ,
      PERMISSIONS.EVENTS_WRITE,
      PERMISSIONS.INBOX_READ,
      PERMISSIONS.INBOX_WRITE,
      PERMISSIONS.FILES_READ,
      PERMISSIONS.FILES_WRITE,
      PERMISSIONS.COACH_USE,
      PERMISSIONS.SEARCH_READ,
      PERMISSIONS.ACTION_CENTER_READ,
    ],
  },
  household_member: {
    code: "household_member",
    name: "Household Member",
    description: "Uso cotidiano de Coach, tareas propias, eventos e inbox sin datos sensibles.",
    permissions: [
      PERMISSIONS.ORGANIZATION_READ,
      PERMISSIONS.PEOPLE_READ,
      PERMISSIONS.LOCATIONS_READ,
      PERMISSIONS.DEPARTMENTS_READ,
      PERMISSIONS.TASKS_READ,
      PERMISSIONS.TASKS_WRITE,
      PERMISSIONS.EVENTS_READ,
      PERMISSIONS.EVENTS_WRITE,
      PERMISSIONS.INBOX_READ,
      PERMISSIONS.INBOX_WRITE,
      PERMISSIONS.FILES_READ,
      PERMISSIONS.FILES_WRITE,
      PERMISSIONS.COACH_USE,
      PERMISSIONS.SEARCH_READ,
      PERMISSIONS.ACTION_CENTER_READ,
    ],
  },
  viewer: {
    code: "viewer",
    name: "Viewer",
    description: "Consulta de solo lectura para registros operativos no sensibles.",
    permissions: [
      PERMISSIONS.ORGANIZATION_READ,
      PERMISSIONS.PEOPLE_READ,
      PERMISSIONS.LOCATIONS_READ,
      PERMISSIONS.DEPARTMENTS_READ,
      PERMISSIONS.TASKS_READ,
      PERMISSIONS.EVENTS_READ,
      PERMISSIONS.SEARCH_READ,
      PERMISSIONS.ACTION_CENTER_READ,
    ],
  },
};

export function normalizeRoleCode(role) {
  if (!role) return "household_member";
  const aliases = {
    owner: "system_owner",
    admin: "system_owner",
    finance: "finance_admin",
    agriculture: "department_leader",
    family: "household_member",
  };
  const resolved = aliases[role] || role;
  return ROLE_DEFINITIONS[resolved] ? resolved : "household_member";
}

export function getRolePermissions(roleCode) {
  const normalized = normalizeRoleCode(roleCode);
  return ROLE_DEFINITIONS[normalized]?.permissions || [];
}

export function hasPermission(roleCode, permission) {
  return getRolePermissions(roleCode).includes(permission);
}

export function sanitizePersonForRole(person, roleCode) {
  if (!person) return null;
  if (hasPermission(roleCode, PERMISSIONS.PEOPLE_READ_SENSITIVE)) {
    return person;
  }
  const { sensitiveNotes, birthDate, ...safePerson } = person;
  return {
    ...safePerson,
    restrictedFieldsHidden: Boolean(sensitiveNotes || birthDate),
  };
}

export function isPrivilegedRole(roleCode) {
  const normalized = normalizeRoleCode(roleCode);
  return normalized === "system_owner" || normalized === "household_admin";
}

export function filterTasksForSession(tasks, session) {
  if (isPrivilegedRole(session.roleCode)) return tasks;
  return tasks.filter(
    (task) =>
      task.visibility !== "private" ||
      task.createdBy === session.userId ||
      task.ownerName?.toLowerCase() === session.displayName?.toLowerCase()
  );
}

export function filterInboxForSession(items, session) {
  if (isPrivilegedRole(session.roleCode)) return items;
  return items.filter((item) => item.createdBy === session.userId);
}
