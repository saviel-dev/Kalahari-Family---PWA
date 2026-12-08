import React, { useState } from "react";
import { ShieldCheck, Plus, Check, X, Clock, User } from "lucide-react";

export default function ApprovalsView({ approvals, onApprove, onReject, onNewRequest }) {
  const [filter, setFilter] = useState("pending");

  const filtered = approvals.filter((a) => {
    if (filter === "pending") return a.status === "pending";
    if (filter === "approved") return a.status === "approved";
    if (filter === "rejected") return a.status === "rejected";
    return true;
  });

  const stats = {
    pending: approvals.filter((a) => a.status === "pending").length,
    approved: approvals.filter((a) => a.status === "approved").length,
    rejected: approvals.filter((a) => a.status === "rejected").length,
  };

  const getUrgencyBadge = (urgency) => {
    const config = {
      high: { label: "Urgente", className: "bg-[#C83C32] text-white" },
      medium: { label: "Media", className: "bg-[#EA580C] text-white" },
    };
    const badge = config[urgency] || { label: "Normal", className: "bg-[#81756D] text-white" };
    return <span className={`inline-flex rounded-md px-2 py-1 text-[10px] font-semibold ${badge.className}`}>{badge.label}</span>;
  };

  const getStatusBadge = (s) => {
    if (s === "approved") return <span className="inline-flex rounded-md bg-[#27804A] px-2 py-1 text-[10px] font-semibold text-white">Aprobada</span>;
    if (s === "rejected") return <span className="inline-flex rounded-md bg-[#C83C32] px-2 py-1 text-[10px] font-semibold text-white">Rechazada</span>;
    return <span className="inline-flex rounded-md bg-[#EA580C] px-2 py-1 text-[10px] font-semibold text-white">Pendiente</span>;
  };

  return (
    <main className="flex-1 w-full space-y-5 px-4 py-5 text-[#302923] sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E8E0D8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#A95032] text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h1 className="headline-font text-xl font-semibold tracking-tight text-[#302923]">Action Center</h1>
            <p className="text-xs text-[#81756D]">Solicitudes que requieren autorización</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNewRequest}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A95032] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#8F4028] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A95032]/40"
        >
          <Plus className="h-3.5 w-3.5" />
          Nueva solicitud
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { label: "Pendientes", value: stats.pending, icon: Clock, color: "bg-[#EA580C]" },
          { label: "Aprobadas", value: stats.approved, icon: Check, color: "bg-[#27804A]" },
          { label: "Rechazadas", value: stats.rejected, icon: X, color: "bg-[#C83C32]" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-[#E8E0D8] bg-white p-3.5">
            <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-white ${color}`}>
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xl font-bold leading-none text-[#302923]">{value}</p>
              <p className="mt-1 text-[11px] font-medium text-[#81756D]">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-[#E8E0D8] bg-white p-1 text-xs">
        {[{ key: "pending", l: "Pendientes" }, { key: "approved", l: "Aprobadas" }, { key: "rejected", l: "Rechazadas" }, { key: "all", l: "Todas" }].map((f) => (
          <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}
            className={`whitespace-nowrap rounded-md px-3 py-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A95032]/40 ${filter === f.key ? "bg-[#A95032] font-semibold text-white" : "text-[#6E655E] hover:bg-[#F7F3EE] hover:text-[#302923]"}`}>
            {f.l}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E8E0D8] bg-white py-14 text-center">
            <ShieldCheck className="mx-auto mb-2 h-9 w-9 text-[#C8BFB5]" />
            <p className="text-[13px] text-[#81756D]">No hay solicitudes en esta categoría.</p>
          </div>
        ) : (
          filtered.map((appr) => (
            <article key={appr.id} className="rounded-xl border border-[#E8E0D8] bg-white p-4 transition-colors hover:border-[#CFA28F] hover:bg-[#FFFCF9]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="rounded-md bg-[#F7F3EE] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#6E655E]">{appr.type}</span>
                    {getUrgencyBadge(appr.urgency)}
                    {getStatusBadge(appr.status)}
                  </div>
                  <h3 className="text-[13px] font-semibold text-[#302923]">{appr.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#81756D]">
                    <span className="flex items-center gap-1"><User className="h-3 w-3 text-[#A95032]" />{appr.requester}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-[#A95032]" />{appr.date}</span>
                    {appr.amount && <span className="font-semibold text-[#302923]">{appr.amount}</span>}
                  </div>
                </div>
                {appr.status === "pending" && (
                  <div className="flex flex-wrap gap-2 sm:flex-shrink-0">
                    <button type="button" aria-label={`Aprobar solicitud: ${appr.title}`} onClick={() => onApprove(appr.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#27804A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#21683D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27804A]/40">
                      <Check className="h-3.5 w-3.5" /> Aprobar
                    </button>
                    <button type="button" aria-label={`Rechazar solicitud: ${appr.title}`} onClick={() => onReject(appr.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#C83C32] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A72E27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83C32]/40">
                      <X className="h-3.5 w-3.5" /> Rechazar
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
