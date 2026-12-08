import React, { useState } from "react";
import { X, Clock, UserPlus, Play, Eye, BellOff } from "lucide-react";

/**
 * Panel secundario de Contexto y Recomendaciones Proactivas — Paleta Kalahari.
 * Diseño limpio, compacto y contraíble para no sobrecargar la conversación.
 */
export default function CoachContextPanel({
  userRole,
  roleLabel,
  people = [],
  metrics = {},
  reminders = [],
  proactiveRecommendations = [],
  onResolveNow,
  onSnoozeRecommendation,
  onDelegateRecommendation,
  onClosePanel,
}) {
  const teamDelegates = people
    .filter((person) => person?.name)
    .map((person) => person.name);
  const [expandedDetailId, setExpandedDetailId] = useState(null);
  const [delegatingId, setDelegatingId] = useState(null);

  const canDelegate =
    userRole === "admin" || userRole === "finance" || userRole === "agriculture";

  return (
    <div className="flex flex-col h-full bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
      {/* Cabecera limpia */}
      <div className="px-4 py-3 border-b border-[#E5DFD7] bg-[#FAF7F3] flex items-center justify-between gap-2 flex-shrink-0">
        <div className="min-w-0">
          <h3 className="headline-font text-sm font-bold text-[#231B18] truncate">
            Recomendaciones para ti
          </h3>
          <p className="text-[11px] text-[#6E655E] truncate">{roleLabel}</p>
        </div>
        <button
          type="button"
          onClick={onClosePanel}
          className="p-1 rounded-md text-[#6E655E] hover:bg-[#EDE7DF] hover:text-[#231B18] transition-colors"
          aria-label="Cerrar panel de contexto"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
 
      {/* Contenido con scroll */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
        {/* Resumen breve en una fila */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#FAF7F3] border border-[#E5DFD7] rounded-md py-2 px-1">
            <p className="text-base font-bold text-[#231B18] leading-none">
              {metrics.pendingTasks || 0}
            </p>
            <span className="text-[10px] text-[#6E655E] block mt-1">Tareas</span>
          </div>
          <div className="bg-[#FAF7F3] border border-[#E5DFD7] rounded-md py-2 px-1">
            <p className="text-base font-bold text-[#A35232] leading-none">
              {metrics.criticalIssues || 0}
            </p>
            <span className="text-[10px] text-[#6E655E] block mt-1">Críticas</span>
          </div>
          <div className="bg-[#FAF7F3] border border-[#E5DFD7] rounded-md py-2 px-1">
            <p className="text-base font-bold text-[#231B18] leading-none">
              {metrics.pendingApprovals || 0}
            </p>
            <span className="text-[10px] text-[#6E655E] block mt-1">Aprob.</span>
          </div>
        </div>

        {/* Lista de recomendaciones */}
        <div className="space-y-2.5">
          {proactiveRecommendations.length === 0 ? (
            <p className="text-xs text-[#6E655E] text-center py-4">
              Todo al día. No hay recomendaciones pendientes.
            </p>
          ) : (
            proactiveRecommendations.slice(0, 4).map((rec) => {
              const showDetail = expandedDetailId === rec.id;
              const isDelegating = delegatingId === rec.id;

              return (
                <div
                  key={rec.id}
                  className={`bg-white border border-[#E5DFD7] border-l-4 ${
                    rec.severity === "critical"
                      ? "border-l-[#B91C1C]"
                      : "border-l-[#A35232]"
                  } rounded-md p-3 space-y-2`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A35232]">
                      {rec.category}
                    </span>
                    {rec.delegatedTo && (
                      <span className="text-[10px] font-semibold text-[#2F6F4E]">
                        Delegada → {rec.delegatedTo}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-[#231B18] leading-snug">
                    {rec.whatHappens}
                  </p>

                  {showDetail && (
                    <div className="text-[11px] text-[#4A433E] space-y-1 pt-1 border-t border-[#EDE7DF]">
                      <p>
                        <strong className="text-[#231B18]">Por qué importa:</strong>{" "}
                        {rec.whyImportant}
                      </p>
                      <p>
                        <strong className="text-[#231B18]">Sugerencia:</strong>{" "}
                        {rec.recommendedAction}
                      </p>
                    </div>
                  )}

                  {isDelegating && (
                    <div className="pt-1.5 border-t border-[#EDE7DF] flex flex-wrap gap-1">
                      {teamDelegates.length ? (
                        teamDelegates.map((person) => (
                          <button
                            key={person}
                            type="button"
                            onClick={() => {
                              onDelegateRecommendation(rec, person);
                              setDelegatingId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-[#FAF7F3] hover:bg-[#A35232] hover:text-white border border-[#D5CCC2] text-[10.5px] font-medium text-[#231B18] transition-colors"
                          >
                            {person}
                          </button>
                        ))
                      ) : (
                        <p className="text-[11px] text-[#6E655E]">
                          No hay personas registradas para delegar.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onResolveNow(rec)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#A35232] hover:bg-[#8B4522] text-white text-[10.5px] font-semibold transition-colors"
                    >
                      <Play className="w-2.5 h-2.5" />
                      Resolver ahora
                    </button>

                    <button 
                      type="button"
                      onClick={() =>
                        setExpandedDetailId(showDetail ? null : rec.id)
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FAF7F3] hover:bg-[#EDE7DF] border border-[#E5DFD7] text-[#231B18] text-[10.5px] font-medium transition-colors"
                    >
                      <Eye className="w-2.5 h-2.5" />
                      {showDetail ? "Menos" : "Detalles"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSnoozeRecommendation(rec.id)}
                      className="p-1 rounded bg-[#FAF7F3] hover:bg-[#EDE7DF] border border-[#E5DFD7] text-[#6E655E]"
                      title="Recordar después"
                    >
                      <BellOff className="w-3 h-3" />
                    </button>

                    {canDelegate && (
                      <button
                        type="button"
                        onClick={() =>
                          setDelegatingId(isDelegating ? null : rec.id)
                        }
                        className="p-1 rounded bg-[#FAF7F3] hover:bg-[#231B18] hover:text-white border border-[#E5DFD7] text-[#231B18] transition-colors"
                        title="Delegar"
                      >
                        <UserPlus className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Próximos vencimientos */}
        {reminders.length > 0 && (
          <div className="pt-2 border-t border-[#E5DFD7] space-y-2">
            <h4 className="text-[10.5px] font-bold uppercase tracking-wider text-[#6E655E] flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[#A35232]" />
              Próximos vencimientos
            </h4>
            <div className="space-y-1.5">
              {reminders.map((rem) => (
                <button
                  key={rem.id}
                  type="button"
                  onClick={() =>
                    onResolveNow({
                      resolvePrompt: `Ayúdame a gestionar el vencimiento: ${rem.title} (${rem.date}).`,
                    })
                  }
                  className="w-full text-left px-2.5 py-2 rounded-md bg-[#FAF7F3] hover:bg-[#F3ECE3] border border-[#E5DFD7] transition-colors"
                >
                  <p className="text-[11.5px] font-semibold text-[#231B18] leading-snug">
                    {rem.title}
                  </p>
                  <p className="text-[10px] text-[#A35232] font-semibold mt-0.5">
                    {rem.date}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
