import React, { useState } from "react";
import { CheckSquare, Plus, Clock, Trash2, CheckCircle2, Circle, Menu } from "lucide-react";

export default function TasksView({ tasks, onToggleTask, onDeleteTask, onNewTask, onOpenMobileSidebar }) {
  const [filter, setFilter] = useState("all");

  const filtered = tasks.filter((t) => {
    if (filter === "pending") return t.status === "pending";
    if (filter === "completed") return t.status === "completed";
    if (filter === "high") return t.priority === "high" && t.status === "pending";
    return true;
  });

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    completed: tasks.filter((t) => t.status === "completed").length,
    high: tasks.filter((t) => t.priority === "high" && t.status === "pending").length,
  };

  const getPriorityBadge = (p) => {
    const map = {
      high: "bg-rose-50 text-rose-700 border-rose-200",
      medium: "bg-amber-50 text-amber-700 border-amber-200",
    };
    const labels = { high: "Alta", medium: "Media", low: "Baja" };
    return (
      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${map[p] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
        {labels[p] || "Baja"}
      </span>
    );
  };

  return (
    <main className="flex-1 w-full px-6 sm:px-8 lg:px-10 py-6 sm:py-8 space-y-5">
      {/* Mobile header */}
      <div className="flex md:hidden items-center gap-3 mb-2">
        <button onClick={onOpenMobileSidebar} className="p-1.5 rounded-md text-[#44403C] hover:bg-[#F5EFE7]">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Encabezado */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DD]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#F5E8DF] border border-[#DDD5CA] flex items-center justify-center">
            <CheckSquare className="w-4 h-4 text-[#8B4522]" />
          </div>
          <div>
            <h1 className="headline-font text-[22px] font-medium text-[#1C1917] tracking-tight">Tasks</h1>
            <p className="text-[13px] text-[#78716C]">Tareas asignadas a ti</p>
          </div>
        </div>
        <button
          onClick={onNewTask}
          className="flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium bg-[#8B4522] hover:bg-[#7A3B1C] text-white rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Nueva tarea
        </button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: stats.total, cls: "text-[#1C1917] bg-[#F5EFE7] border-[#E8E3DD]" },
          { label: "Pendientes", value: stats.pending, cls: "text-[#8B4522] bg-[#F5E8DF] border-[#DDD5CA]" },
          { label: "Completadas", value: stats.completed, cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
          { label: "Urgentes", value: stats.high, cls: "text-rose-700 bg-rose-50 border-rose-200" },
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
          { key: "all", label: "Todas" },
          { key: "pending", label: "Pendientes" },
          { key: "completed", label: "Completadas" },
          { key: "high", label: "Urgentes" },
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
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="py-14 text-center bg-white border border-[#E8E3DD] rounded-2xl">
            <CheckCircle2 className="w-9 h-9 text-[#DDD5CA] mx-auto mb-2" />
            <p className="text-[13px] text-[#A8A29E]">No hay tareas en esta categoría.</p>
          </div>
        ) : (
          filtered.map((task) => {
            const done = task.status === "completed";
            return (
              <div
                key={task.id}
                className={`group flex items-start gap-3 p-3.5 rounded-xl border transition-all ${done
                    ? "bg-[#F9F7F4] border-[#EDE7DE] opacity-60"
                    : "bg-white border-[#E8E3DD] hover:border-[#C8BFB5] hover:shadow-sm"
                  }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className={`mt-0.5 flex-shrink-0 ${done ? "text-emerald-600" : "text-[#C8BFB5] hover:text-[#8B4522]"}`}
                >
                  {done
                    ? <CheckCircle2 className="w-4 h-4 fill-emerald-50" />
                    : <Circle className="w-4 h-4" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-[13px] font-medium ${done ? "line-through text-[#A8A29E]" : "text-[#1C1917]"}`}>
                      {task.title}
                    </p>
                    <div className="flex-shrink-0">{getPriorityBadge(task.priority)}</div>
                  </div>
                  <p className="text-[12px] text-[#78716C] mt-0.5 line-clamp-1">{task.description}</p>
                  <div className="flex items-center gap-3 text-[11px] text-[#A8A29E] mt-1.5">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{task.dueDate}</span>
                    {task.project && <span className="bg-[#F5EFE7] text-[#78716C] px-1.5 py-0.5 rounded">{task.project}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-[#C8BFB5] hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </main>
  );
}
