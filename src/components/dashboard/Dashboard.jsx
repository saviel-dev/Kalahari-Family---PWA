import React, { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import ActionModal from "./ActionModal";
import LogoutButton from "./ui/LogoutButton";
import useHouseholdCollections from "../../hooks/useHouseholdCollections";

// Vistas
import HomeView from "./views/HomeView";
import CoachView from "./views/CoachView";
import ManagementView from "./views/ManagementView";
import TasksView from "./views/TasksView";
import EventsView from "./views/EventsView";
import ApprovalsView from "./views/ApprovalsView";
import IssuesView from "./views/IssuesView";
import PeopleView from "./views/PeopleView";
import FinanceView from "./views/FinanceView";
import AssetsInventoryView from "./views/AssetsInventoryView";
import SettingsView from "./views/SettingsView";
import LocationsView from "./views/LocationsView";
import InboxView from "./views/InboxView";
import ActionCenterView from "./views/ActionCenterView";
import GlobalSearchView from "./views/GlobalSearchView";
import PlaceholderView from "./views/PlaceholderView";
import { SUPPORTED_LOCALES, useI18n } from "../../i18n/I18nContext";
import usePhase1Data from "../../hooks/usePhase1Data";

import {
  ClipboardList, Inbox, RefreshCw, Calendar, Home, Bot,
  Users, MapPin, Briefcase, Activity, Search, Wallet, Folder, Settings, Menu, Bell,
} from "lucide-react";

import { ROLES } from "../../data/dashboardData";
import { phase1Api } from "../../services/phase1Api";

// Mapa de títulos y metadatos por sección
const NAV_META = {
  dashboard: { title: "Inicio", description: "Resumen del día, prioridades y alertas importantes." },
  coach: { title: "Kalahari Coach", description: "Asistente central para consultar, solicitar, crear y gestionar cualquier cosa." },
  management: { title: "Gestión", description: "Tareas, proyectos, rutinas, calendario, eventos y mantenimiento.", icon: Briefcase },
  people: { title: "Personas y equipos", description: "Familia, trabajadores, proveedores, departamentos y responsabilidades.", icon: Users },
  finance: { title: "Finanzas y negocios", description: "Controla los recursos, administra las finanzas y supervisa el rendimiento de tus negocios.", icon: Wallet },
  resources: { title: "Documentos y recursos", description: "Documentos, activos, vehículos, equipos e inventario de Kalahari Family.", icon: Folder },
  documents: { title: "Documentos y recursos", description: "Documentos, activos, vehículos, equipos e inventario de Kalahari Family.", icon: Folder },
  settings: { title: "Configuración", description: "Preferencias y configuración de Kalahari Family.", icon: Settings },
  actioncenter: { title: "Action Center", description: "Elementos que requieren atención inmediata", icon: ClipboardList },
  inbox: { title: "Inbox", description: "Bandeja de mensajes y solicitudes", icon: Inbox },
  tasks: { title: "Tasks", description: "Tareas asignadas" },
  routines: { title: "Routines", description: "Rutinas y actividades recurrentes", icon: RefreshCw },
  calendar: { title: "Calendar", description: "Eventos y agenda familiar" },
  locations: { title: "Locations", description: "Propiedades y ubicaciones", icon: MapPin },
  departments: { title: "Departments", description: "Áreas y departamentos operativos", icon: Briefcase },
  activity: { title: "Activity", description: "Historial de actividades", icon: Activity },
  search: { title: "Search", description: "Buscar en Kalahari Family", icon: Search },
};

const SEARCH_RESULT_META = {
  person: { kind: "Persona", nav: "people" },
  location: { kind: "Ubicación", nav: "locations" },
  department: { kind: "Departamento", nav: "departments" },
  task: { kind: "Tarea", nav: "management" },
  event: { kind: "Evento", nav: "calendar" },
  inbox_item: { kind: "Inbox", nav: "inbox" },
};

const LOCAL_SEARCH_GROUPS = [
  { collection: "projects", kind: "Proyecto", nav: "management" },
  { collection: "approvals", kind: "Solicitud", nav: "actioncenter" },
  { collection: "issues", kind: "Incidencia", nav: "issues" },
  { collection: "maintenance", kind: "Mantenimiento", nav: "management" },
  { collection: "teams", kind: "Equipo", nav: "people" },
  { collection: "documents", kind: "Documento", nav: "resources" },
  { collection: "assets", kind: "Activo", nav: "resources" },
  { collection: "inventory", kind: "Inventario", nav: "resources" },
  { collection: "businesses", kind: "Negocio", nav: "finance" },
  { collection: "transactions", kind: "Movimiento", nav: "finance" },
  { collection: "coachSessions", kind: "Conversación", nav: "coach" },
  { collection: "reminders", kind: "Recordatorio", nav: "coach" },
  { collection: "memoryRecords", kind: "Memoria", nav: "coach" },
  { collection: "recommendations", kind: "Recomendación", nav: "coach" },
];

const NON_SEARCHABLE_FIELDS = new Set([
  "id",
  "roles",
  "history",
  "messages",
  "attachments",
  "serverUpdatedAt",
]);

function getSearchableText(value) {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(getSearchableText).join(" ");
  }
  if (!value || typeof value !== "object") return "";

  return Object.entries(value)
    .filter(([key]) => !NON_SEARCHABLE_FIELDS.has(key))
    .map(([, nestedValue]) => getSearchableText(nestedValue))
    .join(" ");
}

