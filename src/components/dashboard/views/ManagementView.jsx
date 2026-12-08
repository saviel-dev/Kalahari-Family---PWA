import React, { useState, useMemo } from "react";
import {
  Plus,
  Bot,
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Wrench,
  Calendar,
  ShieldCheck,
  Search,
  Users,
  Clock,
  MapPin,
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
  Check,
  X,
  ArrowRight,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import { EVENT_CATEGORIES } from "../../../data/dashboardData";
import ManagementActivityModal from "../management/ManagementActivityModal";
import DepartmentWorkspace from "../management/DepartmentWorkspace";
import StatusStatCard from "../ui/StatusStatCard";
import { useI18n } from "../../../i18n/I18nContext";

export default function ManagementView({
  user,
  tasks = [],
  projects = [],
  issues = [],
  maintenance = [],
  events = [],
  approvals = [],
  departments = [],
  activityLog = [],
  onCreateActivity,
  onToggleTask,
  onDeleteTask,
  onAdvanceProject,
  onResolveIssue,
  onUpdateIssueNote,
  onCycleMaintenanceStatus,
  onToggleAttendance,
  onUpdateEvent,
  onDeleteEvent,
  onApprove,
  onReject,
  onAskCoach,
}) {
  const { t } = useI18n();
  const userRole = user?.role || "family";
  const currentUserName = user?.name || "";
  const canManageApprovals = userRole !== "family";

  // Área activa del Centro de Trabajo (incluye Departamentos y Actividad para evitar sobrecarga)
  const [activeArea, setActiveArea] = useState("tasks");
  const [taskSubFilter, setTaskSubFilter] = useState("all");
  const [eventCategoryFilter, setEventCategoryFilter] = useState("all");
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(null);

  // Buscador y filtros desplegables (ocultos por defecto para mantener la vista despejada)
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [deptFilter, setDeptFilter] = useState("all");
  const [responsibleFilter, setResponsibleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // Modal de creación
  const [modalState, setModalState] = useState({
    isOpen: false,
    initialType: null,
    defaultDepartment: "",
  });

  // Nota rápida en incidencias críticas
  const [editingIssueId, setEditingIssueId] = useState(null);
  const [issueNoteText, setIssueNoteText] = useState("");
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventEditForm, setEventEditForm] = useState({ title: "", date: "", time: "", location: "" });

  const allResponsibles = useMemo(() => {
    const names = new Set();
    tasks.forEach((t) => t.assignedTo && names.add(t.assignedTo));
    projects.forEach((p) => p.leader && names.add(p.leader));
    issues.forEach((i) => i.responsible && names.add(i.responsible));
    maintenance.forEach((m) => m.assignedTo && names.add(m.assignedTo));
    events.forEach((e) => e.coordinator && names.add(e.coordinator));
    approvals.forEach((a) => a.requester && names.add(a.requester));
    return Array.from(names).sort();
  }, [tasks, projects, issues, maintenance, events, approvals]);

  const summaryStats = useMemo(
    () => ({
      activeProjects: projects.filter((p) => p.status !== "completado").length,
      pendingTasks: tasks.filter((t) => t.status === "pending").length,
      openIssues: issues.filter((i) => i.status === "open").length,
      openMaintenance: maintenance.filter((m) => m.status !== "resuelta").length,
      scheduledEvents: events.length,
      pendingApprovals: approvals.filter((a) => a.status === "pending").length,
    }),
    [projects, tasks, issues, maintenance, events, approvals]
  );

  const activeFiltersCount = [
    deptFilter !== "all",
    responsibleFilter !== "all",
    statusFilter !== "all",
    priorityFilter !== "all",
    dateFilter !== "all",
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchQuery("");
    setDeptFilter("all");
    setResponsibleFilter("all");
    setStatusFilter("all");
    setPriorityFilter("all");
    setDateFilter("all");
  };

  const matchesCommonFilters = (item, textFields, responsibleValue, statusType) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const joined = textFields.filter(Boolean).join(" ").toLowerCase();
      if (!joined.includes(q)) return false;
    }
    if (deptFilter !== "all" && item.department !== deptFilter) return false;
    if (responsibleFilter !== "all" && responsibleValue !== responsibleFilter) return false;
    if (priorityFilter !== "all") {
      const p = item.priority || item.urgency || "medium";
      if (p !== priorityFilter) return false;
    }
    if (dateFilter !== "all") {
      if (dateFilter === "overdue") {
        if (!(item.isOverdue || item.dateBucket === "overdue")) return false;
      } else if (item.dateBucket !== dateFilter) {
        return false;
      }
    }
    if (statusFilter !== "all") {
      if (statusFilter === "active" && statusType !== "active") return false;
      if (statusFilter === "done" && statusType !== "done") return false;
    }
    return true;
  };

  const filteredTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (
          !matchesCommonFilters(
            t,
            [t.title, t.description, t.project, t.department, t.assignedTo],
            t.assignedTo,
            t.status === "completed" ? "done" : "active"
          )
        ) {
          return false;
        }
        if (taskSubFilter === "mine") return t.assignedTo === currentUserName;
        if (taskSubFilter === "others") return t.assignedTo !== currentUserName;
        if (taskSubFilter === "pending") return t.status === "pending";
        if (taskSubFilter === "overdue") return t.status === "pending" && t.isOverdue;
        if (taskSubFilter === "completed") return t.status === "completed";
        return true;
      }),
    [tasks, searchQuery, deptFilter, responsibleFilter, statusFilter, priorityFilter, dateFilter, taskSubFilter, currentUserName]
  );

  const filteredProjects = useMemo(
    () =>
      projects.filter((p) =>
        matchesCommonFilters(
          p,
          [p.name, p.description, p.leader, p.department, ...(p.collaborators || [])],
          p.leader,
          p.status === "completado" ? "done" : "active"
        )
      ),
    [projects, searchQuery, deptFilter, responsibleFilter, statusFilter, priorityFilter, dateFilter]
  );

  const filteredIssues = useMemo(
    () =>
      issues.filter((i) =>
        matchesCommonFilters(
          i,
          [i.title, i.description, i.responsible, i.department, i.nextAction],
          i.responsible,
          i.status === "resolved" ? "done" : "active"
        )
      ),
    [issues, searchQuery, deptFilter, responsibleFilter, statusFilter, priorityFilter, dateFilter]
  );

  const filteredMaintenance = useMemo(
    () =>
      maintenance.filter((m) =>
        matchesCommonFilters(
          m,
          [m.problem, m.location, m.requester, m.assignedTo, m.department],
          m.assignedTo,
          m.status === "resuelta" ? "done" : "active"
        )
      ),
    [maintenance, searchQuery, deptFilter, responsibleFilter, statusFilter, priorityFilter, dateFilter]
  );

  const filteredEvents = useMemo(
    () =>
      events.filter((e) => {
        if (eventCategoryFilter !== "all" && e.category !== eventCategoryFilter) return false;
        return matchesCommonFilters(
          e,
          [e.title, e.category, e.location, e.coordinator, e.department],
          e.coordinator,
          e.status === "confirmed" ? "done" : "active"
        );
      }),
    [events, eventCategoryFilter, searchQuery, deptFilter, responsibleFilter, statusFilter, priorityFilter, dateFilter]
  );

  const filteredApprovals = useMemo(
    () =>
      approvals.filter((a) =>
        matchesCommonFilters(
          a,
          [a.title, a.type, a.requester, a.department, a.amount],
          a.requester,
          a.status === "pending" ? "active" : "done"
        )
      ),
    [approvals, searchQuery, deptFilter, responsibleFilter, statusFilter, priorityFilter, dateFilter]
  );

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) || d.manager.toLowerCase().includes(q)
    );
  }, [departments, searchQuery]);

  const openNewModal = (initialType = null, defaultDepartment = "") => {
    setModalState({ isOpen: true, initialType, defaultDepartment });
  };

  // Espacio de trabajo individual de un departamento
  const selectedDepartment = departments.find((d) => d.id === selectedDepartmentId);
  if (selectedDepartment) {
    return (
      <main className="flex-1 w-full px-4 sm:px-6 py-3.5">
        <DepartmentWorkspace
          department={selectedDepartment}
          tasks={tasks}
          projects={projects}
          issues={issues}
          maintenance={maintenance}
          events={events}
          onBack={() => setSelectedDepartmentId(null)}
          onNewInDepartment={(type, deptName) => openNewModal(type, deptName)}
          onToggleTask={onToggleTask}
          onAdvanceProject={onAdvanceProject}
          onResolveIssue={onResolveIssue}
          onCycleMaintenanceStatus={onCycleMaintenanceStatus}
        />

        <ManagementActivityModal
          isOpen={modalState.isOpen}
          initialType={modalState.initialType}
          defaultDepartment={modalState.defaultDepartment}
          departments={departments}
          currentUserName={currentUserName}
          onClose={() =>
            setModalState({ isOpen: false, initialType: null, defaultDepartment: "" })
          }
          onSave={onCreateActivity}
        />
      </main>
    );
  }

  // Cards de estado horizontales para navegar entre áreas operativas
  const kpiCards = [
    {
      id: "tasks",
      title: "Tareas pendientes",
      value: summaryStats.pendingTasks,
      badge: "Activas",
      icon: CheckSquare,
      iconBoxClass: "bg-amber-500 text-white shadow-amber-500/20",
      area: "tasks",
    },
    {
      id: "projects",
      title: "Proyectos activos",
      value: summaryStats.activeProjects,
      badge: "En curso",
      icon: FolderKanban,
      iconBoxClass: "bg-indigo-500 text-white shadow-indigo-500/20",
      area: "projects",
    },
    {
      id: "issues",
      title: "Incidencias críticas",
      value: summaryStats.openIssues,
      badge: "Urgentes",
      icon: AlertOctagon,
      iconBoxClass: "bg-rose-500 text-white shadow-rose-500/20",
      area: "issues",
    },
    {
      id: "maintenance",
      title: "Mantenimiento",
      value: summaryStats.openMaintenance,
      badge: "Soporte",
      icon: Wrench,
      iconBoxClass: "bg-[#A35232] text-white shadow-[#A35232]/20",
      area: "maintenance",
    },
    {
      id: "events",
      title: "Actividades",
      value: summaryStats.scheduledEvents,
      badge: "Eventos",
      icon: Calendar,
      iconBoxClass: "bg-blue-500 text-white shadow-blue-500/20",
      area: "events",
    },
    ...(canManageApprovals
      ? [
          {
            id: "approvals",
            title: "Aprobaciones",
            value: summaryStats.pendingApprovals,
            badge: "Revisión",
            icon: ShieldCheck,
            iconBoxClass: "bg-emerald-500 text-white shadow-emerald-500/20",
            area: "approvals",
          },
        ]
      : []),
  ];

  const workTabs = [
    { id: "tasks", label: "Tareas", count: filteredTasks.length, icon: CheckSquare },
    { id: "projects", label: "Proyectos", count: filteredProjects.length, icon: FolderKanban },
    { id: "issues", label: "Incidencias", count: filteredIssues.length, icon: AlertOctagon, alert: summaryStats.openIssues > 0 },
    { id: "maintenance", label: "Mantenimiento", count: filteredMaintenance.length, icon: Wrench },
    { id: "events", label: "Eventos", count: filteredEvents.length, icon: Calendar },
  ];

  const renderPriorityBadge = (priority) => {
    if (priority === "high") {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#B91C1C] text-white">
          Alta
        </span>
      );
    }
    if (priority === "medium") {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#B45309] text-white">
          Media
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#6E655E] text-white">
        Baja
      </span>
    );
  };

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-3.5 space-y-4 text-[#231B18]">
      {/* 1. CABECERA LIMPIA */}
      <section className="bg-white border border-[#E5DFD7] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="headline-font text-xl sm:text-2xl font-bold text-[#231B18] leading-tight">
            {t("management.title")}
          </h1>
          <p className="text-xs text-[#6E655E] mt-0.5">
            {t("management.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => openNewModal(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#A35232] hover:bg-[#8B4522] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Nueva actividad
          </button>

          <button
            type="button"
            onClick={() => onAskCoach && onAskCoach("")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#231B18] hover:bg-[#3D2B1F] text-white text-xs font-semibold transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            Preguntar a Coach
          </button>
        </div>
      </section>

      {/* 2. RESUMEN OPERATIVO COMPACTO */}
      <section className="grid grid-cols-1 gap-2.5 overflow-visible px-2 py-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 xl:gap-4">
        {kpiCards.map((card) => (
          <StatusStatCard
            key={card.id}
            label={card.title}
            count={card.value}
            badge={card.badge}
            icon={card.icon}
            iconBoxClass={card.iconBoxClass}
            active={activeArea === card.area}
            compact
            onClick={() => setActiveArea(card.area)}
          />
        ))}
      </section>

      {/* 3. CENTRO DE TRABAJO UNIFICADO (con buscador + filtros opcionales + pestañas) */}
      <section className="bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
        {/* Barra de pestañas limpia */}
        <div className="px-3 pt-2.5 border-b border-[#E5DFD7] bg-[#FAF7F3] flex items-center gap-1 overflow-x-auto overflow-y-hidden">
          {workTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeArea === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveArea(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-md border-t border-x transition-colors flex-shrink-0 ${
                  isActive
                    ? "bg-white border-[#E5DFD7] text-[#231B18] -mb-px"
                    : "bg-transparent border-transparent text-[#6E655E] hover:text-[#231B18]"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    tab.alert
                      ? "text-[#B91C1C]"
                      : isActive
                      ? "text-[#A35232]"
                      : "text-[#8C837A]"
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                    tab.alert
                      ? "bg-[#B91C1C] text-white"
                      : isActive
                      ? "bg-[#A35232] text-white"
                      : "bg-[#EDE7DF] text-[#4A433E]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Buscador compacto + botón Filtros desplegable */}
        {activeArea !== "activity" && (
          <div className="px-4 py-3 border-b border-[#EDE7DF] space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#8C837A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre, responsable o departamento..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#DDD5CB] rounded-md text-[#231B18] placeholder:text-[#8C837A] focus:outline-none focus:bg-white focus:border-[#A35232]"
                />
              </div>

              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => onAskCoach && onAskCoach(searchQuery.trim())}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#231B18] hover:bg-[#A35232] text-white text-xs font-semibold transition-colors"
                >
                  <Bot className="w-3.5 h-3.5" />
                  Consultar Coach
                </button>
              )}

              {activeArea !== "departments" && (
                <button
                  type="button"
                  onClick={() => setShowFilters((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors ${
                    showFilters || activeFiltersCount > 0
                      ? "bg-[#231B18] text-white border-[#231B18]"
                      : "bg-[#FAF7F3] text-[#231B18] border-[#DDD5CB] hover:bg-[#EFE9E1]"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filtros
                  {activeFiltersCount > 0 && (
                    <span className="px-1.5 rounded bg-[#A35232] text-white text-[10px]">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
              )}

              {(activeFiltersCount > 0 || searchQuery.trim() !== "") && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#6E655E] hover:text-[#231B18] hover:bg-[#FAF7F3]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpiar
                </button>
              )}

              {activeArea === "departments" && (
                <button
                  type="button"
                  onClick={() => openNewModal("department")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nuevo departamento
                </button>
              )}
            </div>

            {/* Selectores desplegables */}
            {showFilters && activeArea !== "departments" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#DDD5CB] rounded-md px-2.5 py-1.5 text-xs text-[#231B18] focus:outline-none focus:border-[#A35232]"
                >
                  <option value="all">Departamento: Todos</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <select
                  value={responsibleFilter}
                  onChange={(e) => setResponsibleFilter(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#DDD5CB] rounded-md px-2.5 py-1.5 text-xs text-[#231B18] focus:outline-none focus:border-[#A35232]"
                >
                  <option value="all">Responsable: Todos</option>
                  {allResponsibles.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#DDD5CB] rounded-md px-2.5 py-1.5 text-xs text-[#231B18] focus:outline-none focus:border-[#A35232]"
                >
                  <option value="all">Estado: Todos</option>
                  <option value="active">Pendientes / Activos</option>
                  <option value="done">Completados / Resueltos</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#DDD5CB] rounded-md px-2.5 py-1.5 text-xs text-[#231B18] focus:outline-none focus:border-[#A35232]"
                >
                  <option value="all">Prioridad: Todas</option>
                  <option value="high">Alta</option>
                  <option value="medium">Media</option>
                  <option value="low">Baja</option>
                </select>

                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#DDD5CB] rounded-md px-2.5 py-1.5 text-xs text-[#231B18] focus:outline-none focus:border-[#A35232]"
                >
                  <option value="all">Fecha: Todas</option>
                  <option value="today">Hoy</option>
                  <option value="upcoming">Próximas</option>
                  <option value="overdue">Vencidas</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* CONTENIDO DEL ÁREA ACTIVA */}
        <div className="p-4">
          {/* TAREAS */}
          {activeArea === "tasks" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all", label: "Todas" },
                  { id: "mine", label: "Mis tareas" },
                  { id: "others", label: "De otros" },
                  { id: "pending", label: "Pendientes" },
                  { id: "overdue", label: "Vencidas" },
                  { id: "completed", label: "Completadas" },
                ].map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setTaskSubFilter(sf.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                      taskSubFilter === sf.id
                        ? sf.id === "overdue"
                          ? "bg-[#B91C1C] text-white"
                          : "bg-[#231B18] text-white"
                        : "bg-[#FAF7F3] text-[#4A433E] border border-[#E5DFD7] hover:bg-[#EFE9E1]"
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>

              {filteredTasks.length === 0 ? (
                <p className="text-xs text-[#6E655E] py-8 text-center">
                  No hay tareas en esta vista.
                </p>
              ) : (
                <div className="divide-y divide-[#EDE7DF] border border-[#E5DFD7] rounded-lg">
                  {filteredTasks.map((task) => {
                    const done = task.status === "completed";
                    return (
                      <div
                        key={task.id}
                        className={`p-3 flex items-start gap-3 ${
                          task.isOverdue && !done ? "border-l-4 border-l-[#B91C1C]" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          className="mt-0.5 flex-shrink-0"
                          aria-label={done ? "Reabrir tarea" : "Completar tarea"}
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-[#2F6F4E]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#A8A29E] hover:text-[#A35232]" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className={`text-xs font-semibold ${
                                done ? "line-through text-[#8C837A]" : "text-[#231B18]"
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="flex items-center gap-1.5">
                              {task.isOverdue && !done && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#B91C1C] text-white">
                                  Vencida
                                </span>
                              )}
                              {renderPriorityBadge(task.priority)}
                            </div>
                          </div>
                          {task.description && (
                            <p className="text-[11.5px] text-[#6E655E] mt-0.5">
                              {task.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6E655E] mt-1">
                            <span className="font-semibold text-[#A35232]">
                              {task.department || "General"}
                            </span>
                            <span>{task.assignedTo}</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.dueDate}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1 text-[#A8A29E] hover:text-[#B91C1C] rounded"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PROYECTOS */}
          {activeArea === "projects" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProjects.length === 0 ? (
                <p className="text-xs text-[#6E655E] py-8 text-center col-span-full">
                  No hay proyectos con los filtros actuales.
                </p>
              ) : (
                filteredProjects.map((prj) => (
                  <div
                    key={prj.id}
                    className="border border-[#E5DFD7] border-t-4 border-t-[#A35232] rounded-lg p-3.5 flex flex-col justify-between gap-3 bg-white"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-bold text-[#231B18] leading-snug">
                          {prj.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white flex-shrink-0 ${
                            prj.status === "completado"
                              ? "bg-[#2F6F4E]"
                              : prj.status === "en_riesgo"
                              ? "bg-[#B91C1C]"
                              : "bg-[#231B18]"
                          }`}
                        >
                          {prj.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1 text-[11px] text-[#4A433E]">
                        <p>
                          <span className="text-[#6E655E]">Departamento:</span>{" "}
                          <strong>{prj.department}</strong>
                        </p>
                        <p>
                          <span className="text-[#6E655E]">Líder:</span>{" "}
                          <strong className="text-[#A35232]">{prj.leader}</strong>
                        </p>
                        <p>
                          <span className="text-[#6E655E]">Colaboradores:</span>{" "}
                          {prj.collaborators?.length
                            ? prj.collaborators.join(", ")
                            : "Ninguno"}
                        </p>
                        <p>
                          <span className="text-[#6E655E]">Límite:</span>{" "}
                          <strong>{prj.dueDate}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#EDE7DF] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#6E655E]">Progreso</span>
                        <span className="font-bold text-[#231B18]">{prj.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#F3ECE3] rounded-sm overflow-hidden">
                        <div
                          className={`h-full ${
                            prj.progress >= 100 ? "bg-[#2F6F4E]" : "bg-[#A35232]"
                          }`}
                          style={{ width: `${prj.progress}%` }}
                        />
                      </div>
                      {prj.progress < 100 && (
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => onAdvanceProject(prj.id)}
                            className="px-2.5 py-1 rounded bg-[#231B18] hover:bg-[#A35232] text-white text-[10.5px] font-semibold transition-colors"
                          >
                            +10% avance
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* INCIDENCIAS CRÍTICAS */}
          {activeArea === "issues" && (
            <div className="space-y-2.5">
              {filteredIssues.length === 0 ? (
                <p className="text-xs text-[#6E655E] py-8 text-center">
                  No hay incidencias críticas registradas.
                </p>
              ) : (
                filteredIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`border border-[#E5DFD7] border-l-4 ${
                      issue.status === "open" ? "border-l-[#B91C1C]" : "border-l-[#2F6F4E]"
                    } rounded-lg p-3.5 space-y-2`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white ${
                              issue.status === "open" ? "bg-[#B91C1C]" : "bg-[#2F6F4E]"
                            }`}
                          >
                            {issue.status === "open" ? "Crítica" : "Resuelta"}
                          </span>
                          <span className="text-[11px] font-semibold text-[#A35232]">
                            {issue.department || "Operaciones"}
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-[#231B18]">{issue.title}</h3>
                        {issue.description && (
                          <p className="text-[11.5px] text-[#4A433E] mt-0.5">
                            {issue.description}
                          </p>
                        )}
                      </div>

                      {issue.status === "open" && (
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingIssueId(issue.id);
                              setIssueNoteText("");
                            }}
                            className="px-2.5 py-1 rounded bg-[#FAF7F3] hover:bg-[#EFE9E1] border border-[#DDD5CB] text-[#231B18] text-[11px] font-semibold"
                          >
                            Actualizar
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveIssue(issue.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#2F6F4E] hover:bg-emerald-800 text-white text-[11px] font-semibold"
                          >
                            <Check className="w-3 h-3" />
                            Resolver
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-[#EDE7DF] text-[11px] text-[#4A433E]">
                      <div>
                        <span className="text-[#6E655E] block">Responsable</span>
                        <strong>{issue.responsible}</strong>
                      </div>
                      <div>
                        <span className="text-[#6E655E] block">Creación</span>
                        <strong>{issue.createdDate || issue.createdAt || "Hoy"}</strong>
                      </div>
                      <div>
                        <span className="text-[#6E655E] block">Actualización</span>
                        <strong>{issue.lastUpdate || "Reciente"}</strong>
                      </div>
                      <div>
                        <span className="text-[#6E655E] block">Próxima revisión</span>
                        <strong className="text-[#B91C1C]">
                          {issue.nextReview || "Hoy"}
                        </strong>
                      </div>
                    </div>

                    {editingIssueId === issue.id && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (issueNoteText.trim()) {
                            onUpdateIssueNote(issue.id, issueNoteText.trim());
                          }
                          setEditingIssueId(null);
                          setIssueNoteText("");
                        }}
                        className="pt-2 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={issueNoteText}
                          onChange={(e) => setIssueNoteText(e.target.value)}
                          placeholder="Nota de seguimiento..."
                          className="flex-1 px-2.5 py-1.5 text-xs border border-[#DDD5CB] rounded-md focus:outline-none focus:border-[#A35232]"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-md bg-[#A35232] text-white text-xs font-semibold"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingIssueId(null)}
                          className="p-1.5 text-[#6E655E]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* MANTENIMIENTO */}
          {activeArea === "maintenance" && (
            <div className="space-y-2.5">
              {filteredMaintenance.length === 0 ? (
                <p className="text-xs text-[#6E655E] py-8 text-center">
                  No hay solicitudes de mantenimiento.
                </p>
              ) : (
                filteredMaintenance.map((req) => (
                  <div
                    key={req.id}
                    className="border border-[#E5DFD7] border-l-4 border-l-[#B45309] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {renderPriorityBadge(req.priority)}
                        <span className="text-[11px] font-semibold text-[#A35232]">
                          {req.department}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#231B18]">{req.problem}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#6E655E]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#A35232]" />
                          {req.location}
                        </span>
                        <span>Solicitante: {req.requester}</span>
                        <span>Asignado: <strong>{req.assignedTo}</strong></span>
                        <span>{req.date}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onCycleMaintenanceStatus(req.id)}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-semibold text-white flex-shrink-0 ${
                        req.status === "resuelta"
                          ? "bg-[#2F6F4E]"
                          : req.status === "en_proceso"
                          ? "bg-[#B45309]"
                          : "bg-[#A35232]"
                      }`}
                    >
                      {req.status === "abierta"
                        ? "Abierta → En proceso"
                        : req.status === "en_proceso"
                        ? "En proceso → Resolver"
                        : "Resuelta"}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* EVENTOS */}
          {activeArea === "events" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEventCategoryFilter("all")}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                    eventCategoryFilter === "all"
                      ? "bg-[#231B18] text-white"
                      : "bg-[#FAF7F3] text-[#4A433E] border border-[#E5DFD7]"
                  }`}
                >
                  Todas
                </button>
                {EVENT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEventCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                      eventCategoryFilter === cat
                        ? "bg-[#A35232] text-white"
                        : "bg-[#FAF7F3] text-[#4A433E] border border-[#E5DFD7] hover:bg-[#EFE9E1]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {filteredEvents.length === 0 ? (
                <p className="text-xs text-[#6E655E] py-8 text-center">
                  No hay eventos en esta categoría.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {filteredEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="border border-[#E5DFD7] rounded-lg p-3.5 space-y-2.5"
                    >
                      {editingEventId === evt.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (eventEditForm.title.trim()) {
                              onUpdateEvent?.(evt.id, {
                                title: eventEditForm.title.trim(),
                                date: eventEditForm.date,
                                time: eventEditForm.time,
                                location: eventEditForm.location.trim(),
                              });
                            }
                            setEditingEventId(null);
                          }}
                          className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
                        >
                          <input
                            type="text"
                            value={eventEditForm.title}
                            onChange={(e) => setEventEditForm((p) => ({ ...p, title: e.target.value }))}
                            placeholder="Título del evento"
                            className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-[#A35232] rounded-md focus:outline-none"
                          />
                          <input
                            type="date"
                            value={eventEditForm.date}
                            onChange={(e) => setEventEditForm((p) => ({ ...p, date: e.target.value }))}
                            className="px-2.5 py-1.5 text-xs border border-[#DDD5CB] rounded-md"
                          />
                          <input
                            type="text"
                            value={eventEditForm.location}
                            onChange={(e) => setEventEditForm((p) => ({ ...p, location: e.target.value }))}
                            placeholder="Ubicación"
                            className="px-2.5 py-1.5 text-xs border border-[#DDD5CB] rounded-md"
                          />
                          <div className="sm:col-span-4 flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingEventId(null)}
                              className="px-2.5 py-1 rounded text-xs text-[#6E655E] border border-[#DDD5CB]"
                            >
                              {t("common.cancel")}
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 rounded bg-[#2F6F4E] text-white text-xs font-semibold"
                            >
                              {t("common.save")}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#231B18] text-white">
                                {evt.category || "Evento"}
                              </span>
                              <span className="text-[11px] font-semibold text-[#A35232]">
                                {evt.date} • {evt.time}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-[#231B18]">{evt.title}</p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#6E655E]">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {evt.location}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {Array.isArray(evt.participants)
                                  ? evt.participants.join(", ")
                                  : evt.participants}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => onToggleAttendance(evt.id)}
                              className={`px-3 py-1.5 rounded-md text-[11px] font-semibold text-white ${
                                evt.status === "confirmed" ? "bg-[#2F6F4E]" : "bg-[#A35232]"
                              }`}
                            >
                              {evt.status === "confirmed" ? "Confirmado" : "Confirmar"}
                            </button>
                            {onUpdateEvent && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEventId(evt.id);
                                  setEventEditForm({
                                    title: evt.title || "",
                                    date: evt.date || "",
                                    time: evt.time || "",
                                    location: evt.location || "",
                                  });
                                }}
                                aria-label={`${t("common.edit")} ${evt.title}`}
                                className="p-1.5 rounded-md border border-[#DDD5CB] text-[#6E655E] hover:text-[#A35232]"
                                title={t("common.edit")}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {onDeleteEvent && (
                              <button
                                type="button"
                                onClick={() => onDeleteEvent(evt.id)}
                                aria-label={`${t("common.delete")} ${evt.title}`}
                                className="p-1.5 rounded-md border border-[#DDD5CB] text-[#6E655E] hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-colors"
                                title={t("common.delete")}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* APROBACIONES */}
          {activeArea === "approvals" && canManageApprovals && (
            <div className="space-y-2.5">
              {filteredApprovals.length === 0 ? (
                <p className="text-xs text-[#6E655E] py-8 text-center">
                  No hay solicitudes de aprobación pendientes.
                </p>
              ) : (
                filteredApprovals.map((appr) => (
                  <div
                    key={appr.id}
                    className="border border-[#E5DFD7] border-l-4 border-l-[#A35232] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#231B18] text-white">
                          {appr.type}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white ${
                            appr.status === "approved"
                              ? "bg-[#2F6F4E]"
                              : appr.status === "rejected"
                              ? "bg-[#B91C1C]"
                              : "bg-[#B45309]"
                          }`}
                        >
                          {appr.status === "approved"
                            ? "Aprobada"
                            : appr.status === "rejected"
                            ? "Rechazada"
                            : "Pendiente"}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#231B18]">{appr.title}</p>
                      <p className="text-[11px] text-[#6E655E]">
                        {appr.requester} • {appr.date}
                        {appr.amount && (
                          <strong className="text-[#231B18] ml-2">{appr.amount}</strong>
                        )}
                      </p>
                    </div>

                    {appr.status === "pending" && (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => onApprove(appr.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#2F6F4E] hover:bg-emerald-800 text-white text-[11px] font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Aprobar
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject(appr.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#B91C1C] hover:bg-red-800 text-white text-[11px] font-semibold"
                        >
                          <X className="w-3.5 h-3.5" />
                          Rechazar
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* DEPARTAMENTOS Y EQUIPOS (12 departamentos configurables) */}
          {activeArea === "departments" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredDepartments.map((dept) => {
                const deptProjects = projects.filter(
                  (p) => p.department === dept.name && p.status !== "completado"
                ).length;
                const deptTasks = tasks.filter(
                  (t) => t.department === dept.name && t.status === "pending"
                ).length;
                const deptIssues = issues.filter(
                  (i) => i.department === dept.name && i.status === "open"
                ).length;

                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setSelectedDepartmentId(dept.id)}
                    className={`bg-white border border-[#E5DFD7] border-l-4 ${
                      deptIssues > 0 ? "border-l-[#B91C1C]" : "border-l-[#A35232]"
                    } hover:border-[#A35232] rounded-lg p-3.5 text-left transition-colors flex flex-col justify-between gap-3 group`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-bold text-[#231B18] group-hover:text-[#A35232] leading-snug">
                          {dept.name}
                        </h3>
                        <ArrowRight className="w-3.5 h-3.5 text-[#A8A29E] group-hover:text-[#A35232] flex-shrink-0" />
                      </div>
                      <p className="text-[11px] text-[#6E655E] mt-1">
                        {dept.manager} • {dept.membersCount} integrantes
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EDE7DF] grid grid-cols-3 gap-1 text-center text-[10.5px]">
                      <div className="bg-[#FAF7F3] rounded py-1">
                        <strong className="block text-[#2F6F4E]">{deptProjects}</strong>
                        <span className="text-[#6E655E]">Proy.</span>
                      </div>
                      <div className="bg-[#FAF7F3] rounded py-1">
                        <strong className="block text-[#231B18]">{deptTasks}</strong>
                        <span className="text-[#6E655E]">Tareas</span>
                      </div>
                      <div className="bg-[#FAF7F3] rounded py-1">
                        <strong
                          className={`block ${
                            deptIssues > 0 ? "text-[#B91C1C]" : "text-[#8C837A]"
                          }`}
                        >
                          {deptIssues}
                        </strong>
                        <span className="text-[#6E655E]">Críticas</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* ACTIVIDAD RECIENTE CRONOLÓGICA */}
          {activeArea === "activity" && (
            <div className="divide-y divide-[#EDE7DF] border border-[#E5DFD7] rounded-lg">
              {activityLog.map((entry) => (
                <div
                  key={entry.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                >
                  <div>
                    <p className="text-xs font-bold text-[#231B18]">{entry.action}</p>
                    <p className="text-[11.5px] text-[#4A433E]">{entry.detail}</p>
                  </div>
                  <div className="text-[11px] text-[#6E655E] sm:text-right flex-shrink-0">
                    <span className="font-semibold text-[#A35232]">{entry.actor}</span>
                    <span className="block text-[10.5px]">{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal unificado de creación */}
      <ManagementActivityModal
        isOpen={modalState.isOpen}
        initialType={modalState.initialType}
        defaultDepartment={modalState.defaultDepartment}
        departments={departments}
        currentUserName={currentUserName}
        onClose={() =>
          setModalState({ isOpen: false, initialType: null, defaultDepartment: "" })
        }
        onSave={onCreateActivity}
      />
    </main>
  );
}
