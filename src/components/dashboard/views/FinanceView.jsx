import React, { useCallback, useMemo, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Bot,
  Building2,
  Calendar,
  Check,
  CircleAlert,
  CircleDollarSign,
  Clock,
  FileText,
  HandCoins,
  Search,
  ShieldCheck,
  User,
  Wallet,
  X,
} from "lucide-react";
import SummaryMetricCard from "../ui/SummaryMetricCard";

const MAIN_TABS = [
  { id: "overview", label: "Resumen" },
  { id: "finance", label: "Finanzas" },
  { id: "businesses", label: "Negocios" },
  { id: "reports", label: "Informes" },
];

const FINANCE_TABS = [
  { id: "requests", label: "Solicitudes de fondos" },
  { id: "approvals", label: "Aprobaciones" },
  { id: "transactions", label: "Ingresos y gastos" },
  { id: "balances", label: "Saldos personales" },
  { id: "reconciliation", label: "Conciliaciones" },
];

const STATUS_LABELS = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
};

const statusClass = {
  pending: "border-[#F2D5A5] bg-[#FFF7E8] text-[#9A5B00]",
  approved: "border-[#B8DCC3] bg-[#EAF5ED] text-[#27804A]",
  rejected: "border-[#F0C4C1] bg-[#FFF0EF] text-[#C83C32]",
};

