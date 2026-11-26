import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

export default function CriticalIssuesSection({
  issues,
  onResolveIssue,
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

  const openIssues = issues.filter((i) => i.status === "open");

  return (
    <div
      id="section-issues"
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
            <AlertCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
              Asuntos críticos
            </h3>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
              {openIssues.length}
            </span>
          </div>
        </button>

        <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
          Seguimiento prioritario
        </span>
      </div>

      {/* Contenido Desplegable */}
      {expanded && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 border-t border-slate-100 animate-fade-in">
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {issues.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No hay incidencias críticas activas.
              </div>
            ) : (
              issues.map((issue) => {
                const isOpen = issue.status === "open";

                return (
                  <div
                    key={issue.id}
                    className={`p-2.5 rounded-lg border transition-all ${
                      isOpen
                        ? "bg-rose-50/20 border-rose-200/80 hover:border-rose-300"
                        : "bg-slate-50 border-slate-200 opacity-60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                            {issue.priority === "high" ? "Crítico" : "Urgente"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            • {issue.createdDate}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-900 leading-snug">
                          {issue.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Responsable:{" "}
                          <span className="font-medium text-slate-700">
                            {issue.responsible}
                          </span>
                        </p>
                      </div>

                      {isOpen ? (
                        <button
                          type="button"
                          onClick={() => onResolveIssue(issue.id)}
                          className="text-[10px] font-semibold px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors flex-shrink-0"
                        >
                          Resolver
                        </button>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 flex-shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Resuelto
                        </span>
                      )}
                    </div>

                    <div className="mt-2 pt-2 border-t border-rose-100/60 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-1">
                      <span className="text-slate-500">
                        Último reporte: <em>{issue.lastUpdate}</em>
                      </span>
                      <span className="text-rose-700 font-medium flex items-center gap-1">
                        <ArrowRight className="w-3 h-3" /> {issue.nextAction}
                      </span>
                    </div>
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
