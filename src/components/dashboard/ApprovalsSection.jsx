import React, { useState } from "react";
import { ShieldCheck, Check, X, DollarSign, Plus, ChevronDown } from "lucide-react";

export default function ApprovalsSection({
  approvals,
  onApprove,
  onReject,
  onNewRequest,
  isExpanded = true,
  onToggleExpand,
}) {
  const [localExpanded, setLocalExpanded] = useState(isExpanded);

  const expanded = onToggleExpand ? isExpanded : localExpanded;
  const toggle = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setLocalExpanded(!localExpanded);
    }
  };

  const pendingApprovals = approvals.filter((a) => a.status === "pending");

  return (
    <div
      id="section-approvals"
      className="bg-white rounded-xl border border-slate-200 shadow-2xs transition-all overflow-hidden"
    >
      {/* Encabezado desplegable (Acordeón) */}
      <div className="flex items-center justify-between p-3 sm:p-3.5 bg-white hover:bg-slate-50/70 transition-colors select-none">
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-2 text-left flex-1 min-w-0 group"
          aria-expanded={expanded}
        >
          <div
            className={`p-1 rounded-md text-slate-400 group-hover:text-slate-700 transition-transform duration-200 ${
              expanded ? "rotate-0" : "-rotate-90"
            }`}
          >
            <ChevronDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
              Aprobaciones pendientes
            </h3>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              {pendingApprovals.length}
            </span>
          </div>
        </button>

        <button
          onClick={onNewRequest}
          className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-amber-700 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors flex-shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Solicitar fondos</span>
        </button>
      </div>

      {/* Contenido Desplegable */}
      {expanded && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 border-t border-slate-100 animate-fade-in">
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {approvals.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No hay solicitudes pendientes de aprobación.
              </div>
            ) : (
              approvals.map((item) => {
                const isPending = item.status === "pending";

                return (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-lg border transition-all ${
                      isPending
                        ? "bg-white border-slate-200/90 hover:border-slate-300"
                        : item.status === "approved"
                        ? "bg-emerald-50/40 border-emerald-200 opacity-70"
                        : "bg-rose-50/40 border-rose-200 opacity-70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                            {item.type}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            • {item.date}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-900 leading-tight">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Solicitante:{" "}
                          <span className="font-medium text-slate-700">
                            {item.requester}
                          </span>
                        </p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="text-xs font-bold text-slate-900 block font-mono">
                          {item.amount}
                        </span>
                        {!isPending && (
                          <span
                            className={`text-[10px] font-semibold uppercase ${
                              item.status === "approved"
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }`}
                          >
                            {item.status === "approved"
                              ? "Aprobado"
                              : "Rechazado"}
                          </span>
                        )}
                      </div>
                    </div>

                    {isPending && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onReject(item.id)}
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 rounded transition-colors"
                        >
                          <X className="w-3 h-3" />
                          <span>Rechazar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onApprove(item.id)}
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded transition-colors shadow-2xs"
                        >
                          <Check className="w-3 h-3" />
                          <span>Aprobar desembolso</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