function getRecordTitle(record) {
  return (
    record.title ||
    record.name ||
    record.problem ||
    record.label ||
    record.description ||
    "Registro sin título"
  );
}

export default function Dashboard({ user, onLogout }) {
  const currentUser = user;
  const {
    collections: firestoreCollections,
    collectionSetters: firestoreSetters,
    membershipRole,
  } =
    useHouseholdCollections(currentUser?.id);
  const phase1Data = usePhase1Data(currentUser?.id);
  const collections = { ...firestoreCollections, ...phase1Data.collections };
  const collectionSetters = {
    ...firestoreSetters,
    ...phase1Data.collectionSetters,
  };
  const {
    tasks = [],
    projects = [],
    events = [],
    approvals = [],
    issues = [],
    maintenance = [],
    departments = [],
    activity: activityLog = [],
    reminders = [],
    memoryRecords = [],
    recommendations = [],
    people = [],
    teams = [],
    coachSessions = [],
    businesses = [],
    transactions = [],
    documents = [],
    assets = [],
    inventory = [],
    settings = [],
    locations = [],
    inboxItems = [],
    inboxAccessDenied = false,
    actionCenter = null,
  } = collections;
  const {
    tasks: setTasks,
    projects: setProjects,
    events: setEvents,
    approvals: setApprovals,
    issues: setIssues,
    maintenance: setMaintenance,
    departments: setDepartments,
    activity: setActivityLog,
    recommendations: setRecommendations,
    people: setPeople,
    teams: setTeams,
    coachSessions: setCoachSessions,
  } = collectionSetters;

  const [activeNav, setActiveNav] = useState("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [apiSearchResults, setApiSearchResults] = useState([]);
  const [searchStatus, setSearchStatus] = useState("idle");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [pendingCoachPrompt, setPendingCoachPrompt] = useState("");
  const searchRootRef = useRef(null);
  const searchInputRef = useRef(null);
  const notificationsRootRef = useRef(null);
  const { locale, setLocale, t } = useI18n();

  useEffect(() => {
    if (!searchOpen && !notificationsOpen) return undefined;

    const closeOutsidePopovers = (event) => {
      if (!searchRootRef.current?.contains(event.target)) setSearchOpen(false);
      if (!notificationsRootRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setSearchOpen(false);
      setNotificationsOpen(false);
    };

    document.addEventListener("pointerdown", closeOutsidePopovers);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutsidePopovers);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [searchOpen, notificationsOpen]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!searchOpen || !query) {
      setApiSearchResults([]);
      setSearchStatus("idle");
      return undefined;
    }

    let active = true;
    setSearchStatus("loading");
    const timeoutId = window.setTimeout(() => {
      phase1Api
        .search(query)
        .then(({ results = [] }) => {
          if (!active) return;
          setApiSearchResults(
            results.flatMap((result) => {
              const meta = SEARCH_RESULT_META[result.entityType];
              return meta
                ? [{ ...result, ...meta, id: `${result.entityType}-${result.id}` }]
                : [];
            })
          );
          setSearchStatus("ready");
        })
        .catch((error) => {
          if (!active) return;
          setApiSearchResults([]);
          setSearchStatus("error");
          window.dispatchEvent(
            new CustomEvent("kalahari:backend-error", {
              detail: { message: `No se pudo buscar en la API de Kalahari. ${error.message}` },
            })
          );
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [searchOpen, searchQuery]);

  // Fecha actual formateada para el header según el idioma activo
  const dateLocale = locale === "en" ? "en-US" : locale === "pt" ? "pt-PT" : "es-ES";
  const todayFormatted = new Date().toLocaleDateString(dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const userRole =
    membershipRole === "owner"
      ? "admin"
      : membershipRole || currentUser?.role || "family";
  const activeUser =
    currentUser?.role === userRole
      ? currentUser
      : { ...currentUser, role: userRole };
  const currentRole = ROLES.find((r) => r.id === userRole);

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectSearchResult = (result) => {
    handleSelectNav(result.nav);
    setSearchQuery("");
    setSearchOpen(false);
  };

  const handleSelectNotification = (notification) => {
    handleSelectNav(notification.nav);
    setNotificationsOpen(false);
  };

  // Navegación directa hacia Kalahari Coach con consulta opcional desde Gestión
  const handleAskCoach = (prompt = "") => {
    if (prompt) setPendingCoachPrompt(prompt);
    handleSelectNav("coach");
  };

  // Modal de acciones generales
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: "task", initialData: {} });

  // Filtrado por rol (respetando permisos en la interfaz)
  const visibleTasks = tasks.filter((t) => !t.roles || t.roles.includes(userRole));
  const visibleProjects = projects.filter((p) => !p.roles || p.roles.includes(userRole));
  const visibleEvents = events.filter((e) => !e.roles || e.roles.includes(userRole));
  const visibleApprovals = approvals.filter((a) => !a.roles || a.roles.includes(userRole));
  const visibleIssues = issues.filter((i) => !i.roles || i.roles.includes(userRole));
  const visibleMaintenance = maintenance.filter((m) => !m.roles || m.roles.includes(userRole));
  const visibleDepartments = departments.filter((d) => !d.roles || d.roles.includes(userRole));
  const visibleReminders = reminders.filter((r) => !r.roles || r.roles.includes(userRole));
  const visibleMemoryRecords = memoryRecords.filter((m) => !m.roles || m.roles.includes(userRole));
  const visibleRecommendations = recommendations.filter((r) => !r.roles || r.roles.includes(userRole));
  const localSearchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("es");
    if (!query) return [];

    const recordsByCollection = {
      projects: visibleProjects,
      approvals: visibleApprovals,
      issues: visibleIssues,
      maintenance: visibleMaintenance,
      teams: teams.filter((record) => !record.roles || record.roles.includes(userRole)),
      documents: documents.filter((record) => !record.roles || record.roles.includes(userRole)),
      assets: assets.filter((record) => !record.roles || record.roles.includes(userRole)),
      inventory: inventory.filter((record) => !record.roles || record.roles.includes(userRole)),
      businesses: businesses.filter((record) => !record.roles || record.roles.includes(userRole)),
      transactions: transactions.filter((record) => !record.roles || record.roles.includes(userRole)),
      coachSessions,
      reminders: visibleReminders,
      memoryRecords: visibleMemoryRecords,
      recommendations: visibleRecommendations,
    };

    return LOCAL_SEARCH_GROUPS.flatMap((group) =>
      (recordsByCollection[group.collection] || [])
        .filter((record) => getSearchableText(record).toLocaleLowerCase("es").includes(query))
        .map((record) => ({
          id: `${group.collection}-${record.id}`,
          kind: group.kind,
          nav: group.nav,
          title: getRecordTitle(record),
          detail: [
            record.department,
            record.assignedTo || record.responsible || record.manager,
            record.dueDate || record.date,
          ]
            .filter(Boolean)
            .join(" · "),
        }))
    );
  }, [
    searchQuery,
    visibleProjects,
    visibleApprovals,
    visibleIssues,
    visibleMaintenance,
    teams,
    documents,
    assets,
    inventory,
    businesses,
    transactions,
    coachSessions,
    visibleReminders,
    visibleMemoryRecords,
    visibleRecommendations,
    userRole,
  ]);
  const searchResults = [...apiSearchResults, ...localSearchResults].slice(0, 8);

  const metrics = {
    role: userRole,
    pendingTasks: visibleTasks.filter((t) => t.status === "pending").length,
    activeProjects: visibleProjects.filter((p) => p.status !== "completado").length,
    upcomingEvents: visibleEvents.length,
    pendingApprovals: visibleApprovals.filter((a) => a.status === "pending").length,
    criticalIssues: visibleIssues.filter((i) => i.status === "open").length,
    openMaintenance: visibleMaintenance.filter((m) => m.status !== "resuelta").length,
  };

  const notifications = useMemo(
    () => [
      ...visibleApprovals
        .filter((record) => record.status === "pending")
        .map((record) => ({
          id: `approval-${record.id}`,
          kind: "Solicitud pendiente",
          title: record.title || "Solicitud financiera",
          detail: [record.requester, record.amount].filter(Boolean).join(" · "),
          nav: "actioncenter",
        })),
      ...visibleIssues
        .filter((record) => record.status === "open")
        .map((record) => ({
          id: `issue-${record.id}`,
          kind: "Incidencia abierta",
          title: record.title || "Incidencia sin título",
          detail: [record.priority, record.responsible].filter(Boolean).join(" · "),
          nav: "issues",
        })),
      ...visibleMaintenance
        .filter((record) => record.status !== "resuelta")
        .map((record) => ({
          id: `maintenance-${record.id}`,
          kind: "Mantenimiento abierto",
          title: record.problem || record.title || "Mantenimiento pendiente",
          detail: [record.location, record.assignedTo].filter(Boolean).join(" · "),
          nav: "management",
        })),
      ...visibleTasks
        .filter(
          (record) =>
            record.status === "pending" &&
            (record.isOverdue || record.dateBucket === "overdue")
        )
        .map((record) => ({
          id: `task-${record.id}`,
          kind: "Tarea vencida",
          title: record.title || "Tarea sin título",
          detail: [record.assignedTo, record.dueDate].filter(Boolean).join(" · "),
          nav: "tasks",
        })),
    ],
    [visibleApprovals, visibleIssues, visibleMaintenance, visibleTasks]
  );

  // Registro cronológico automático en Actividad Reciente
  const appendActivity = (type, action, detail, department = "") => {
    const time = new Date().toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      action,
      detail,
      actor: currentUser?.name || "Usuario actual",
      department,
      timestamp: `Hoy, ${time}`,
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 30));
  };

  // Handlers compartidos
  const handleToggleTask = (id) => {
    const target = tasks.find((t) => t.id === id);
    setTasks((p) =>
      p.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "pending" ? "completed" : "pending" }
          : t
      )
    );
    if (target) {
      appendActivity(
        "task",
        target.status === "pending" ? "Tarea completada" : "Tarea reabierta",
        target.title,
        target.department
      );
    }
  };

  const handleDeleteTask = (id) => setTasks((p) => p.filter((t) => t.id !== id));

  const handleAdvanceProject = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const nextProgress = Math.min(100, (target.progress || 0) + 10);
    const nextStatus = nextProgress >= 100 ? "completado" : target.status;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, progress: nextProgress, status: nextStatus } : p
      )
    );
    appendActivity(
      "project",
      nextProgress >= 100 ? "Proyecto finalizado" : `Proyecto actualizado (${nextProgress}%)`,
      target.name,
      target.department
    );
  };

  const handleToggleAttendance = (id) =>
    setEvents((p) =>
      p.map((e) =>
        e.id === id
          ? { ...e, status: e.status === "confirmed" ? "pending" : "confirmed" }
          : e
      )
    );

  const handleUpdateEvent = (id, patch) =>
    setEvents((p) => p.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const handleDeleteEvent = (id) => setEvents((p) => p.filter((e) => e.id !== id));

  const handleUpdateApproval = (id, patch) =>
    setApprovals((p) => p.map((a) => (a.id === id ? { ...a, ...patch } : a)));

  const handleDeleteApproval = (id) =>
    setApprovals((p) => p.filter((a) => a.id !== id));

  const handleApprove = (id) => {
    const target = approvals.find((a) => a.id === id);
    const at = new Date().toLocaleString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    setApprovals((p) =>
      p.map((a) =>
        a.id === id
          ? {
              ...a,
              status: "approved",
              history: [
                ...(a.history || []),
                { action: "Solicitud aprobada", actor: currentUser?.name || "Usuario", at },
              ],
            }
          : a
      )
    );
    if (target) {
      appendActivity("approval", "Aprobación realizada", target.title, target.department || "Finance");
    }
  };

  const handleReject = (id) => {
    const target = approvals.find((a) => a.id === id);
    const at = new Date().toLocaleString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    setApprovals((p) =>
      p.map((a) =>
        a.id === id
          ? {
              ...a,
              status: "rejected",
              history: [
                ...(a.history || []),
                { action: "Solicitud rechazada", actor: currentUser?.name || "Usuario", at },
              ],
            }
          : a
      )
    );
    if (target) {
      appendActivity("approval", "Solicitud rechazada", target.title, target.department || "Finance");
    }
  };

  const handleResolveIssue = (id) => {
    const target = issues.find((i) => i.id === id);
    const time = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    setIssues((p) =>
      p.map((i) =>
        i.id === id
          ? { ...i, status: "resolved", lastUpdate: `Hoy ${time} — Marcada como resuelta` }
          : i
      )
    );
    if (target) {
      appendActivity("issue", "Incidencia crítica resuelta", target.title, target.department);
    }
  };

  const handleUpdateIssueNote = (id, note) => {
    const target = issues.find((i) => i.id === id);
    const time = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    setIssues((p) =>
      p.map((i) =>
        i.id === id ? { ...i, lastUpdate: `Hoy ${time} — ${note}` } : i
      )
    );
    if (target) {
      appendActivity("issue", "Incidencia crítica actualizada", `${target.title} — ${note}`, target.department);
    }
  };

  const handleCycleMaintenanceStatus = (id) => {
    const target = maintenance.find((m) => m.id === id);
    if (!target) return;
    const nextMap = { abierta: "en_proceso", en_proceso: "resuelta", resuelta: "abierta" };
    const nextStatus = nextMap[target.status] || "en_proceso";
    setMaintenance((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: nextStatus } : m))
    );
    appendActivity(
      "maintenance",
      `Mantenimiento: ${nextStatus.replace("_", " ")}`,
      target.problem,
      target.department
    );
  };

  const handleDismissRec = (id) => setRecommendations((p) => p.filter((r) => r.id !== id));

  const handleOpenModal = (type, initialData = {}) => setModalConfig({ isOpen: true, type, initialData });

  // Creación centralizada de cualquier entidad (desde Gestión, Coach o vistas individuales)
  const handleSaveModal = (type, data) => {
    const dept = data.department || "";

    if (type === "task") {
      const newTask = {
        id: `tsk-${Date.now()}`,
        title: data.title,
        description: data.description || "Registrada en Gestión",
        dueDate: data.dueDate || "",
        dateBucket: "today",
        isOverdue: false,
        priority: data.priority || "medium",
        status: "pending",
        project: data.project || "",
        department: dept,
        assignedTo: data.assignedTo || currentUser.name,
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setTasks((p) => [newTask, ...p]);
      appendActivity("task", "Nueva tarea creada", newTask.title, dept);
    } else if (type === "project") {
      const collabList =
        typeof data.collaborators === "string"
          ? data.collaborators.split(",").map((s) => s.trim()).filter(Boolean)
          : Array.isArray(data.collaborators)
          ? data.collaborators
          : [];
      const newProject = {
        id: `prj-${Date.now()}`,
        name: data.name || data.title,
        description: data.description || "",
        leader: data.leader || currentUser.name,
        collaborators: collabList,
        department: dept,
        progress: 0,
        dueDate: data.dueDate || "",
        dateBucket: "upcoming",
        priority: data.priority || "medium",
        status: data.status || "activo",
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setProjects((p) => [newProject, ...p]);
      appendActivity("project", "Nuevo proyecto creado", newProject.name, dept);
    } else if (type === "event") {
      const newEvent = {
        id: `evt-${Date.now()}`,
        title: data.title,
        category: data.category || "Otros eventos",
        department: dept,
        date: data.date || "",
        dateBucket: "upcoming",
        time: data.time || "",
        location: data.location || "",
        participants: Array.isArray(data.participants)
          ? data.participants
          : [data.participants].filter(Boolean),
        coordinator: data.coordinator || currentUser.name,
        status: "confirmed",
        priority: "medium",
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setEvents((p) => [newEvent, ...p]);
      appendActivity("event", "Evento programado", newEvent.title, dept);
    } else if (type === "fund") {
      const rawAmount = String(data.amount || "0").trim();
      const hasCurrency = rawAmount.startsWith("$") || /stn|dobras|eur|€/i.test(rawAmount);
      const formattedAmount = hasCurrency ? rawAmount : `$${rawAmount}`;
      const requestTime = new Date();
      const requestedAt = requestTime.toLocaleString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const newApproval = {
        id: `app-${Date.now()}`,
        type: "Solicitud de fondos",
        title: data.title,
        reason: data.reason || "",
        requester: currentUser.name,
        beneficiary: currentUser.name,
        department: dept,
        date: requestedAt,
        dateBucket: "today",
        amount: formattedAmount,
        status: "pending",
        urgency: data.urgency || "medium",
        history: [
          {
            action: "Solicitud creada",
            actor: currentUser.name || "Usuario",
            at: requestedAt,
          },
        ],
        roles: ["admin", "finance", userRole],
      };
      setApprovals((p) => [newApproval, ...p]);
      appendActivity("approval", "Solicitud de fondos creada", `${newApproval.title} (${formattedAmount})`, dept);
    } else if (type === "issue") {
      const newIssue = {
        id: `iss-${Date.now()}`,
        title: data.title,
        description: data.description || data.nextAction || "Incidencia reportada",
        responsible: data.responsible || currentUser.name,
        department: dept,
        createdDate: "Hoy",
        dateBucket: "today",
        priority: data.priority || "high",
        lastUpdate: "Registrada recién",
        nextReview: data.nextReview || "",
        nextAction: data.nextAction || "",
        status: "open",
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setIssues((p) => [newIssue, ...p]);
      appendActivity("issue", "Incidencia crítica registrada", newIssue.title, dept);
    } else if (type === "maintenance") {
      const newMaint = {
        id: `mnt-${Date.now()}`,
        problem: data.problem || data.title,
        location: data.location || "",
        requester: data.requester || currentUser.name,
        date: "Hoy",
        dateBucket: "today",
        assignedTo: data.assignedTo || "",
        department: data.department || "",
        priority: data.priority || "medium",
        status: "abierta",
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setMaintenance((p) => [newMaint, ...p]);
      appendActivity("maintenance", "Solicitud de mantenimiento recibida", newMaint.problem, newMaint.department);
    } else if (type === "department") {
      const membersArr =
        typeof data.members === "string"
          ? data.members.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
      const newDept = {
        id: `dep-${Date.now()}`,
        name: data.name,
        manager: data.manager || currentUser.name,
        members: membersArr,
        membersCount: membersArr.length,
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setDepartments((p) => [...p, newDept]);
      appendActivity("department", "Departamento agregado", newDept.name, newDept.name);
    }
  };

  const handleTriggerFromCoach = (workflow, payload) => handleSaveModal(workflow, payload);

  const renderCoachView = () => (
    <CoachView
      user={activeUser}
      metrics={metrics}
      tasks={visibleTasks}
      projects={visibleProjects}
      events={visibleEvents}
      approvals={visibleApprovals}
      issues={visibleIssues}
      maintenance={visibleMaintenance}
      reminders={visibleReminders}
      memoryRecords={visibleMemoryRecords}
      people={people}
      conversations={coachSessions}
      onSaveConversations={setCoachSessions}
      initialPrompt={pendingCoachPrompt}
      onClearInitialPrompt={() => setPendingCoachPrompt("")}
      onTriggerFromCoach={handleTriggerFromCoach}
      onRefreshPhase1Data={phase1Data.refresh}
      onNavigateTo={handleSelectNav}
      isActive={activeNav === "coach"}
    />
  );

  // Renderizado de la vista activa
  const renderView = () => {
    const meta = NAV_META[activeNav] || NAV_META.dashboard;
    switch (activeNav) {
      case "coach":
        return null;
      case "management":
        return (
          <ManagementView
            user={activeUser}
            tasks={visibleTasks}
            projects={visibleProjects}
            issues={visibleIssues}
            maintenance={visibleMaintenance}
            events={visibleEvents}
            approvals={visibleApprovals}
            departments={visibleDepartments}
            activityLog={activityLog}
            onCreateActivity={handleSaveModal}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onAdvanceProject={handleAdvanceProject}
            onResolveIssue={handleResolveIssue}
            onUpdateIssueNote={handleUpdateIssueNote}
            onCycleMaintenanceStatus={handleCycleMaintenanceStatus}
            onToggleAttendance={handleToggleAttendance}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
            onApprove={handleApprove}
            onReject={handleReject}
            onAskCoach={handleAskCoach}
          />
        );
      case "tasks":
        return (
          <TasksView
            tasks={visibleTasks}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onNewTask={() => handleOpenModal("task")}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      case "calendar":
        return (
          <EventsView
            events={visibleEvents}
            onToggleAttendance={handleToggleAttendance}
            onNewEvent={() => handleOpenModal("event")}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      case "approvals":
        return (
          <ApprovalsView
            approvals={visibleApprovals}
            onApprove={handleApprove}
            onReject={handleReject}
            onNewRequest={() => handleOpenModal("fund")}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      case "actioncenter":
        return (
          <ActionCenterView
            tasks={visibleTasks}
            events={visibleEvents}
            approvals={visibleApprovals}
            inboxItems={inboxItems}
            apiActionCenter={actionCenter}
            canReviewApprovals={["admin", "finance"].includes(userRole)}
            onToggleTask={handleToggleTask}
            onApprove={handleApprove}
            onReject={handleReject}
            onNavigateTo={handleSelectNav}
            onAskCoach={handleAskCoach}
          />
        );
      case "locations":
        return (
          <LocationsView
            locations={locations}
            canWrite={userRole !== "viewer"}
            onCreateLocation={phase1Data.createLocation}
            onUpdateLocation={phase1Data.updateLocation}
            onDeleteLocation={phase1Data.deleteLocation}
            onAskCoach={handleAskCoach}
          />
        );
      case "inbox":
        return (
          <InboxView
            items={inboxItems}
            canRead={!inboxAccessDenied}
            canWrite={userRole !== "viewer"}
            onCaptureItem={phase1Data.createInboxItem}
            onConvertToTask={(item) => phase1Data.convertInboxItem(item, "task")}
            onConvertToEvent={(item) => phase1Data.convertInboxItem(item, "event")}
            onArchiveItem={phase1Data.archiveInboxItem}
            onDeleteItem={phase1Data.deleteInboxItem}
            onAskCoach={handleAskCoach}
          />
        );
      case "search":
        return (
          <GlobalSearchView
            initialQuery={searchQuery}
            onNavigateTo={handleSelectNav}
            onAskCoach={handleAskCoach}
          />
        );
      case "finance":
        return (
          <FinanceView
            user={activeUser}
            approvals={visibleApprovals}
            businesses={businesses}
            transactions={transactions}
            onApprove={handleApprove}
            onReject={handleReject}
            onUpdateApproval={handleUpdateApproval}
            onDeleteApproval={handleDeleteApproval}
            onNewRequest={() => handleOpenModal("fund")}
            onAskCoach={handleAskCoach}
          />
        );
      case "issues":
        return (
          <IssuesView
            issues={visibleIssues}
            onResolveIssue={handleResolveIssue}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      case "people":
        return (
          <PeopleView
            people={people}
            teams={teams}
            departments={visibleDepartments}
            tasks={visibleTasks}
            projects={visibleProjects}
            issues={visibleIssues}
            onSavePeople={setPeople}
            onSaveTeams={setTeams}
            onAskCoach={handleAskCoach}
            onDeleteDepartment={(deptId) => {
              setDepartments((current) => current.filter((item) => item.id !== deptId));
            }}
            onSaveDepartment={(department) => {
              if (department.id) {
                setDepartments((current) =>
                  current.map((item) => item.id === department.id ? { ...item, ...department } : item)
                );
              } else {
                setDepartments((current) => [
                  ...current,
                  {
                    ...department,
                    id: `dep-${Date.now()}`,
                    members: [],
                    membersCount: 0,
                    roles: [userRole],
                  },
                ]);
              }
            }}
          />
        );
      case "resources":
        return (
          <AssetsInventoryView
            documents={documents}
            assets={assets}
            inventory={inventory}
            onAskCoach={handleAskCoach}
            onNavigateTo={handleSelectNav}
          />
        );
      case "settings":
        return <SettingsView user={activeUser} settings={settings} />;
      // Secciones placeholder (fases posteriores)
      case "routines":
      case "departments":
      case "documents":
      case "activity":
        return (
          <PlaceholderView
            title={meta.title}
            icon={meta.icon}
            description={meta.description}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      // Vista principal (Home)
      default:
        return (
          <HomeView
            metrics={metrics}
            user={activeUser}
            tasks={visibleTasks}
            events={visibleEvents}
            approvals={visibleApprovals}
            issues={visibleIssues}
            onToggleTask={handleToggleTask}
            onNavigateTo={handleSelectNav}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#F7F3EE] text-[#1C1917] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        user={activeUser}
        onLogout={onLogout}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Área de contenido principal */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          activeNav === "coach" ? "h-screen overflow-hidden" : "overflow-y-auto"
        }`}
      >
        {/* Header flotante blanco redondeado */}
        <header className="mx-4 sm:mx-6 mt-3 bg-white rounded-3xl px-5 sm:px-6 py-3 border border-[#EAE5DF]/80 shadow-[0_2px_14px_rgba(35,27,24,0.04)] flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          {/* Izquierda: Menú móvil + Bienvenida y Fecha */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden w-9 h-9 rounded-full bg-[#F7F3EE] border border-[#EAE5DF] flex items-center justify-center text-[#1C1917]"
              aria-label="Abrir menú"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="headline-font text-[20px] sm:text-[22px] font-bold text-[#1C1917] leading-tight tracking-tight truncate">
                {t("header.welcome", { name: currentUser?.name?.split(" ")[0] || "Julian" })}
              </h1>
              <p className="text-[11.5px] text-[#6E655E] font-medium capitalize mt-0.5">
                {todayFormatted}
              </p>
            </div>
          </div>

          {/* Derecha: Selector de idioma + Buscador + Notificaciones + Perfil */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Selector compacto de idioma (i18n Fase 1) */}
            <div
              className="hidden sm:inline-flex items-center rounded-md border border-[#EAE5DF] bg-[#FAF8F5] p-0.5"
              role="group"
              aria-label="Idioma"
            >
              {SUPPORTED_LOCALES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  aria-pressed={locale === code}
                  className={`px-1.5 py-1 rounded text-[10px] font-bold uppercase transition-colors ${
                    locale === code
                      ? "bg-[#231B18] text-white"
                      : "text-[#6E655E] hover:text-[#231B18]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
            {/* Barra de búsqueda integrada con expansión animada tipo pill */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchResults[0]) handleSelectSearchResult(searchResults[0]);
              }}
              className="flex items-center"
            >
              <div ref={searchRootRef} className="relative flex items-center">
                <div
                  className={`kalahari-search-pill ${
                    searchOpen ? "kalahari-search-pill--open" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!searchOpen) {
                        setSearchOpen(true);
                        setNotificationsOpen(false);
                        window.setTimeout(() => searchInputRef.current?.focus(), 60);
                      } else {
                        searchInputRef.current?.focus();
                      }
                    }}
                    aria-label="Buscar en Kalahari"
                    aria-expanded={searchOpen}
                    aria-controls="header-search-results"
                    title="Buscar"
                    className="kalahari-search-trigger"
                  >
                    <Search className="w-4 h-4 flex-shrink-0" />
                  </button>
                  <input
                    ref={searchInputRef}
                    type="search"
                    aria-label="Buscar en Kalahari"
                    aria-expanded={searchOpen}
                    aria-controls="header-search-results"
                    tabIndex={searchOpen ? 0 : -1}
                    value={searchQuery}
                    onFocus={() => {
                      setSearchOpen(true);
                      setNotificationsOpen(false);
                    }}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("header.search_placeholder")}
                    className="kalahari-search-input"
                  />
                </div>
                {searchOpen && (
                  <div
                    id="header-search-results"
                    role="listbox"
                    className="search-dropdown-animate absolute right-0 top-full z-[60] mt-2 w-[min(92vw,380px)] overflow-hidden rounded-xl border border-[#E8E0D8] bg-white shadow-[0_8px_24px_rgba(35,27,24,0.14)]"
                  >
                    <p className="border-b border-[#F0EBE5] px-4 py-2 text-[10px] font-bold uppercase tracking-wide text-[#81756D]">
                      {searchQuery.trim() ? "Resultados" : "Buscar en tus registros"}
                    </p>
                    {!searchQuery.trim() ? (
                      <p className="px-4 py-4 text-xs text-[#81756D]">
                        Escribe un nombre, tarea, proyecto o palabra clave.
                      </p>
                    ) : searchStatus === "loading" && searchResults.length === 0 ? (
                      <p role="status" className="px-4 py-4 text-xs text-[#81756D]">
                        Buscando registros autorizados…
                      </p>
                    ) : searchStatus === "error" && searchResults.length === 0 ? (
                      <p role="alert" className="px-4 py-4 text-xs text-[#A72E27]">
                        No se pudo completar la búsqueda.
                      </p>
                    ) : searchResults.length ? (
                      <div className="max-h-80 overflow-y-auto py-1">
                        {searchResults.map((result) => (
                          <button
                            key={result.id}
                            type="button"
                            role="option"
                            aria-selected="false"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => handleSelectSearchResult(result)}
                            className="block w-full px-4 py-2.5 text-left transition-colors hover:bg-[#FAF7F3] focus-visible:bg-[#FAF7F3] focus-visible:outline-none"
                          >
                            <span className="block truncate text-xs font-semibold text-[#302923]">
                              {result.title}
                              <span className="ml-2 text-[10px] font-medium text-[#A95032]">
                                {result.kind}
                              </span>
                            </span>
                            {result.detail && (
                              <span className="mt-0.5 block truncate text-[10px] text-[#81756D]">
                                {result.detail}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="px-4 py-4 text-xs text-[#81756D]">
                        No se encontraron registros que coincidan.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </form>

            {/* Botón circular de Notificaciones */}
            <div ref={notificationsRootRef} className="relative">
              <button
                type="button"
                aria-label={`Notificaciones: ${notifications.length} pendientes`}
                aria-expanded={notificationsOpen}
                aria-controls="header-notifications"
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setSearchOpen(false);
                }}
                className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#EAE5DF] flex items-center justify-center text-[#1C1917] hover:border-[#A35232] transition-colors relative"
                title="Notificaciones y pendientes"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#A35232] absolute top-2 right-2" />
                )}
              </button>
              {notificationsOpen && (
                <div
                  id="header-notifications"
                  className="absolute right-0 top-full z-[60] mt-2 w-[min(92vw,360px)] overflow-hidden rounded-xl border border-[#E8E0D8] bg-white shadow-[0_8px_24px_rgba(35,27,24,0.14)]"
                >
                  <div className="flex items-center justify-between border-b border-[#F0EBE5] px-4 py-3">
                    <div>
                      <h2 className="text-xs font-bold text-[#302923]">{t("header.notifications")}</h2>
                      <p className="mt-0.5 text-[10px] text-[#81756D]">
                        {notifications.length
                          ? `${notifications.length} pendiente${notifications.length === 1 ? "" : "s"}`
                          : t("header.all_caught_up")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectNav("actioncenter");
                        setNotificationsOpen(false);
                      }}
                      className="text-[10px] font-semibold text-[#A95032] hover:underline"
                    >
                      {t("nav.action_center")}
                    </button>
                  </div>
                  {notifications.length ? (
                    <div className="max-h-80 overflow-y-auto py-1">
                      {notifications.slice(0, 8).map((notification) => (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => handleSelectNotification(notification)}
                          className="block w-full border-b border-[#F7F3EE] px-4 py-2.5 text-left last:border-b-0 hover:bg-[#FAF7F3]"
                        >
                          <span className="block text-[10px] font-semibold text-[#A95032]">
                            {notification.kind}
                          </span>
                          <span className="mt-0.5 block truncate text-xs font-semibold text-[#302923]">
                            {notification.title}
                          </span>
                          {notification.detail && (
                            <span className="mt-0.5 block truncate text-[10px] text-[#81756D]">
                              {notification.detail}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-5 text-center text-xs text-[#81756D]">
                      {t("header.notifications_empty")}
                    </p>
                  )}
                  {notifications.length > 8 && (
                    <p className="border-t border-[#F0EBE5] px-4 py-2 text-[10px] text-[#81756D]">
                      Mostrando 8 de {notifications.length} pendientes.
                    </p>
                  )}
                  <div className="border-t border-[#F0EBE5] bg-[#FAF7F3] px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectNav("inbox");
                        setNotificationsOpen(false);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#A35232] hover:bg-[#8B4522] px-3 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      <span>{t("header.view_inbox")}</span>
                      {inboxItems.filter((item) => item.status === "open").length > 0 && (
                        <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                          {inboxItems.filter((item) => item.status === "open").length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Perfil de usuario en el Header */}
            <div className="flex items-center gap-2.5 pl-1">
              <div className="w-9 h-9 rounded-full bg-[#3D2B1F] text-white flex items-center justify-center text-[12px] font-semibold flex-shrink-0 ring-2 ring-[#F7F3EE]">
                {currentUser?.avatar ? (
                  <span>{currentUser.avatar}</span>
                ) : (
                  <span>
                    {(currentUser?.name || "J").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-[12.5px] font-bold text-[#1C1917] leading-tight">
                  {currentUser?.name || "Julian Herrera"}
                </p>
                <p className="text-[11px] text-[#6E655E] font-medium leading-tight mt-0.5">
                  {currentRole?.label || "Family Member"}
                </p>
              </div>
              <LogoutButton onClick={onLogout} />
            </div>
          </div>
        </header>

        <div
          className={
            activeNav === "coach"
              ? "flex flex-1 min-h-0 flex-col pb-16 md:pb-0"
              : "hidden"
          }
          aria-hidden={activeNav !== "coach"}
        >
          {renderCoachView()}
        </div>
        {activeNav !== "coach" && renderView()}

        {/* Footer (solo visible cuando no estamos en Coach para evitar scroll) */}
        {activeNav !== "coach" && (
          <footer className="py-2.5 pb-16 md:pb-2.5 text-center text-[11px] text-[#78716C] mt-auto flex-shrink-0">
            {t("footer.tagline")}
          </footer>
        )}
      </div>

      {/* Navegación móvil inferior priorizando Coach, Inicio, Centro de acciones e Inbox */}
      <nav
        aria-label="Navegación móvil principal"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5DFD7] px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        {[
          { id: "coach", label: t("nav.coach"), icon: Bot },
          { id: "dashboard", label: t("common.today"), icon: Home },
          { id: "actioncenter", label: t("nav.action_center"), icon: ClipboardList },
          { id: "inbox", label: t("nav.inbox"), icon: Inbox },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                active ? "bg-[#A35232] text-white" : "text-[#6E655E] hover:bg-[#FAF7F3]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modal de acciones */}
      <ActionModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        initialData={modalConfig.initialData}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        onSave={handleSaveModal}
      />
    </div>
  );
}
