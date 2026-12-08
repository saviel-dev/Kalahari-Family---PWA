export const ROLES = [
  { id: "admin", label: "Administrador principal", badge: "bg-[#172554] text-white border-[#172554]" },
  { id: "finance", label: "Resp. Administración", badge: "bg-[#15803D] text-white border-[#15803D]" },
  { id: "agriculture", label: "Resp. Agricultura", badge: "bg-[#EA580C] text-white border-[#EA580C]" },
  { id: "family", label: "Usuario familiar", badge: "bg-[#0F766E] text-white border-[#0F766E]" },
];

export const EVENT_CATEGORIES = [
  "Salidas a la ciudad",
  "Compras",
  "Citas médicas",
  "Reuniones",
  "Visitas",
  "Actividades familiares",
  "Actividades escolares",
  "Otros eventos",
];

export const LEGACY_DEMO_IDS = {
  tasks: ["tsk-1", "tsk-2", "tsk-3", "tsk-4", "tsk-5", "tsk-6", "tsk-7"],
  projects: ["prj-1", "prj-2", "prj-3", "prj-4", "prj-5"],
  events: ["evt-1", "evt-2", "evt-3", "evt-4"],
  approvals: ["app-1", "app-2", "app-3"],
  issues: ["iss-1", "iss-2", "iss-3"],
  maintenance: ["mnt-1", "mnt-2", "mnt-3", "mnt-4"],
  departments: [
    "dep-household",
    "dep-maintenance",
    "dep-construction",
    "dep-gardening",
    "dep-transportation",
    "dep-safety",
    "dep-finance",
    "dep-purchasing",
    "dep-school",
    "dep-egg",
    "dep-rabbit",
    "dep-minimarket",
  ],
  activity: ["log-1", "log-2", "log-3", "log-4", "log-5", "log-6"],
  people: [
    "person-carlos-morales",
    "person-maria-morales",
    "person-manuel-rivas",
    "person-abdou-diallo",
    "person-pedro-silva",
    "person-camila-vargas",
    "person-juan-perez",
    "person-laura-dominguez",
  ],
  teams: ["team-maintenance", "team-agriculture", "team-household"],
  coachConversations: ["conv-passport", "conv-kelly-house"],
};

export const INITIAL_TASKS = [];
export const INITIAL_PROJECTS = [];
export const INITIAL_EVENTS = [];
export const INITIAL_APPROVALS = [];
export const INITIAL_ISSUES = [];
export const INITIAL_MAINTENANCE = [];
export const INITIAL_DEPARTMENTS = [];
export const INITIAL_ACTIVITY_LOG = [];
export const INITIAL_REMINDERS = [];
export const INITIAL_MEMORY_RECORDS = [];
export const INITIAL_RECOMMENDATIONS = [];
