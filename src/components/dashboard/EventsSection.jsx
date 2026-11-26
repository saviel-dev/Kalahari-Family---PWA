import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  Users,
  Plus,
  Check,
  Clock,
  ChevronDown,
} from "lucide-react";

export default function EventsSection({
  events,
  onToggleAttendance,
  onNewEvent,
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
      id="section-events"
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
            <Calendar className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
              Próximos eventos
            </h3>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {events.length}
            </span>
          </div>
        </button>

        <button
          onClick={onNewEvent}
          className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors flex-shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Agendar evento</span>
        </button>
      </div>

      {/* Contenido Desplegable */}
      {expanded && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 border-t border-slate-100 animate-fade-in">
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {events.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No hay eventos programados.
              </div>
            ) : (
              events.map((evt) => (
                <div
                  key={evt.id}
                  className="p-2.5 rounded-lg border border-slate-200/80 bg-white hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 leading-tight">
                        {evt.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[11px] text-indigo-600 font-medium mt-0.5">
                        <span>{evt.date}</span>
                        <span>•</span>
                        <span className="text-slate-500 font-normal">
                          {evt.time}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleAttendance(evt.id)}
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded transition-colors ${
                        evt.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {evt.status === "confirmed" ? "✓ Asistiré" : "Confirmar"}
                    </button>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {evt.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" />
                      {Array.isArray(evt.participants)
                        ? evt.participants.join(", ")
                        : evt.participants}
                    </span>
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