const inputClass =
  "w-full rounded-lg border border-[#E8E0D8] bg-white px-3 py-2.5 text-sm text-[#302923] outline-none focus:border-[#A95032] focus:ring-2 focus:ring-[#A95032]/10";

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusClass[status] || statusClass.pending}`}>
      {STATUS_LABELS[status] || "En revisión"}
    </span>
  );
}

function EmptyState({ icon: Icon = CircleDollarSign, title, description, action, onAction }) {
  return (
    <div className="rounded-xl border border-dashed border-[#D8CFC5] bg-[#FFFCF9] px-5 py-10 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5E8DF] text-[#A95032]">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[#514740]">{title}</h3>
      <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-[#81756D]">{description}</p>
      {action && onAction && (
        <button type="button" onClick={onAction} className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD7] px-3.5 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">
          {action}<ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

function RequestCard({ request, canReview, onApprove, onReject, compact = false }) {
  const hasDetails = request.reason || request.beneficiary || request.department;

  return (
    <article className="rounded-xl border border-[#E8E0D8] bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#9A8E84]">{request.type || "Solicitud financiera"}</span>
            <StatusBadge status={request.status} />
            {request.urgency === "high" && (
              <span className="rounded-full bg-[#FFF0EF] px-2 py-1 text-[10px] font-semibold text-[#C83C32]">Prioritaria</span>
            )}
          </div>
          <h3 className="mt-2 text-sm font-semibold text-[#302923]">{request.title}</h3>
          {request.reason && <p className="mt-1 text-xs leading-5 text-[#6E655E]">{request.reason}</p>}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#81756D]">
            <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" />Solicitante: {request.requester || "Sin indicar"}</span>
            {request.beneficiary && <span className="inline-flex items-center gap-1.5"><HandCoins className="h-3.5 w-3.5" />Beneficiario: {request.beneficiary}</span>}
            {request.department && <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{request.department}</span>}
            {request.date && <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{request.date}</span>}
          </div>
          {!compact && Array.isArray(request.history) && request.history.length > 0 && (
            <div className="mt-3 border-t border-[#F0EBE5] pt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[#9A8E84]">Actividad registrada</p>
              <ol className="space-y-1.5">
                {request.history.map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="flex items-start gap-2 text-[11px] text-[#6E655E]">
                    <span className="mt-0.5 h-2 w-2 flex-shrink-0 rounded-full bg-[#A95032]" />
                    <span>{entry.action} <span className="text-[#9A8E84]">· {entry.actor} · {entry.at}</span></span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {!compact && !request.history?.length && hasDetails && (
            <p className="mt-3 border-t border-[#F0EBE5] pt-3 text-[11px] text-[#9A8E84]">
              El historial de aprobación todavía no está disponible para esta solicitud.
            </p>
          )}
        </div>
        <div className="flex flex-shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="text-base font-semibold text-[#302923]">{request.amount || "Importe pendiente"}</p>
          {canReview && request.status === "pending" && (
            <div className="flex gap-2">
              <button type="button" onClick={() => onApprove(request.id)} className="inline-flex items-center gap-1 rounded-lg bg-[#EAF5ED] px-2.5 py-2 text-[11px] font-semibold text-[#27804A] hover:bg-[#DCEFE1]" aria-label={`Aprobar ${request.title}`}>
                <Check className="h-3.5 w-3.5" /> Aprobar
              </button>
              <button type="button" onClick={() => onReject(request.id)} className="inline-flex items-center gap-1 rounded-lg border border-[#F0C4C1] px-2.5 py-2 text-[11px] font-semibold text-[#C83C32] hover:bg-[#FFF0EF]" aria-label={`Rechazar ${request.title}`}>
                <X className="h-3.5 w-3.5" /> Rechazar
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function DataUnavailable({ icon = FileText, title, description, onAskCoach }) {
  return (
    <>
      <EmptyState
        icon={icon}
        title={title}
        description={description}
        action="Consultar con Kalahari Coach"
        onAction={() => onAskCoach("¿Qué información financiera está disponible en esta cuenta?")}
      />
      <p className="mt-3 text-center text-[10px] leading-4 text-[#9A8E84]">
        No se muestran importes estimados ni datos de ejemplo. Esta sección requiere un servicio financiero conectado.
      </p>
    </>
  );
}

function SummaryTab({ approvals, canReview, onApprove, onReject, onOpenFinance, onAskCoach }) {
  const pendingRequests = approvals.filter((item) => item.status === "pending");
  const latestActivity = approvals.slice(0, 4);

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        <SummaryMetricCard label="Ingresos del período" value="Sin datos" note="Sin movimientos registrados" icon={ArrowUp} color="text-[#2F6F4E]" />
        <SummaryMetricCard label="Gastos del período" value="Sin datos" note="Sin movimientos registrados" icon={ArrowDown} color="text-[#B45309]" />
        <SummaryMetricCard label="Resultado neto" value="Sin datos" note="Requiere ingresos y gastos" icon={Activity} color="text-[#A35232]" />
        <SummaryMetricCard label="Solicitudes pendientes" value={pendingRequests.length} note="Según solicitudes actuales" icon={Clock} color="text-[#B45309]" />
        <SummaryMetricCard label="Pagos por desembolsar" value="Sin datos" note="No hay registro de desembolsos" icon={Wallet} color="text-[#81756D]" />
        <SummaryMetricCard label="Fondos por conciliar" value="Sin datos" note="No hay conciliaciones conectadas" icon={FileText} color="text-[#81756D]" />
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#302923]">Pendientes de atención</h2>
              <p className="mt-1 text-xs text-[#81756D]">Solicitudes que esperan revisión o aprobación.</p>
            </div>
            <button type="button" onClick={onOpenFinance} className="whitespace-nowrap text-xs font-semibold text-[#A95032] hover:underline">Ver solicitudes</button>
          </div>
          {pendingRequests.length ? (
            <div className="space-y-2.5">
              {pendingRequests.slice(0, 3).map((request) => (
                <RequestCard key={request.id} request={request} canReview={canReview} onApprove={onApprove} onReject={onReject} compact />
              ))}
              {pendingRequests.length > 3 && (
                <button type="button" onClick={onOpenFinance} className="w-full rounded-lg border border-[#E8E0D8] py-2.5 text-xs font-semibold text-[#6E655E] hover:bg-[#FAF7F3]">
                  Ver {pendingRequests.length - 3} solicitudes más
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#D8CFC5] px-4 py-8 text-center">
              <ShieldCheck className="mx-auto h-7 w-7 text-[#B6CDBB]" />
              <p className="mt-2 text-xs font-medium text-[#6E655E]">No hay solicitudes pendientes.</p>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#302923]">Actividad financiera reciente</h2>
            <p className="mt-1 text-xs text-[#81756D]">Actividad de las solicitudes registradas en la aplicación.</p>
          </div>
          {latestActivity.length ? (
            <ul className="divide-y divide-[#F0EBE5]">
              {latestActivity.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#302923]">{item.title}</p>
                    <p className="mt-1 text-[11px] text-[#81756D]">{item.requester || "Solicitante sin indicar"} · {item.date || "Fecha sin indicar"}</p>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                    <span className="text-xs font-semibold text-[#514740]">{item.amount || "—"}</span>
                    <StatusBadge status={item.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-xs text-[#81756D]">Todavía no hay solicitudes registradas.</p>
          )}
        </section>
      </div>

      <aside className="flex flex-col gap-3 rounded-xl border border-[#E8E0D8] bg-[#FAF7F3] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#A95032]" />
          <p className="text-xs leading-5 text-[#6E655E]">
            Los ingresos, gastos, desembolsos y saldos no están conectados a un libro financiero. Por eso se muestran como no disponibles.
          </p>
        </div>
        <button type="button" onClick={() => onAskCoach("Ayúdame a revisar las solicitudes financieras pendientes.")} className="inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-lg bg-[#302923] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#514740]">
          <Bot className="h-4 w-4" /> Preguntar a Coach
        </button>
      </aside>
    </div>
  );
}

function FinanceOperations({ approvals, canReview, onApprove, onReject, onNewRequest, onAskCoach }) {
  const [activeSection, setActiveSection] = useState("requests");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const filteredRequests = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");
    return approvals.filter((request) => {
      const matchesSearch = !query || [
        request.title,
        request.reason,
        request.requester,
        request.beneficiary,
        request.department,
        request.type,
      ].filter(Boolean).join(" ").toLocaleLowerCase("es").includes(query);
      const matchesStatus =
        activeSection === "approvals" ||
        statusFilter === "all" ||
        request.status === statusFilter;
      const matchesTab = activeSection !== "approvals" || request.status === "pending";
      return matchesSearch && matchesStatus && matchesTab;
    });
  }, [approvals, search, statusFilter, activeSection]);

  const openNewRequest = () => onNewRequest();

  return (
    <div className="overflow-hidden rounded-xl border border-[#E8E0D8] bg-white">
      <div className="flex gap-1 overflow-x-auto border-b border-[#E8E0D8] bg-[#FAF7F3] px-3 pt-2">
        {FINANCE_TABS.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveSection(tab.id)} className={`whitespace-nowrap border-b-2 px-3.5 py-3 text-xs font-semibold ${activeSection === tab.id ? "border-[#A95032] text-[#8F4028]" : "border-transparent text-[#81756D] hover:text-[#302923]"}`}>
            {tab.label}
            {tab.id === "approvals" && approvals.filter((item) => item.status === "pending").length > 0 && (
              <span className="ml-1.5 rounded-full bg-[#A95032] px-1.5 py-0.5 text-[9px] text-white">{approvals.filter((item) => item.status === "pending").length}</span>
            )}
          </button>
        ))}
      </div>

      {activeSection === "requests" || activeSection === "approvals" ? (
        <section className="p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#302923]">{activeSection === "approvals" ? "Bandeja de aprobaciones" : "Solicitudes de fondos"}</h2>
              <p className="mt-1 text-xs text-[#81756D]">{activeSection === "approvals" ? "Revisa las solicitudes pendientes que tienes autorizadas." : "Consulta el estado de las solicitudes financieras existentes."}</p>
            </div>
            <button type="button" onClick={openNewRequest} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A95032] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#8F4028]">
              <Wallet className="h-4 w-4" /> Nueva solicitud
            </button>
          </div>
          <div className={`mb-4 grid gap-2 ${activeSection === "requests" ? "sm:grid-cols-[1fr_190px]" : "sm:grid-cols-1"}`}>
            <label className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
              <input aria-label="Buscar solicitudes" value={search} onChange={(event) => setSearch(event.target.value)} className={`${inputClass} pl-9`} placeholder="Buscar por solicitante, motivo o departamento..." />
            </label>
            {activeSection === "requests" && (
              <select aria-label="Filtrar por estado" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={inputClass}>
                <option value="all">Todos los estados</option>
                <option value="pending">Pendientes</option>
                <option value="approved">Aprobadas</option>
                <option value="rejected">Rechazadas</option>
              </select>
            )}
          </div>
          {activeSection === "approvals" && !canReview && (
            <div role="status" className="mb-4 rounded-lg border border-[#F2D5A5] bg-[#FFF7E8] px-3.5 py-3 text-xs leading-5 text-[#79520D]">
              Tu rol no permite aprobar o rechazar solicitudes. Puedes consultar las que están disponibles para tu cuenta.
            </div>
          )}
          <p className="mb-3 text-[11px] text-[#81756D]">{filteredRequests.length} {filteredRequests.length === 1 ? "solicitud" : "solicitudes"}</p>
          {filteredRequests.length ? (
            <div className="space-y-2.5">
              {filteredRequests.map((request) => (
                <RequestCard key={request.id} request={request} canReview={canReview} onApprove={onApprove} onReject={onReject} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={activeSection === "approvals" ? ShieldCheck : Wallet}
              title={search || statusFilter !== "all" ? "No hay coincidencias" : activeSection === "approvals" ? "No tienes aprobaciones pendientes" : "No hay solicitudes registradas"}
              description={search || statusFilter !== "all" ? "Prueba con otros términos o cambia el filtro de estado." : "Las solicitudes nuevas se guardarán en la bandeja financiera compartida de esta aplicación."}
              action={search || statusFilter !== "all" ? undefined : "Crear solicitud"}
              onAction={search || statusFilter !== "all" ? undefined : openNewRequest}
            />
          )}
        </section>
      ) : activeSection === "transactions" ? (
        <section className="p-4 sm:p-5">
          <DataUnavailable title="Sin movimientos financieros" description="No hay un registro compartido de ingresos, gastos, pagos, anticipos o reembolsos conectado a esta sección." onAskCoach={onAskCoach} />
        </section>
      ) : activeSection === "balances" ? (
        <section className="p-4 sm:p-5">
          <DataUnavailable title="Saldos personales no disponibles" description="No se puede consultar ni calcular un saldo personal sin un libro de movimientos y controles de acceso en el servidor." onAskCoach={onAskCoach} />
        </section>
      ) : (
        <section className="p-4 sm:p-5">
          <DataUnavailable title="No hay fondos para conciliar" description="La aplicación todavía no registra desembolsos, gastos vinculados ni recibos para calcular conciliaciones." onAskCoach={onAskCoach} />
        </section>
      )}
    </div>
  );
}

function BusinessesTab({ onAskCoach }) {
  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-3 rounded-xl border border-[#E8E0D8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-[#302923]">Negocios</h2>
          <p className="mt-1 text-xs text-[#81756D]">Consulta ingresos, gastos, capital y resultados por negocio.</p>
        </div>
        <span className="w-fit rounded-full border border-[#E8E0D8] bg-[#FAF7F3] px-2.5 py-1 text-[10px] font-semibold text-[#81756D]">Sin fuente de datos</span>
      </section>
      <DataUnavailable
        icon={Building2}
        title="No hay negocios conectados"
        description="No existe un registro de negocios en la fuente de datos actual. No se muestran unidades, ventas ni resultados de ejemplo para evitar confundirlos con cifras reales."
        onAskCoach={onAskCoach}
      />
    </div>
  );
}

function ReportsTab({ onAskCoach }) {
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#F7EEE8] text-[#A95032]"><BarChart3 className="h-4 w-4" /></span>
          <div><h2 className="text-sm font-semibold text-[#302923]">Informes financieros</h2><p className="mt-1 text-xs leading-5 text-[#81756D]">Los informes se generan a partir de movimientos registrados; no hay una fuente contable conectada todavía.</p></div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <label className="text-[11px] font-medium text-[#6E655E]">Período<select disabled className={`${inputClass} mt-1.5 disabled:cursor-not-allowed disabled:bg-[#FAF7F3] disabled:text-[#9A8E84]`}><option>Sin datos disponibles</option></select></label>
          <label className="text-[11px] font-medium text-[#6E655E]">Persona<select disabled className={`${inputClass} mt-1.5 disabled:cursor-not-allowed disabled:bg-[#FAF7F3] disabled:text-[#9A8E84]`}><option>Sin datos disponibles</option></select></label>
          <label className="text-[11px] font-medium text-[#6E655E]">Negocio<select disabled className={`${inputClass} mt-1.5 disabled:cursor-not-allowed disabled:bg-[#FAF7F3] disabled:text-[#9A8E84]`}><option>Sin datos disponibles</option></select></label>
        </div>
      </section>
      <DataUnavailable
        icon={BarChart3}
        title="Informes pendientes de datos financieros"
        description="El resumen, ingresos y gastos, resultados por negocio, capital, anticipos y evolución mensual estarán disponibles cuando existan movimientos reales autorizados."
        onAskCoach={onAskCoach}
      />
    </div>
  );
}

