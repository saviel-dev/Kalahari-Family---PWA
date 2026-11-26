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

  const getUrgencyBadge = (u) => {
    const map = { high: "bg-rose-50 text-rose-700 border-rose-200 Urgente", medium: "bg-amber-50 text-amber-700 border-amber-200 Media" };
    const [cls, label] = (map[u] || "bg-[#F5EFE7] text-[#78716C] border-[#E8E3DD] Normal").split(" ");
    return <span className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border ${cls}`}>{label || "Normal"}</span>;
  };

  const getStatusBadge = (s) => {
    if (s === "approved") return <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Aprobada</span>;
    if (s === "rejected") return <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200">Rechazada</span>;
    return <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">Pendiente</span>;
  };

  return (
    <main className="flex-1 w-full px-6 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-5">
      {/* Encabezado */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DD]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#F5E8DF] border border-[#DDD5CA] flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#8B4522]" />
          </div>
          <div>
            <h1 className="headline-font text-[22px] font-medium text-[#1C1917] tracking-tight">Action Center</h1>
            <p className="text-[13px] text-[#78716C]">Solicitudes que requieren autorización</p>
          </div>
        </div>
        <button
          onClick={onNewRequest}
          className="flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium bg-[#8B4522] hover:bg-[#7A3B1C] text-white rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Nueva solicitud
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Pendientes", value: stats.pending, cls: "text-[#8B4522] bg-[#F5E8DF] border-[#DDD5CA]" },
          { label: "Aprobadas", value: stats.approved, cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
          { label: "Rechazadas", value: stats.rejected, cls: "text-rose-700 bg-rose-50 border-rose-200" },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border p-3 ${s.cls}`}>
            <p className="text-xl font-bold leading-none">{s.value}</p>
            <p className="text-[11px] font-medium mt-1 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-1 bg-[#EDE7DE] p-0.5 rounded-lg w-fit text-[12px]">
        {[{ key: "pending", l: "Pendientes" }, { key: "approved", l: "Aprobadas" }, { key: "rejected", l: "Rechazadas" }, { key: "all", l: "Todas" }].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-md transition-all ${filter === f.key ? "bg-white font-semibold text-[#1C1917] shadow-sm" : "text-[#78716C] hover:text-[#44403C]"}`}>
            {f.l}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-14 text-center bg-white border border-[#E8E3DD] rounded-2xl">
            <ShieldCheck className="w-9 h-9 text-[#DDD5CA] mx-auto mb-2" />
            <p className="text-[13px] text-[#A8A29E]">No hay solicitudes en esta categoría.</p>
          </div>
        ) : (
          filtered.map((appr) => (
            <div key={appr.id} className="bg-white border border-[#E8E3DD] rounded-2xl p-4 hover:border-[#C8BFB5] transition-all">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-[10px] font-semibold text-[#A8A29E] uppercase tracking-wide">{appr.type}</span>
                    {getUrgencyBadge(appr.urgency)}
                    {getStatusBadge(appr.status)}
                  </div>
                  <h3 className="text-[13px] font-semibold text-[#1C1917]">{appr.title}</h3>
                  <div className="flex items-center gap-4 mt-1.5 text-[12px] text-[#78716C]">
                    <span className="flex items-center gap-1"><User className="w-3 h-3 text-[#A8A29E]" />{appr.requester}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-[#A8A29E]" />{appr.date}</span>
                    {appr.amount && <span className="font-semibold text-[#1C1917]">{appr.amount}</span>}
                  </div>
                </div>
                {appr.status === "pending" && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => onApprove(appr.id)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors">
                      <Check className="w-3 h-3" />Aprobar
                    </button>
                    <button onClick={() => onReject(appr.id)}
                      className="flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors">
                      <X className="w-3 h-3" />Rechazar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
