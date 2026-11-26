import React, { useState } from "react";
import {
  Plus,
  Check,
  Clock,
  AlertCircle,
  Trash2,
  CheckCircle2,
  Circle,
  ChevronDown,
  CheckSquare,
} from "lucide-react";

export default function TasksSection({
  tasks,
  onToggleTask,
  onDeleteTask,
  onNewTask,
  isExpanded = true,
  onToggleExpand,
}) {
  const [filter, setFilter] = useState("all"); // "all" | "pending" | "completed"
  const [localExpanded, setLocalExpanded] = useState(isExpanded);

  const expanded = onToggleExpand ? isExpanded : localExpanded;
  const toggle = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setLocalExpanded(!localExpanded);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "pending") return t.status === "pending";
    if (filter === "completed") return t.status === "completed";
    return true;
  });

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Alta
          </span>
        );
      case "medium":
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            Media
          </span>
        );
      default:
        return (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            Baja
          </span>
        );
    }
  };

  const pendingCount = tasks.filter((t) => t.status === "pending").length;

  return (
    <div
      id="section-tasks"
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
            <CheckSquare className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider truncate">
              Mis tareas
            </h3>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {pendingCount}
            </span>
          </div>
        </button>

        {/* Acciones del encabezado */}
        <div className="flex items-center gap-2">
          {expanded && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px]">
              <button
                onClick={() => setFilter("all")}
                className={`px-1.5 py-0.5 rounded ${
                  filter === "all"
                    ? "bg-white font-semibold text-slate-900 shadow-2xs"
                    : "text-slate-500"
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => setFilter("pending")}
                className={`px-1.5 py-0.5 rounded ${
                  filter === "pending"
                    ? "bg-white font-semibold text-slate-900 shadow-2xs"
                    : "text-slate-500"
                }`}
              >
                Pendientes
              </button>
              <button
                onClick={() => setFilter("completed")}
                className={`px-1.5 py-0.5 rounded ${
                  filter === "completed"
                    ? "bg-white font-semibold text-slate-900 shadow-2xs"
                    : "text-slate-500"
                }`}
              >
                Hechas
              </button>
            </div>
          )}

          <button
            onClick={onNewTask}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nueva tarea</span>
          </button>
        </div>
      </div>

      {/* Contenido Desplegable */}
      {expanded && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1 border-t border-slate-100 animate-fade-in">
          {/* Selector de filtro en pantallas pequeñas */}
          <div className="flex sm:hidden items-center justify-between gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px] mb-2">
            <button
              onClick={() => setFilter("all")}
              className={`flex-1 py-1 rounded text-center ${
                filter === "all"
                  ? "bg-white font-semibold text-slate-900 shadow-2xs"
                  : "text-slate-500"
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`flex-1 py-1 rounded text-center ${
                filter === "pending"
                  ? "bg-white font-semibold text-slate-900 shadow-2xs"
                  : "text-slate-500"
              }`}
            >
              Pendientes
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`flex-1 py-1 rounded text-center ${
                filter === "completed"
                  ? "bg-white font-semibold text-slate-900 shadow-2xs"
                  : "text-slate-500"
              }`}
            >
              Hechas
            </button>
          </div>

          <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
            {filteredTasks.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No hay tareas en esta categoría.
              </div>
            ) : (
              filteredTasks.map((task) => {
                const isDone = task.status === "completed";

                return (
                  <div
                    key={task.id}
                    className={`group flex items-start gap-2.5 p-2 rounded-lg border transition-all ${
                      isDone
                        ? "bg-slate-50/60 border-slate-100 opacity-60"
                        : "bg-white border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    {/* Checkbox interactivo */}
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className={`mt-0.5 flex-shrink-0 transition-colors ${
                        isDone
                          ? "text-emerald-600"
                          : "text-slate-300 hover:text-blue-600"
                      }`}
                      aria-label={
                        isDone ? "Marcar pendiente" : "Marcar completada"
                      }
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 fill-emerald-50 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>

                    {/* Contenido de la tarea */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs font-medium truncate ${
                            isDone
                              ? "line-through text-slate-400"
                              : "text-slate-800"
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {getPriorityBadge(task.priority)}
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {task.description}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {task.dueDate}
                        </span>
                        {task.project && (
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded text-[10px]">
                            {task.project}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Acción eliminar */}
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-all rounded"
                      title="Eliminar tarea"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
