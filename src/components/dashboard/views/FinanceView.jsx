import React, { useMemo, useState } from "react";
import {
  Bot,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  HandCoins,
  Layers,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Wallet,
  X,
} from "lucide-react";
import StatusStatCard from "../ui/StatusStatCard";
import { useI18n } from "../../../i18n/I18nContext";

const TABS = [
  { id: "overview", label: "Resumen" },
  { id: "requests", label: "Solicitudes" },
  { id: "businesses", label: "Negocios y movimientos" },
];

const STATUS_LABELS = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
};

const STATUS_BADGE_CLASS = {
  pending: "bg-[#B45309] text-white",
  approved: "bg-[#2F6F4E] text-white",
  rejected: "bg-[#B91C1C] text-white",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        STATUS_BADGE_CLASS[status] || STATUS_BADGE_CLASS.pending
      }`}
    >
      {STATUS_LABELS[status] || "En revisión"}
    </span>
  );
}

function RequestCard({
  request,
  canReview,
  onApprove,
  onReject,
  onUpdateApproval,
  onDeleteApproval,
  compact = false,
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(request.title || "");
  const [amount, setAmount] = useState(request.amount || "");

  const handleSave = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    onUpdateApproval?.(request.id, {
      title: title.trim(),
      amount: amount.trim() || request.amount,
    });
    setEditing(false);
  };

  return (
    <article className="rounded-xl border border-[#E8E0D8] bg-white p-4">
      {editing ? (
        <form onSubmit={handleSave} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 rounded-lg border border-[#A35232] px-2.5 py-1.5 text-xs text-[#302923] focus:outline-none"
            />
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="rounded-lg border border-[#E8E0D8] px-2.5 py-1.5 text-xs text-[#302923] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="rounded-md border border-[#E8E0D8] px-2.5 py-1 text-xs text-[#514740]">
              {t("common.cancel")}
            </button>
            <button type="submit" className="rounded-md bg-[#2F6F4E] px-3 py-1 text-xs font-semibold text-white">
              {t("common.save")}
            </button>
          </div>
        </form>
      ) : (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-[#231B18] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              {request.type || "Solicitud financiera"}
            </span>
            <StatusBadge status={request.status} />
            {request.urgency === "high" && (
              <span className="rounded bg-[#B91C1C] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                Prioritaria
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-sm font-semibold text-[#302923]">{request.title}</h3>
          {request.reason && (
            <p className="mt-1 text-xs leading-5 text-[#6E655E]">{request.reason}</p>
          )}

          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-[#81756D]">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {request.requester || "Sin indicar"}
            </span>
            {request.beneficiary && (
              <span className="inline-flex items-center gap-1.5">
                <HandCoins className="h-3.5 w-3.5" />
                {request.beneficiary}
              </span>
            )}
            {request.department && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                {request.department}
              </span>
            )}
            {request.date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {request.date}
              </span>
            )}
          </div>

          {!compact && Array.isArray(request.history) && request.history.length > 0 && (
            <ol className="mt-3 space-y-1 border-t border-[#F0EBE5] pt-2.5">
              {request.history.map((entry, index) => (
                <li
                  key={`${entry.at}-${index}`}
                  className="flex items-start gap-2 text-[11px] text-[#6E655E]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#A95032]" />
                  <span>
                    {entry.action}{" "}
                    <span className="text-[#9A8E84]">
                      · {entry.actor} · {entry.at}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="flex flex-shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="text-base font-semibold text-[#302923]">
            {request.amount || "Importe pendiente"}
          </p>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {canReview && request.status === "pending" && (
              <>
                <button
                  type="button"
                  onClick={() => onApprove(request.id)}
                  aria-label={`Aprobar ${request.title}`}
                  className="inline-flex items-center gap-1 rounded-md bg-[#2F6F4E] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#24573D]"
                >
                  <Check className="h-3.5 w-3.5" /> Aprobar
                </button>
                <button
                  type="button"
                  onClick={() => onReject(request.id)}
                  aria-label={`Rechazar ${request.title}`}
                  className="inline-flex items-center gap-1 rounded-md bg-[#B91C1C] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#991B1B]"
                >
                  <X className="h-3.5 w-3.5" /> Rechazar
                </button>
              </>
            )}
            {onUpdateApproval && request.status === "pending" && (
              <button
                type="button"
                onClick={() => {
                  setTitle(request.title || "");
                  setAmount(request.amount || "");
                  setEditing(true);
                }}
                aria-label={`${t("common.edit")} ${request.title}`}
                className="p-1.5 rounded-md border border-[#E8E0D8] text-[#6E655E] hover:text-[#A35232]"
                title={t("common.edit")}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onDeleteApproval && (
              <button
                type="button"
                onClick={() => onDeleteApproval(request.id)}
                aria-label={`${t("common.delete")} ${request.title}`}
                className="p-1.5 rounded-md border border-[#E8E0D8] text-[#6E655E] hover:bg-[#B91C1C] hover:border-[#B91C1C] hover:text-white transition-colors"
                title={t("common.delete")}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
      )}
    </article>
  );
}

export default function FinanceView({
  user,
  approvals = [],
  businesses = [],
  transactions = [],
  onApprove,
  onReject,
  onUpdateApproval,
  onDeleteApproval,
  onNewRequest,
  onAskCoach,
}) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const canReview = ["admin", "finance"].includes(user?.role);

  const pendingRequests = useMemo(
    () => approvals.filter((item) => item.status === "pending"),
    [approvals]
  );
  const approvedCount = useMemo(
    () => approvals.filter((item) => item.status === "approved").length,
    [approvals]
  );

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");
    return approvals.filter((request) => {
      const matchesSearch =
        !query ||
        [
          request.title,
          request.reason,
          request.requester,
          request.beneficiary,
          request.department,
          request.type,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("es")
          .includes(query);

      const matchesStatus = statusFilter === "all" || request.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [approvals, search, statusFilter]);

  const openRequestsFiltered = (status = "all") => {
    setStatusFilter(status);
    setActiveTab("requests");
  };

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      {/* Cabecera compacta */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E8E0D8] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">
            {t("finance.title")}
          </h1>
          <p className="mt-0.5 text-xs text-[#81756D]">
            {t("finance.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNewRequest}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#A35232] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8B4522]"
          >
            <Wallet className="h-3.5 w-3.5" /> Solicitar fondos
          </button>
          <button
            type="button"
            onClick={() =>
              onAskCoach("Ayúdame a revisar mis finanzas y solicitudes pendientes.")
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#231B18] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D2B1F]"
          >
            <Bot className="h-3.5 w-3.5" /> Preguntar a Coach
          </button>
        </div>
      </section>

      {/* Navegación principal única (3 pestañas esenciales) */}
      <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden rounded-xl border border-[#E8E0D8] bg-white px-2 pt-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "border-[#A35232] text-[#8F4028]"
                : "border-transparent text-[#81756D] hover:text-[#302923]"
            }`}
          >
            {tab.label}
            {tab.id === "requests" && pendingRequests.length > 0 && (
              <span className="rounded bg-[#A35232] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {pendingRequests.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* RESUMEN */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <StatusStatCard
              label="Solicitudes pendientes"
              count={pendingRequests.length}
              badge="Revisión"
              icon={Clock}
              iconBoxClass="bg-amber-500 text-white"
              onClick={() => openRequestsFiltered("pending")}
            />
            <StatusStatCard
              label="Solicitudes aprobadas"
              count={approvedCount}
              badge="Aprobadas"
              icon={CheckCircle2}
              iconBoxClass="bg-emerald-500 text-white"
              onClick={() => openRequestsFiltered("approved")}
            />
            <StatusStatCard
              label="Total registradas"
              count={approvals.length}
              badge="Historial"
              icon={Layers}
              iconBoxClass="bg-[#A35232] text-white"
              onClick={() => openRequestsFiltered("all")}
            />
          </section>

          <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-[#302923]">
                  Pendientes de atención
                </h2>
                <button
                  type="button"
                  onClick={() => openRequestsFiltered("pending")}
                  className="text-xs font-semibold text-[#A35232] hover:underline"
                >
                  Ver todas
                </button>
              </div>

              {pendingRequests.length ? (
                <div className="space-y-2.5">
                  {pendingRequests.slice(0, 3).map((request) => (
                    <RequestCard
                      key={request.id}
                      request={request}
                      canReview={canReview}
                      onApprove={onApprove}
                      onReject={onReject}
                      onUpdateApproval={onUpdateApproval}
                      onDeleteApproval={onDeleteApproval}
                      compact
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[#D8CFC5] px-4 py-8 text-center">
                  <ShieldCheck className="mx-auto h-6 w-6 text-[#2F6F4E]" />
                  <p className="mt-2 text-xs font-medium text-[#6E655E]">
                    No hay solicitudes pendientes.
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
              <h2 className="mb-3 text-sm font-semibold text-[#302923]">
                Actividad reciente
              </h2>
              {approvals.length ? (
                <ul className="divide-y divide-[#F0EBE5]">
                  {approvals.slice(0, 4).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#302923]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#81756D]">
                          {item.requester || "Sin indicar"} · {item.date || "Sin fecha"}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 flex-col items-end gap-1">
                        <span className="text-xs font-semibold text-[#514740]">
                          {item.amount || "—"}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-8 text-center text-xs text-[#81756D]">
                  Todavía no hay solicitudes registradas.
                </p>
              )}
            </section>
          </div>

          <p className="flex items-center gap-2 rounded-xl border border-[#E8E0D8] bg-[#FAF7F3] px-4 py-2.5 text-[11.5px] text-[#6E655E]">
            <CircleAlert className="h-4 w-4 flex-shrink-0 text-[#A35232]" />
            Los movimientos contables, saldos y resultados de negocios estarán disponibles al conectar un libro financiero.
          </p>
        </div>
      )}

      {/* SOLICITUDES Y APROBACIONES (unificadas) */}
      {activeTab === "requests" && (
        <section className="space-y-3 rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
          <div className="grid gap-2 sm:grid-cols-[1fr_190px]">
            <label className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
              <input
                aria-label="Buscar solicitudes"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-[#E8E0D8] bg-white py-2 pl-9 pr-3 text-xs text-[#302923] outline-none focus:border-[#A35232]"
                placeholder="Buscar por solicitante, motivo o departamento..."
              />
            </label>
            <select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-lg border border-[#E8E0D8] bg-white px-3 py-2 text-xs text-[#302923] outline-none focus:border-[#A35232]"
            >
              <option value="all">Todos los estados</option>
              <option value="pending">Pendientes</option>
              <option value="approved">Aprobadas</option>
              <option value="rejected">Rechazadas</option>
            </select>
          </div>

          {!canReview && pendingRequests.length > 0 && (
            <p
              role="status"
              className="rounded-lg border border-[#F2D5A5] bg-[#FFF7E8] px-3 py-2 text-xs text-[#79520D]"
            >
              Tu rol es de solo consulta para aprobaciones.
            </p>
          )}

          {filteredRequests.length ? (
            <div className="space-y-2.5">
              {filteredRequests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  canReview={canReview}
                  onApprove={onApprove}
                  onReject={onReject}
                  onUpdateApproval={onUpdateApproval}
                  onDeleteApproval={onDeleteApproval}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#D8CFC5] bg-[#FFFCF9] px-5 py-8 text-center">
              <Wallet className="mx-auto h-6 w-6 text-[#A35232]" />
              <p className="mt-2 text-xs font-semibold text-[#514740]">
                No hay solicitudes para mostrar
              </p>
              <p className="mt-1 text-[11px] text-[#81756D]">
                Ajusta los filtros o crea una nueva solicitud de fondos.
              </p>
            </div>
          )}
        </section>
      )}

      {/* NEGOCIOS Y MOVIMIENTOS (resumido en una sola vista) */}
      {activeTab === "businesses" && (
        <section className="rounded-xl border border-dashed border-[#D8CFC5] bg-white px-5 py-10 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5E8DF] text-[#A35232]">
            <Building2 className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-sm font-semibold text-[#302923]">
            Sin libro financiero ni negocios conectados
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#81756D]">
            {businesses.length || transactions.length
              ? `${businesses.length} negocios y ${transactions.length} movimientos guardados.`
              : "Ingresos, gastos, saldos personales, conciliaciones y resultados de negocios aparecerán aquí cuando se conecte una fuente contable real."}
          </p>
          <button
            type="button"
            onClick={() =>
              onAskCoach("¿Qué información financiera está disponible en esta cuenta?")
            }
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#231B18] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D2B1F]"
          >
            <Bot className="h-3.5 w-3.5" /> Consultar con Coach
          </button>
        </section>
      )}
    </main>
  );
}
