import React, { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckSquare,
  ShieldCheck,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "../../ui/table";

const WEEK_DAYS = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const ACTIVITY_FILTERS = [
  { id: "all", label: "Todas" },
  { id: "Evento", label: "Eventos" },
  { id: "Tarea", label: "Tareas" },
  { id: "Solicitud", label: "Solicitudes" },
];

/**
 * Vista principal del Dashboard con tabla Origin UI para Actividad Reciente.
 */
export default function HomeView({
  metrics = {},
  tasks = [],
  events = [],
  approvals = [],
  issues = [],
  onNavigateTo,
}) {
  const today = new Date();
  const [calendarDate, setCalendarDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [activityFilter, setActivityFilter] = useState("all");
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Cálculos de las 4 tarjetas principales
  const priorityTasksCount =
    tasks.filter((t) => t.status === "pending" && t.priority === "high")
      .length ||
    metrics.pendingTasks ||
    0;

  const totalPendientes =
    (metrics.pendingTasks || 0) +
    (metrics.pendingApprovals || 0) +
    (metrics.criticalIssues || 0);

  const statCards = [
    {
      label: "Resumen de pendientes",
      count: totalPendientes,
      badge: "Activos",
      icon: AlertCircle,
      nav: "management",
      iconBoxClass: "bg-amber-500 text-white shadow-amber-500/20",
    },
    {
      label: "Agenda de hoy",
      count: metrics.upcomingEvents || 0,
      badge: "Eventos",
      icon: Calendar,
      nav: "calendar",
      iconBoxClass: "bg-blue-500 text-white shadow-blue-500/20",
    },
    {
      label: "Tareas prioritarias",
      count: priorityTasksCount,
      badge: "Urgentes",
      icon: CheckSquare,
      nav: "management",
      iconBoxClass: "bg-rose-500 text-white shadow-rose-500/20",
    },
    {
      label: "Aprobaciones pendientes",
      count: metrics.pendingApprovals || 0,
      badge: "Revisión",
      icon: ShieldCheck,
      nav: "finance",
      iconBoxClass: "bg-emerald-500 text-white shadow-emerald-500/20",
    },
  ];

  // Construcción unificada de Actividad Reciente
  const allRecentActivities = [
    ...events.map((evt) => ({
      id: `act-evt-${evt.id}`,
      badge: "Evento",
      title: evt.title,
      meta: `${evt.date} • ${evt.time}`,
      subMeta: evt.location,
      statusLabel: evt.status === "confirmed" ? "Confirmado" : "Programado",
      statusDot:
        evt.status === "confirmed" ? "bg-emerald-500" : "bg-blue-500",
      badgeStyle:
        "bg-[#A35232] text-white border-[#8E4427]",
      detail: `${evt.date} a las ${evt.time} — Ubicación: ${evt.location}`,
      nav: "calendar",
    })),
    ...tasks
      .filter((t) => t.status === "pending")
      .map((tsk) => ({
        id: `act-tsk-${tsk.id}`,
        badge: "Tarea",
        title: tsk.title,
        meta: tsk.dueDate,
        subMeta: tsk.project || "General",
        statusLabel: tsk.priority === "high" ? "Prioritaria" : "En curso",
        statusDot: tsk.priority === "high" ? "bg-rose-500" : "bg-amber-500",
        badgeStyle:
          "bg-[#F5E8DF] text-[#8B4522] border-[#DFC7B6]",
        detail: `${tsk.description || "Tarea operativa"} • Límite: ${tsk.dueDate}`,
        nav: "management",
      })),
    ...approvals
      .filter((a) => a.status === "pending")
      .map((app) => ({
        id: `act-app-${app.id}`,
        badge: "Solicitud",
        title: app.title,
        meta: app.amount || app.date,
        subMeta: app.requester,
        statusLabel: "Por aprobar",
        statusDot: "bg-amber-500",
        badgeStyle:
          "bg-amber-50 text-amber-800 border-amber-200",
        detail: `Solicitante: ${app.requester} • Monto: ${app.amount || "Por definir"}`,
        nav: "finance",
      })),
    ...issues
      .filter((i) => i.status === "open")
      .slice(0, 1)
      .map((iss) => ({
        id: `act-iss-${iss.id}`,
        badge: "Alerta",
        title: iss.title,
        meta: iss.createdAt || "Hoy",
        subMeta: iss.responsible || "Operaciones",
        statusLabel: "Seguimiento",
        statusDot: "bg-rose-500",
        badgeStyle:
          "bg-rose-50 text-rose-800 border-rose-200",
        detail: `Responsable: ${iss.responsible || "Equipo"} • Próxima acción: ${iss.nextAction || "Revisión"}`,
        nav: "issues",
      })),
  ];

  // Orden intercalado cuando está en "all" para mostrar variedad inmediata (Evento, Tarea, Solicitud...)
  const interleavedActivities =
    activityFilter === "all"
      ? [
        allRecentActivities.find((a) => a.badge === "Evento"),
        allRecentActivities.find((a) => a.badge === "Tarea"),
        allRecentActivities.filter((a) => a.badge === "Evento")[1],
        allRecentActivities.find((a) => a.badge === "Solicitud"),
        allRecentActivities.filter((a) => a.badge === "Tarea")[1],
        ...allRecentActivities,
      ]
        .filter(Boolean)
        .filter(
          (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx
        )
        .slice(0, 5)
      : allRecentActivities
        .filter((a) => a.badge === activityFilter)
        .slice(0, 5);

  // Construcción de la cuadrícula del Mini Calendario
  const viewYear = calendarDate.getFullYear();
  const viewMonth = calendarDate.getMonth();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const calendarCells = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    calendarCells.push({ day: daysInPrevMonth - i, currentMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push({ day: d, currentMonth: true });
  }
  while (calendarCells.length < 35) {
    calendarCells.push({
      day: calendarCells.length - (firstDayOfWeek + daysInMonth) + 1,
      currentMonth: false,
    });
  }

  const isCurrentMonthView =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();
  const currentDayNum = today.getDate();

  const todayFormattedShort = today
    .toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-3.5 space-y-4">
      {/* FILA 1: 4 KPI Cards horizontales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTo && onNavigateTo(card.nav)}
              className="bg-white border border-[#EAE5DF]/90 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left shadow-[0_2px_10px_rgba(35,27,24,0.03)] hover:border-[#D5CCC2] hover:shadow-sm transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${card.iconBoxClass}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#78716C] truncate group-hover:text-[#231B18] transition-colors">
                    {card.label}
                  </p>
                  <p className="text-[21px] font-bold text-[#1C1917] leading-tight tracking-tight mt-0.5">
                    {card.count}
                  </p>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded-full bg-[#1C1917] text-white text-[9.5px] font-semibold flex-shrink-0 self-end">
                {card.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* FILA 2: Actividad Reciente (Origin UI Table) + Mini Calendario */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Card Izquierda: Actividad Reciente con Tabla Origin UI */}
        <section className="lg:col-span-8 xl:col-span-9 bg-white border border-[#EAE5DF]/90 rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(35,27,24,0.03)] flex flex-col justify-between">
          <div>
            {/* Barra superior de la Card: Título + Segmented Control estilo Origin UI */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center bg-[#A35232] text-white text-[12.5px] font-semibold px-3 py-1 rounded-lg shadow-2xs">
                  Actividad Reciente
                </span>
                <span className="text-[11.5px] text-[#78716C] hidden sm:inline">
                  Seguimiento unificado del hogar
                </span>
              </div>

              {/* Tabs compactos estilo Origin UI */}
              <div className="inline-flex items-center rounded-lg bg-[#F5F1EB] p-0.5 border border-[#E6DFD6]">
                {ACTIVITY_FILTERS.map((f) => {
                  const active = activityFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActivityFilter(f.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${active
                          ? "bg-white text-[#1C1917] font-semibold shadow-2xs"
                          : "text-[#6E655E] hover:text-[#1C1917]"
                        }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contenedor de Tabla Origin UI */}
            <div className="overflow-hidden rounded-xl border border-[#E5DFD7] bg-white shadow-2xs">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-[108px]">Tipo</TableHead>
                    <TableHead>Actividad</TableHead>
                    <TableHead className="hidden sm:table-cell w-[150px]">
                      Detalle
                    </TableHead>
                    <TableHead className="hidden md:table-cell w-[120px]">
                      Estado
                    </TableHead>
                    <TableHead className="w-[56px] text-right">Ver</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {interleavedActivities.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-[12px] text-[#78716C]"
                      >
                        No hay actividades recientes en esta categoría.
                      </TableCell>
                    </TableRow>
                  ) : (
                    interleavedActivities.map((item) => (
                      <TableRow key={item.id} className="group">
                        {/* Columna 1: Badge Origin UI */}
                        <TableCell className="py-2.5">
                          <span
                            className={`inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-[11px] font-semibold min-w-[68px] ${item.badgeStyle}`}
                          >
                            {item.badge}
                          </span>
                        </TableCell>

                        {/* Columna 2: Título y contexto */}
                        <TableCell className="py-2.5 max-w-[260px]">
                          <p className="font-medium text-[#1C1917] truncate leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[10.5px] text-[#78716C] truncate mt-0.5 sm:hidden">
                            {item.meta}
                          </p>
                        </TableCell>

                        {/* Columna 3: Fecha / Monto */}
                        <TableCell className="hidden sm:table-cell py-2.5">
                          <div className="flex items-center gap-1.5 text-[11.5px] text-[#4A433E] font-medium">
                            <Clock className="w-3 h-3 text-[#8C837A] flex-shrink-0" />
                            <span className="truncate">{item.meta}</span>
                          </div>
                        </TableCell>

                        {/* Columna 4: Status Pill con Dot estilo Origin UI */}
                        <TableCell className="hidden md:table-cell py-2.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD6] bg-[#FAF7F3] px-2 py-0.5 text-[10.5px] font-medium text-[#3B3430]">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${item.statusDot}`}
                            />
                            {item.statusLabel}
                          </span>
                        </TableCell>

                        {/* Columna 5: Botón de vista rápida */}
                        <TableCell className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedActivity(item)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E6DDD4] bg-[#FDF9F5] text-[#A35232] hover:bg-[#A35232] hover:text-white hover:border-[#A35232] transition-all shadow-2xs"
                            title="Ver detalle de la actividad"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>

                <TableFooter>
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={5}
                      className="py-2 px-3.5 text-[11px] text-[#6E655E]"
                    >
                      <div className="flex items-center justify-between">
                        <span>
                          Mostrando{" "}
                          <strong className="text-[#1C1917]">
                            {interleavedActivities.length}
                          </strong>{" "}
                          de{" "}
                          <strong className="text-[#1C1917]">
                            {allRecentActivities.length}
                          </strong>{" "}
                          actividades registradas
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onNavigateTo && onNavigateTo("management")
                          }
                          className="inline-flex items-center gap-1 font-semibold text-[#A35232] hover:underline"
                        >
                          Ver gestión completa
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </div>
        </section>

        {/* Card Derecha: Mini Calendario Origin UI */}
        <section className="lg:col-span-4 xl:col-span-3 bg-white border border-[#EAE5DF]/90 rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(35,27,24,0.03)] flex flex-col justify-between">
          <div>
            {/* Cabecera del Calendario */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="headline-font text-[15px] font-bold text-[#1C1917] leading-none">
                  Calendario
                </h3>
                <p className="text-[10.5px] font-medium text-[#78716C] mt-1">
                  {todayFormattedShort}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTo && onNavigateTo("calendar")}
                className="w-8 h-8 rounded-xl border border-[#E6DDD4] bg-[#FDF9F5] text-[#A35232] hover:bg-[#A35232] hover:text-white hover:border-[#A35232] flex items-center justify-center shadow-2xs transition-all"
                title="Abrir calendario completo"
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>

            {/* Selector de mes estilo Origin UI */}
            <div className="flex items-center justify-between bg-[#FAF7F3] border border-[#E6DFD6] rounded-xl px-1.5 py-1 mb-3">
              <button
                type="button"
                onClick={() =>
                  setCalendarDate(new Date(viewYear, viewMonth - 1, 1))
                }
                className="w-6 h-6 rounded-lg text-[#6E655E] hover:bg-white hover:text-[#1C1917] hover:shadow-2xs flex items-center justify-center transition-all"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11.5px] font-bold text-[#1C1917] tracking-tight">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCalendarDate(new Date(viewYear, viewMonth + 1, 1))
                }
                className="w-6 h-6 rounded-lg text-[#6E655E] hover:bg-white hover:text-[#1C1917] hover:shadow-2xs flex items-center justify-center transition-all"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Días de la semana */}
            <div className="grid grid-cols-7 text-center mb-1.5">
              {WEEK_DAYS.map((wd) => (
                <span
                  key={wd}
                  className="text-[9.5px] font-semibold text-[#78716C] uppercase"
                >
                  {wd.slice(0, 2)}
                </span>
              ))}
            </div>

            {/* Cuadrícula de días */}
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {calendarCells.slice(0, 35).map((cell, idx) => {
                const isToday =
                  cell.currentMonth &&
                  isCurrentMonthView &&
                  cell.day === currentDayNum;

                const hasEvent =
                  cell.currentMonth &&
                  isCurrentMonthView &&
                  (cell.day === currentDayNum + 1 ||
                    cell.day === currentDayNum + 2);

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-center py-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigateTo && onNavigateTo("calendar")}
                      className={`w-7 h-7 rounded-lg text-[11px] font-semibold flex items-center justify-center relative transition-all ${
                        !cell.currentMonth
                          ? "text-[#C8BFB5]"
                          : isToday
                          ? "bg-[#A35232] text-white font-bold shadow-xs"
                          : hasEvent
                          ? "bg-[#FAF3EC] text-[#8B4522] border border-[#E8D5C5] hover:bg-[#F5E8DF]"
                          : "text-[#231B18] hover:bg-[#FAF5EF]"
                      }`}
                    >
                      <span>{cell.day}</span>
                      {hasEvent && (
                        <span className="w-1 h-1 rounded-full bg-[#A35232] absolute bottom-0.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pie compacto del calendario: Próximo evento */}
          <div className="mt-3 pt-2.5 border-t border-[#EDE7DF] flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A35232] flex-shrink-0" />
              <span className="text-[#4A433E] font-medium truncate">
                {events[0]?.title || "Sin eventos hoy"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTo && onNavigateTo("calendar")}
              className="text-[#A35232] font-semibold hover:underline flex-shrink-0"
            >
              Agenda →
            </button>
          </div>
        </section>
      </div>
      {/* Modal rápido Origin UI al pulsar el botón de ojo */}
      {selectedActivity && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-2xs flex items-center justify-center p-4 modal-backdrop-animate"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="bg-white border border-[#EAE5DF] rounded-2xl p-5 max-w-sm w-full shadow-lg modal-content-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#EAE5DF]">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${selectedActivity.badgeStyle}`}
                >
                  {selectedActivity.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD6] bg-[#FAF7F3] px-2 py-0.5 text-[10.5px] font-medium text-[#3B3430]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${selectedActivity.statusDot}`}
                  />
                  {selectedActivity.statusLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="p-1 rounded-md text-[#78716C] hover:text-[#1C1917] hover:bg-[#F7F3EE]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h4 className="headline-font text-[17px] font-bold text-[#1C1917]">
              {selectedActivity.title}
            </h4>
            <p className="text-[12px] text-[#4A433E] mt-1.5 leading-relaxed">
              {selectedActivity.detail}
            </p>

            <div className="mt-4 pt-3 border-t border-[#EAE5DF] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-[#4A433E] hover:bg-[#F7F3EE]"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetNav = selectedActivity.nav;
                  setSelectedActivity(null);
                  if (onNavigateTo) onNavigateTo(targetNav);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#A35232] hover:bg-[#8B4522] text-white text-[11.5px] font-semibold transition-colors"
              >
                Ir a la sección
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
