import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import ActionModal from "./ActionModal";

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
import PlaceholderView from "./views/PlaceholderView";

import {
  ClipboardList, Inbox, RefreshCw, Calendar,
  Users, MapPin, Briefcase, Activity, Search, Wallet, Folder, Settings, Menu, Bell, LogOut,
} from "lucide-react";

import {
  ROLES,
  INITIAL_TASKS,
  INITIAL_PROJECTS,
  INITIAL_EVENTS,
  INITIAL_APPROVALS,
  INITIAL_ISSUES,
  INITIAL_MAINTENANCE,
  INITIAL_DEPARTMENTS,
  INITIAL_ACTIVITY_LOG,
  INITIAL_REMINDERS,
  INITIAL_MEMORY_RECORDS,
  INITIAL_RECOMMENDATIONS,
} from "../../data/dashboardData";

// Helper seguro para persistir entidades en localStorage entre sesiones
function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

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

export default function Dashboard({ user, onLogout }) {
  const [currentUser] = useState(user);

  // Entidades compartidas con persistencia local
  const [tasks, setTasks] = useState(() => loadStored("kalahari_tasks_v2", INITIAL_TASKS));
  const [projects, setProjects] = useState(() => loadStored("kalahari_projects_v2", INITIAL_PROJECTS));
  const [events, setEvents] = useState(() => loadStored("kalahari_events_v2", INITIAL_EVENTS));
  const [approvals, setApprovals] = useState(() => loadStored("kalahari_approvals_v2", INITIAL_APPROVALS));
  const [issues, setIssues] = useState(() => loadStored("kalahari_issues_v2", INITIAL_ISSUES));
  const [maintenance, setMaintenance] = useState(() => loadStored("kalahari_maintenance_v2", INITIAL_MAINTENANCE));
  const [departments, setDepartments] = useState(() => loadStored("kalahari_departments_v2", INITIAL_DEPARTMENTS));
  const [activityLog, setActivityLog] = useState(() => loadStored("kalahari_activity_v2", INITIAL_ACTIVITY_LOG));
  const [recommendations, setRecommendations] = useState(INITIAL_RECOMMENDATIONS);

  useEffect(() => {
    try {
      localStorage.setItem("kalahari_tasks_v2", JSON.stringify(tasks));
      localStorage.setItem("kalahari_projects_v2", JSON.stringify(projects));
      localStorage.setItem("kalahari_events_v2", JSON.stringify(events));
      localStorage.setItem("kalahari_approvals_v2", JSON.stringify(approvals));
      localStorage.setItem("kalahari_issues_v2", JSON.stringify(issues));
      localStorage.setItem("kalahari_maintenance_v2", JSON.stringify(maintenance));
      localStorage.setItem("kalahari_departments_v2", JSON.stringify(departments));
      localStorage.setItem("kalahari_activity_v2", JSON.stringify(activityLog));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [tasks, projects, events, approvals, issues, maintenance, departments, activityLog]);

  const [activeNav, setActiveNav] = useState("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [pendingCoachPrompt, setPendingCoachPrompt] = useState("");

  // Fecha actual formateada para el header
  const todayFormatted = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const currentRole = ROLES.find((r) => r.id === currentUser?.role);

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Navegación directa hacia Kalahari Coach con consulta opcional desde Gestión
  const handleAskCoach = (prompt = "") => {
    if (prompt) setPendingCoachPrompt(prompt);
    handleSelectNav("coach");
  };

  // Modal de acciones generales
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: "task", initialData: {} });

  // Filtrado por rol (respetando permisos en la interfaz)
  const userRole = currentUser.role || "admin";
  const visibleTasks = tasks.filter((t) => !t.roles || t.roles.includes(userRole));
  const visibleProjects = projects.filter((p) => !p.roles || p.roles.includes(userRole));
  const visibleEvents = events.filter((e) => !e.roles || e.roles.includes(userRole));
  const visibleApprovals = approvals.filter((a) => !a.roles || a.roles.includes(userRole));
  const visibleIssues = issues.filter((i) => !i.roles || i.roles.includes(userRole));
  const visibleMaintenance = maintenance.filter((m) => !m.roles || m.roles.includes(userRole));
  const visibleDepartments = departments.filter((d) => !d.roles || d.roles.includes(userRole));
  const visibleReminders = INITIAL_REMINDERS.filter((r) => !r.roles || r.roles.includes(userRole));
  const visibleMemoryRecords = INITIAL_MEMORY_RECORDS.filter((m) => !m.roles || m.roles.includes(userRole));
  const visibleRecommendations = recommendations.filter((r) => !r.roles || r.roles.includes(userRole));

  const metrics = {
    role: userRole,
    pendingTasks: visibleTasks.filter((t) => t.status === "pending").length,
    activeProjects: visibleProjects.filter((p) => p.status !== "completado").length,
    upcomingEvents: visibleEvents.length,
    pendingApprovals: visibleApprovals.filter((a) => a.status === "pending").length,
    criticalIssues: visibleIssues.filter((i) => i.status === "open").length,
    openMaintenance: visibleMaintenance.filter((m) => m.status !== "resuelta").length,
  };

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
      actor: currentUser?.name || "Carlos Morales",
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
    const dept = data.department || "Household Operations";

    if (type === "task") {
      const newTask = {
        id: `tsk-${Date.now()}`,
        title: data.title,
        description: data.description || "Registrada en Gestión",
        dueDate: data.dueDate || "Hoy, 18:00",
        dateBucket: "today",
        isOverdue: false,
        priority: data.priority || "medium",
        status: "pending",
        project: data.project || "Operaciones Generales",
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
        dueDate: data.dueDate || "15 Dic, 2026",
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
        date: data.date || "Próximamente",
        dateBucket: "upcoming",
        time: data.time || "10:00 AM",
        location: data.location || "Sede Kalahari",
        participants: Array.isArray(data.participants)
          ? data.participants
          : [data.participants || "Equipo Kalahari"],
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
        nextReview: data.nextReview || "Hoy, 17:00",
        nextAction: data.nextAction || "Revisión técnica inmediata",
        status: "open",
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setIssues((p) => [newIssue, ...p]);
      appendActivity("issue", "Incidencia crítica registrada", newIssue.title, dept);
    } else if (type === "maintenance") {
      const newMaint = {
        id: `mnt-${Date.now()}`,
        problem: data.problem || data.title,
        location: data.location || "Instalaciones Kalahari",
        requester: data.requester || currentUser.name,
        date: "Hoy",
        dateBucket: "today",
        assignedTo: data.assignedTo || "Manuel Rivas",
        department: data.department || "Maintenance",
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
          : [data.manager || currentUser.name];
      const newDept = {
        id: `dep-${Date.now()}`,
        name: data.name,
        manager: data.manager || currentUser.name,
        members: membersArr.length ? membersArr : [data.manager || currentUser.name],
        membersCount: Math.max(1, membersArr.length),
        roles: ["admin", "finance", "agriculture", "family"],
      };
      setDepartments((p) => [...p, newDept]);
      appendActivity("department", "Departamento agregado", newDept.name, newDept.name);
    }
  };

  const handleTriggerFromCoach = (workflow, payload) => handleSaveModal(workflow, payload);

  // Renderizado de la vista activa
  const renderView = () => {
    const meta = NAV_META[activeNav] || NAV_META.dashboard;
    switch (activeNav) {
      case "coach":
        return (
          <CoachView
            user={currentUser}
            metrics={metrics}
            tasks={visibleTasks}
            projects={visibleProjects}
            events={visibleEvents}
            approvals={visibleApprovals}
            issues={visibleIssues}
            maintenance={visibleMaintenance}
            reminders={visibleReminders}
            memoryRecords={visibleMemoryRecords}
            initialPrompt={pendingCoachPrompt}
            onClearInitialPrompt={() => setPendingCoachPrompt("")}
            onTriggerFromCoach={handleTriggerFromCoach}
            onNavigateTo={handleSelectNav}
          />
        );
      case "management":
        return (
          <ManagementView
            user={currentUser}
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
      case "actioncenter":
        return (
          <ApprovalsView
            approvals={visibleApprovals}
            onApprove={handleApprove}
            onReject={handleReject}
            onNewRequest={() => handleOpenModal("fund")}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        );
      case "finance":
        return (
          <FinanceView
            user={currentUser}
            approvals={visibleApprovals}
            onApprove={handleApprove}
            onReject={handleReject}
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
            departments={visibleDepartments}
            tasks={visibleTasks}
            projects={visibleProjects}
            issues={visibleIssues}
            onAskCoach={handleAskCoach}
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
            onAskCoach={handleAskCoach}
            onNavigateTo={handleSelectNav}
          />
        );
      case "settings":
        return <SettingsView user={currentUser} />;
      // Secciones placeholder
      case "inbox":
      case "routines":
      case "locations":
      case "departments":
      case "documents":
      case "activity":
      case "search":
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
            user={currentUser}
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
        user={currentUser}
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
                Bienvenido, {currentUser?.name?.split(" ")[0] || "Julian"}
              </h1>
              <p className="text-[11.5px] text-[#6E655E] font-medium capitalize mt-0.5">
                {todayFormatted}
              </p>
            </div>
          </div>

          {/* Derecha: Buscador circular/expandible + Notificaciones + Perfil */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Barra de búsqueda integrada con botón circular */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) handleSelectNav("search");
              }}
              className="flex items-center"
            >
              {searchOpen ? (
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-[#4A433E] absolute left-3.5 pointer-events-none" />
                  <input
                    type="search"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onBlur={() => {
                      if (!searchQuery.trim()) setSearchOpen(false);
                    }}
                    placeholder="Buscar en Kalahari..."
                    className="w-44 sm:w-56 pl-9 pr-3.5 py-1.5 text-[12px] bg-[#FAF8F5] border border-[#D5CCC2] rounded-full text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:bg-white focus:border-[#A35232] transition-all"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#EAE5DF] flex items-center justify-center text-[#1C1917] hover:border-[#A35232] transition-colors"
                  title="Buscar"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </form>

            {/* Botón circular de Notificaciones */}
            <button
              type="button"
              onClick={() => handleSelectNav("actioncenter")}
              className="w-9 h-9 rounded-full bg-[#FAF8F5] border border-[#EAE5DF] flex items-center justify-center text-[#1C1917] hover:border-[#A35232] transition-colors relative"
              title="Notificaciones y pendientes"
            >
              <Bell className="w-4 h-4" />
              {metrics.pendingApprovals + metrics.criticalIssues > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#A35232] absolute top-2 right-2" />
              )}
            </button>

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
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 text-[#4A433E] hover:text-[#A35232] hover:bg-[#FAF8F5] rounded-full transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {renderView()}

        {/* Footer (solo visible cuando no estamos en Coach para evitar scroll) */}
        {activeNav !== "coach" && (
          <footer className="py-2.5 text-center text-[11px] text-[#78716C] mt-auto flex-shrink-0">
            Kalahari Family App • Privado por diseño
          </footer>
        )}
      </div>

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
