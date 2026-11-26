import React, { useState } from "react";
import { Bell, ArrowUpRight, X, ChevronDown } from "lucide-react";

export default function RemindersSection({
  reminders,
  onDismissReminder,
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

  return (
    <div
      id="section-reminders"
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
            <Bell className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
              Recordatorios
            </h3>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {reminders.length}
            </span>
          </div>
        </button>

        <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
          Automáticos
        </span>
      </div>

      {/* Contenido Desplegable */}
      {expanded && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 border-t border-slate-100 animate-fade-in">
          <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
            {reminders.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No tienes recordatorios pendientes.
              </div>
            ) : (
              reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg border border-slate-200/80 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-semibold uppercase px-1 rounded bg-slate-100 text-slate-600">
                        {rem.category}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        • {rem.date}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-800 truncate mt-0.5">
                      {rem.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <span className="text-[10px] font-semibold text-blue-600 hover:underline cursor-pointer hidden sm:inline">
                      {rem.action}
                    </span>
                    <button
                      onClick={() => onDismissReminder(rem.id)}
                      className="p-1 text-slate-300 hover:text-slate-600 transition-colors rounded"
                      title="Descartar recordatorio"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
