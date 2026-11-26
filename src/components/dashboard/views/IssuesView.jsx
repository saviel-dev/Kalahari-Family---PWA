import React, { useState } from "react";
import { AlertCircle, Check, Clock, User, Flag } from "lucide-react";

export default function IssuesView({ issues, onResolveIssue }) {
  const [filter, setFilter] = useState("open");

  const filtered = issues.filter((i) => {
    if (filter === "open") return i.status === "open";
    if (filter === "resolved") return i.status === "resolved";
    return true;
  });

  const open = issues.filter((i) => i.status === "open").length;
  const resolved = issues.filter((i) => i.status === "resolved").length;

  const priorityLeft = {
    critical: "border-l-rose-500",
    high: "border-l-amber-500",
  };

  const getPriorityBadge = (p) => {
    if (p === "critical") return <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-rose-50 text-rose-700 border border-rose-200">Crítico</span>;
    if (p === "high") return <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-50 text-amber-700 border border-amber-200">Alto</span>;
    return <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-[#F5EFE7] text-[#78716C] border border-[#E8E3DD]">Medio</span>;
  };

  return (
    <main className="flex-1 w-full px-6 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-5">
      {/* Encabezado */}
      <div className="flex items-center gap-3 pb-4 border-b border-[#E8E3DD]">
        <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center">
          <AlertCircle className="w-4 h-4 text-rose-600" />
        </div>
        <div>
          <h1 className="headline-font text-[22px] font-medium text-[#1C1917] tracking-tight">Asuntos Críticos</h1>
          <p className="text-[13px] text-[#78716C]">Situaciones que requieren seguimiento prioritario</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: issues.length, cls: "text-[#1C1917] bg-[#F5EFE7] border-[#E8E3DD]" },
          { label: "Abiertos", value: open, cls: "text-rose-700 bg-rose-50 border-rose-200" },
          { label: "Resueltos", value: resolved, cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border p-3 ${s.cls}`}>
            <p className="text-xl font-bold leading-none">{s.value}</p>
            <p className="text-[11px] font-medium mt-1 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-1 bg-[#EDE7DE] p-0.5 rounded-lg w-fit text-[12px]">
        {[{ key: "open", l: "Abiertos" }, { key: "resolved", l: "Resueltos" }, { key: "all", l: "Todos" }].map((f) => (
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
            <AlertCircle className="w-9 h-9 text-[#DDD5CA] mx-auto mb-2" />
            <p className="text-[13px] text-[#A8A29E]">No hay asuntos en esta categoría.</p>
          </div>
        ) : (
          filtered.map((issue) => (
            <div
              key={issue.id}
              className={`bg-white border border-[#E8E3DD] border-l-4 rounded-2xl p-4 hover:border-[#C8BFB5] hover:border-l-4 transition-all ${priorityLeft[issue.priority] || "border-l-[#C8BFB5]"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    {getPriorityBadge(issue.priority)}
                    {issue.status === "resolved" && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Resuelto</span>
                    )}
                  </div>
                  <h3 className="text-[13px] font-semibold text-[#1C1917]">{issue.title}</h3>
                  {issue.description && <p className="text-[12px] text-[#78716C] mt-0.5 line-clamp-2">{issue.description}</p>}
                  <div className="flex items-center gap-4 mt-2 text-[12px] text-[#78716C]">
                    {issue.responsible && <span className="flex items-center gap-1"><User className="w-3 h-3 text-[#A8A29E]" />{issue.responsible}</span>}
                    {issue.createdAt && <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-[#A8A29E]" />{issue.createdAt}</span>}
                    {issue.nextAction && <span className="flex items-center gap-1 text-[#8B4522] font-medium"><Flag className="w-3 h-3" />{issue.nextAction}</span>}
                  </div>
                </div>
                {issue.status === "open" && (
                  <button
                    type="button"
                    onClick={() => onResolveIssue(issue.id)}
                    className="flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors flex-shrink-0"
                  >
                    <Check className="w-3 h-3" />Marcar resuelto
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
