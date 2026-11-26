import React, { useState } from "react";
import { Sparkles, ArrowRight, X, ChevronDown } from "lucide-react";

export default function CoachRecommendations({
  recommendations,
  onAction,
  onDismiss,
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

  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div
      id="section-coach-recs"
      className="bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-slate-50 border border-blue-100 rounded-xl shadow-2xs overflow-hidden transition-all"
    >
      {/* Encabezado desplegable (Acordeón) */}
      <div className="flex items-center justify-between p-3 sm:p-3.5 hover:bg-blue-100/30 transition-colors select-none">
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-2 text-left flex-1 min-w-0 group"
          aria-expanded={expanded}
        >
          <div
            className={`p-1 rounded-md text-blue-500 group-hover:text-blue-800 transition-transform duration-200 ${
              expanded ? "rotate-0" : "-rotate-90"
            }`}
          >
            <ChevronDown className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
              Recomendaciones de Kalahari Coach
            </h3>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
              {recommendations.length}
            </span>
          </div>
        </button>

        <span className="text-[10px] text-blue-700 font-medium hidden sm:inline">
          Accionables sugeridos
        </span>
      </div>

      {/* Contenido Desplegable */}
      {expanded && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 border-t border-blue-100/70 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="relative bg-white/95 rounded-lg p-2.5 border border-blue-200/60 shadow-2xs flex flex-col justify-between"
              >
                <div className="pr-5">
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block mb-1">
                    {rec.type}
                  </span>
                  <p className="text-xs text-slate-700 leading-snug">
                    {rec.text}
                  </p>
                </div>

                <button
                  onClick={() => onDismiss(rec.id)}
                  className="absolute top-2 right-2 p-1 text-slate-300 hover:text-slate-600 rounded transition-colors"
                  title="Descartar"
                >
                  <X className="w-3 h-3" />
                </button>

                <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onAction(rec.actionWorkflow)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <span>{rec.actionLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
