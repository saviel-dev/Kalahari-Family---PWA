import React, { useState } from "react";
import { Calendar, MapPin, Users, Plus, Check, Menu } from "lucide-react";

export default function EventsView({
  events,
  onToggleAttendance,
  onNewEvent,
  onOpenMobileSidebar,
}) {
  const [filter, setFilter] = useState("all");

  const filtered = events.filter((e) => {
    if (filter === "confirmed") return e.status === "confirmed";
    if (filter === "pending") return e.status !== "confirmed";
    return true;
  });

  const confirmed = events.filter((e) => e.status === "confirmed").length;

  return (
    <main className="flex-1 w-full px-6 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-5">
      {/* Barra móvil */}
      <div className="flex md:hidden items-center gap-3 mb-2">
        <button
          onClick={onOpenMobileSidebar}
          className="p-1.5 rounded-md text-[#44403C] hover:bg-[#F5EFE7] transition-colors"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="headline-font text-lg font-semibold text-[#8B4522]">
          Kalahari
        </span>
      </div>

      {/* Encabezado */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DD]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#F5E8DF] border border-[#DDD5CA] flex items-center justify-center">
            <Calendar className="w-4 h-4 text-[#8B4522]" />
          </div>
          <div>
            <h1 className="headline-font text-[22px] font-medium text-[#1C1917] tracking-tight">
              Calendar
            </h1>
            <p className="text-[13px] text-[#78716C]">
              Próximos eventos y actividades
            </p>
          </div>
        </div>
        <button
          onClick={onNewEvent}
          className="flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium bg-[#8B4522] hover:bg-[#7A3B1C] text-white rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Agendar evento
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Total",
            value: events.length,
            cls: "text-[#1C1917] bg-[#F5EFE7] border-[#E8E3DD]",
          },
          {
            label: "Confirmados",
            value: confirmed,
            cls: "text-emerald-700 bg-emerald-50 border-emerald-200",
          },
          {
            label: "Por confirmar",
            value: events.length - confirmed,
            cls: "text-amber-700 bg-amber-50 border-amber-200",
          },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border p-3 ${s.cls}`}>
            <p className="text-xl font-bold leading-none">{s.value}</p>
            <p className="text-[11px] font-medium mt-1 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-1 bg-[#EDE7DE] p-0.5 rounded-lg w-fit text-[12px]">
        {[
          { key: "all", label: "Todos" },
          { key: "confirmed", label: "Confirmados" },
          { key: "pending", label: "Por confirmar" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-md transition-all ${filter === f.key
                ? "bg-white font-semibold text-[#1C1917] shadow-sm"
                : "text-[#78716C] hover:text-[#44403C]"
              }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-14 text-center bg-white border border-[#E8E3DD] rounded-2xl">
            <Calendar className="w-9 h-9 text-[#DDD5CA] mx-auto mb-2" />
            <p className="text-[13px] text-[#A8A29E]">
              No hay eventos en esta categoría.
            </p>
          </div>
        ) : (
          filtered.map((evt) => (
            <div
              key={evt.id}
              className="bg-white border border-[#E8E3DD] rounded-2xl p-4 hover:border-[#C8BFB5] hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-[13px] font-semibold text-[#1C1917]">
                    {evt.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[12px] mt-1">
                    <span className="font-medium text-[#8B4522]">
                      {evt.date}
                    </span>
                    <span className="text-[#C8BFB5]">•</span>
                    <span className="text-[#78716C]">{evt.time}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleAttendance(evt.id)}
                  className={`flex items-center gap-1 text-[12px] font-medium px-3 py-1 rounded-lg transition-colors flex-shrink-0 border ${evt.status === "confirmed"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-[#F5EFE7] text-[#44403C] border-[#E8E3DD] hover:border-[#8B4522] hover:text-[#8B4522]"
                    }`}
                >
                  {evt.status === "confirmed" && <Check className="w-3 h-3" />}
                  {evt.status === "confirmed" ? "Asistiré" : "Confirmar"}
                </button>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#EDE7DE] flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-[#78716C]">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#A8A29E]" />
                  {evt.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-3 h-3 text-[#A8A29E]" />
                  {Array.isArray(evt.participants)
                    ? evt.participants.join(", ")
                    : evt.participants}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
