import React from "react";
import {
  ArrowLeft,
  Users,
  FolderKanban,
  CheckSquare,
  AlertOctagon,
  Wrench,
  Calendar,
  Plus,
  CheckCircle2,
  Circle,
  Check,
  MapPin,
  Clock,
} from "lucide-react";

/**
 * Espacio de trabajo individual de un departamento — Paleta Kalahari.
 */
export default function DepartmentWorkspace({
  department,
  tasks = [],
  projects = [],
  issues = [],
  maintenance = [],
  events = [],
  onBack,
  onNewInDepartment,
  onToggleTask,
  onAdvanceProject,
  onResolveIssue,
  onCycleMaintenanceStatus,
}) {
  const deptTasks = tasks.filter((t) => t.department === department.name);
  const deptProjects = projects.filter((p) => p.department === department.name);
  const deptIssues = issues.filter((i) => i.department === department.name);
  const deptMaintenance = maintenance.filter((m) => m.department === department.name);
  const deptEvents = events.filter((e) => e.department === department.name);

  return (
    <div className="space-y-4 text-[#231B18]">
      {/* Cabecera */}
      <div className="bg-white border border-[#E5DFD7] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A35232] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver a Gestión
            </button>
            <h2 className="headline-font text-xl font-bold text-[#231B18]">
              {department.name}
            </h2>
            <p className="text-xs text-[#6E655E] mt-0.5 flex items-center gap-3">
              <span>Responsable: <strong className="text-[#231B18]">{department.manager}</strong></span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {department.membersCount} integrantes
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNewInDepartment("task", department.name)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Tarea
            </button>
            <button
              type="button"
              onClick={() => onNewInDepartment("project", department.name)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#231B18] hover:bg-[#3D2B1F] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Proyecto
            </button>
          </div>
        </div>

        {department.members && department.members.length > 0 && (
          <div className="mt-3 pt-3 border-t border-[#EDE7DF] flex flex-wrap gap-1.5">
            {department.members.map((m, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-[#FAF7F3] border border-[#E5DFD7] text-[#4A433E] text-[11px] font-medium"
              >
                {m}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Grid operativo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-[#E5DFD7] rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E655E] pb-2 mb-3 border-b border-[#EDE7DF] flex items-center gap-1.5">
            <FolderKanban className="w-3.5 h-3.5 text-[#2F6F4E]" />
            Proyectos ({deptProjects.length})
          </h3>
          {deptProjects.length === 0 ? (
            <p className="text-xs text-[#6E655E] py-4 text-center">Sin proyectos.</p>
          ) : (
            <div className="space-y-2.5">
              {deptProjects.map((prj) => (
                <div key={prj.id} className="border border-[#E5DFD7] rounded-lg p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#231B18]">{prj.name}</p>
                      <p className="text-[11px] text-[#6E655E]">
                        Líder: <strong>{prj.leader}</strong> • {prj.dueDate}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#231B18] text-white text-[10px] font-bold uppercase">
                      {prj.progress}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-[#F3ECE3] rounded-sm overflow-hidden">
                      <div className="h-full bg-[#A35232]" style={{ width: `${prj.progress}%` }} />
                    </div>
                    {prj.progress < 100 && (
                      <button
                        type="button"
                        onClick={() => onAdvanceProject(prj.id)}
                        className="px-2 py-0.5 rounded bg-[#A35232] text-white text-[10px] font-semibold"
                      >
                        +10%
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E5DFD7] rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E655E] pb-2 mb-3 border-b border-[#EDE7DF] flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-[#A35232]" />
            Tareas ({deptTasks.length})
          </h3>
          {deptTasks.length === 0 ? (
            <p className="text-xs text-[#6E655E] py-4 text-center">Sin tareas.</p>
          ) : (
            <div className="divide-y divide-[#EDE7DF]">
              {deptTasks.map((t) => {
                const done = t.status === "completed";
                return (
                  <div key={t.id} className="py-2 flex items-start gap-2.5">
                    <button type="button" onClick={() => onToggleTask(t.id)} className="mt-0.5">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2F6F4E]" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#A8A29E] hover:text-[#A35232]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold ${done ? "line-through text-[#8C837A]" : "text-[#231B18]"}`}>
                        {t.title}
                      </p>
                      <p className="text-[11px] text-[#6E655E]">{t.assignedTo} • {t.dueDate}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E5DFD7] rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#B91C1C] pb-2 mb-3 border-b border-[#EDE7DF] flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5 text-[#B91C1C]" />
            Incidencias ({deptIssues.length})
          </h3>
          {deptIssues.length === 0 ? (
            <p className="text-xs text-[#6E655E] py-4 text-center">Sin incidencias.</p>
          ) : (
            <div className="space-y-2">
              {deptIssues.map((iss) => (
                <div key={iss.id} className="border border-[#E5DFD7] border-l-4 border-l-[#B91C1C] rounded-lg p-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#231B18]">{iss.title}</p>
                    <p className="text-[11px] text-[#6E655E] mt-0.5">{iss.lastUpdate}</p>
                  </div>
                  {iss.status === "open" && (
                    <button
                      type="button"
                      onClick={() => onResolveIssue(iss.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#2F6F4E] text-white text-[11px] font-semibold flex-shrink-0"
                    >
                      <Check className="w-3 h-3" />
                      Resolver
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E5DFD7] rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E655E] pb-2 mb-2 border-b border-[#EDE7DF] flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-[#B45309]" />
              Mantenimiento ({deptMaintenance.length})
            </h3>
            {deptMaintenance.length === 0 ? (
              <p className="text-xs text-[#6E655E] py-2">Sin reportes.</p>
            ) : (
              <div className="space-y-2">
                {deptMaintenance.map((m) => (
                  <div key={m.id} className="border border-[#E5DFD7] rounded-lg p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#231B18] truncate">{m.problem}</p>
                      <p className="text-[11px] text-[#6E655E] flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {m.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCycleMaintenanceStatus(m.id)}
                      className={`px-2 py-1 rounded text-[10px] font-bold uppercase text-white flex-shrink-0 ${
                        m.status === "resuelta" ? "bg-[#2F6F4E]" : m.status === "en_proceso" ? "bg-[#B45309]" : "bg-[#A35232]"
                      }`}
                    >
                      {m.status.replace("_", " ")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E655E] pb-2 mb-2 border-b border-[#EDE7DF] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#231B18]" />
              Eventos ({deptEvents.length})
            </h3>
            {deptEvents.length === 0 ? (
              <p className="text-xs text-[#6E655E] py-2">Sin eventos.</p>
            ) : (
              <div className="space-y-2">
                {deptEvents.map((ev) => (
                  <div key={ev.id} className="border border-[#E5DFD7] rounded-lg p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#231B18] truncate">{ev.title}</p>
                      <p className="text-[11px] text-[#6E655E] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {ev.date} • {ev.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