export default function FinanceView({
  user,
  approvals = [],
  onApprove,
  onReject,
  onNewRequest,
  onAskCoach,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const canReview = ["admin", "finance"].includes(user?.role);
  const pendingCount = approvals.filter((item) => item.status === "pending").length;

  const openFinanceTab = useCallback(() => setActiveTab("finance"), []);
  const tabContent = useMemo(() => {
    if (activeTab === "overview") {
      return (
        <SummaryTab
          approvals={approvals}
          canReview={canReview}
          onApprove={onApprove}
          onReject={onReject}
          onOpenFinance={openFinanceTab}
          onAskCoach={onAskCoach}
        />
      );
    }
    if (activeTab === "finance") {
      return (
        <FinanceOperations
          approvals={approvals}
          canReview={canReview}
          onApprove={onApprove}
          onReject={onReject}
          onNewRequest={onNewRequest}
          onAskCoach={onAskCoach}
        />
      );
    }
    if (activeTab === "businesses") return <BusinessesTab onAskCoach={onAskCoach} />;
    return <ReportsTab onAskCoach={onAskCoach} />;
  }, [activeTab, approvals, canReview, onApprove, onReject, onNewRequest, onAskCoach]);

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      <section className="flex flex-col gap-4 rounded-xl border border-[#E8E0D8] bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5E8DF] text-[#A95032]"><Wallet className="h-4 w-4" /></span>
            <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">Finanzas y negocios</h1>
          </div>
          <p className="mt-2 text-xs text-[#81756D] sm:text-sm">Controla los recursos, administra las finanzas y supervisa el rendimiento de tus negocios.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onAskCoach("Ayúdame a revisar mis finanzas y solicitudes pendientes.")} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#302923] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#514740]">
            <Bot className="h-4 w-4" /> Preguntar a Kalahari Coach
          </button>
          <button type="button" onClick={onNewRequest} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5DFD7] px-3.5 py-2.5 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">
            <Wallet className="h-4 w-4 text-[#A95032]" /> Solicitar fondos
          </button>
        </div>
      </section>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#E8E0D8] bg-white px-2 pt-1">
        {MAIN_TABS.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`flex flex-shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${activeTab === tab.id ? "border-[#A95032] text-[#8F4028]" : "border-transparent text-[#81756D] hover:text-[#302923]"}`}>
            {tab.label}
            {tab.id === "finance" && pendingCount > 0 && <span className="rounded-full bg-[#A95032] px-1.5 py-0.5 text-[9px] text-white">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {tabContent}
    </main>
  );
}
