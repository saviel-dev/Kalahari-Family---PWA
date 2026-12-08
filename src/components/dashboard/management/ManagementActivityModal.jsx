import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  CheckSquare,
  FolderKanban,
  AlertOctagon,
  Wrench,
  Calendar,
  DollarSign,
  Building2,
  ArrowLeft,
} from "lucide-react";
import { EVENT_CATEGORIES } from "../../../data/dashboardData";

const ACTIVITY_TYPES = [
  { id: "task", label: "Tarea", desc: "Acción breve y concreta", icon: CheckSquare, accent: "bg-[#A35232]" },
  { id: "project", label: "Proyecto", desc: "1 líder y colaboradores", icon: FolderKanban, accent: "bg-[#2F6F4E]" },
  { id: "issue", label: "Incidencia crítica", desc: "Problema prioritario", icon: AlertOctagon, accent: "bg-[#B91C1C]" },
  { id: "maintenance", label: "Mantenimiento", desc: "Avería en instalaciones", icon: Wrench, accent: "bg-[#B45309]" },
  { id: "event", label: "Evento", desc: "Salida, cita o reunión", icon: Calendar, accent: "bg-[#231B18]" },
  { id: "fund", label: "Solicitud de fondos", desc: "Presupuesto por aprobar", icon: DollarSign, accent: "bg-[#A35232]" },
  { id: "department", label: "Nuevo departamento", desc: "Área operativa y equipo", icon: Building2, accent: "bg-[#2F6F4E]" },
];

export default function ManagementActivityModal({
  isOpen,
  initialType = null,
  defaultDepartment = "",
  departments = [],
  currentUserName = "",
  onClose,
  onSave,
}) {
  const [selectedType, setSelectedType] = useState(initialType);
  const [form, setForm] = useState({});

  const defaultDeptName =
    defaultDepartment || departments[0]?.name || "";

  useEffect(() => {
    if (!isOpen) return;
    setSelectedType(initialType);
    resetFormForType(initialType || "task", defaultDeptName);
  }, [isOpen, initialType, defaultDeptName]);

  const resetFormForType = (type, deptName) => {
    switch (type) {
      case "task":
        setForm({ title: "", description: "", assignedTo: currentUserName, department: deptName, dueDate: "", priority: "medium" });
        break;
      case "project":
        setForm({ name: "", description: "", leader: currentUserName, collaborators: "", department: deptName, dueDate: "", priority: "medium", status: "activo" });
        break;
      case "issue":
        setForm({ title: "", description: "", responsible: currentUserName, department: deptName, nextReview: "", nextAction: "", priority: "high" });
        break;
      case "maintenance":
        setForm({ problem: "", location: "", requester: currentUserName, assignedTo: "", department: deptName, priority: "medium" });
        break;
      case "event":
        setForm({ title: "", category: EVENT_CATEGORIES[0], department: deptName, date: "", time: "", location: "", participants: "", coordinator: currentUserName });
        break;
      case "fund":
        setForm({ title: "", amount: "", department: deptName, urgency: "medium" });
        break;
      case "department":
        setForm({ name: "", manager: currentUserName, members: currentUserName });
        break;
      default:
        setForm({});
    }
  };

  if (!isOpen) return null;

  const handleChooseType = (typeId) => {
    setSelectedType(typeId);
    resetFormForType(typeId, defaultDeptName);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedType) return;
    onSave(selectedType, form);
    onClose();
  };

  const activeMeta = ACTIVITY_TYPES.find((t) => t.id === selectedType);
  const inputClass =
    "w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#DDD5CB] rounded-md text-[#231B18] placeholder:text-[#8C837A] focus:outline-none focus:bg-white focus:border-[#A35232]";
  const labelClass = "block text-[11px] font-semibold text-[#231B18] mb-1";

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-[#231B18]/45" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-[480px] bg-white border border-[#DDD5CB] rounded-xl z-10 overflow-hidden">
        <div className="bg-[#231B18] text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {selectedType && !initialType && (
              <button
                type="button"
                onClick={() => setSelectedType(null)}
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-white"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h3 className="headline-font text-base font-bold leading-tight truncate">
                {selectedType ? activeMeta?.label : "Nueva actividad"}
              </h3>
              <p className="text-[11px] text-[#C8BFB5] mt-0.5 truncate">
                {selectedType ? activeMeta?.desc : "Selecciona qué deseas registrar"}
              </p>
            </div>
          </div>

          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-white/15 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {!selectedType ? (
          <div className="p-4 bg-[#FAF7F3] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ACTIVITY_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChooseType(item.id)}
                  className="bg-white border border-[#E5DFD7] hover:border-[#A35232] rounded-lg p-3 flex items-start gap-2.5 text-left transition-colors group"
                >
                  <div className={`w-8 h-8 rounded-md ${item.accent} text-white flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#231B18] group-hover:text-[#A35232]">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#6E655E] mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3 bg-white">
            {selectedType === "task" && (
              <>
                <div>
                  <label className={labelClass}>Nombre de la tarea *</label>
                  <input type="text" required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nombre de la tarea" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Descripción breve</label>
                  <input type="text" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Departamento</label>
                    <select value={form.department || defaultDeptName} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
                      <option value="">Sin departamento</option>
                      {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Responsable *</label>
                    <input type="text" required value={form.assignedTo || ""} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Fecha límite</label>
                    <input type="text" value={form.dueDate || ""} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Prioridad</label>
                    <select value={form.priority || "medium"} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputClass}>
                      <option value="high">Alta</option>
                      <option value="medium">Media</option>
                      <option value="low">Baja</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {selectedType === "project" && (
              <>
                <div>
                  <label className={labelClass}>Nombre del proyecto *</label>
                  <input type="text" required value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del proyecto" className={inputClass} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Líder principal (1) *</label>
                    <input type="text" required value={form.leader || ""} onChange={(e) => setForm({ ...form, leader: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Departamento</label>
                    <select value={form.department || defaultDeptName} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
                      <option value="">Sin departamento</option>
                      {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Colaboradores (separados por coma)</label>
                  <input type="text" value={form.collaborators || ""} onChange={(e) => setForm({ ...form, collaborators: e.target.value })} placeholder="Añadir colaboradores" className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Fecha límite *</label>
                    <input type="text" required value={form.dueDate || ""} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Prioridad</label>
                    <select value={form.priority || "medium"} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputClass}>
                      <option value="high">Alta</option>
                      <option value="medium">Media</option>
                      <option value="low">Baja</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {selectedType === "issue" && (
              <>
                <div>
                  <label className={labelClass}>Problema crítico *</label>
                  <input type="text" required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Descripción *</label>
                  <textarea rows="2" required value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputClass} resize-none`} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Departamento</label>
                    <select value={form.department || defaultDeptName} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
                      <option value="">Sin departamento</option>
                      {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Responsable *</label>
                    <input type="text" required value={form.responsible || ""} onChange={(e) => setForm({ ...form, responsible: e.target.value })} className={inputClass} />
                  </div>
                </div>
              </>
            )}

            {selectedType === "maintenance" && (
              <>
                <div>
                  <label className={labelClass}>Problema reportado *</label>
                  <input type="text" required value={form.problem || ""} onChange={(e) => setForm({ ...form, problem: e.target.value })} className={inputClass} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Ubicación *</label>
                    <input type="text" required value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Asignado a *</label>
                    <input type="text" required value={form.assignedTo || ""} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Departamento</label>
                    <select value={form.department || defaultDeptName} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
                      <option value="">Sin departamento</option>
                      {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Prioridad</label>
                    <select value={form.priority || "medium"} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputClass}>
                      <option value="high">Alta</option>
                      <option value="medium">Media</option>
                      <option value="low">Baja</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {selectedType === "event" && (
              <>
                <div>
                  <label className={labelClass}>Nombre del evento *</label>
                  <input type="text" required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Categoría</label>
                    <select value={form.category || EVENT_CATEGORIES[0]} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                      {EVENT_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Fecha *</label>
                    <input type="text" required value={form.date || ""} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Hora</label>
                    <input type="text" value={form.time || ""} onChange={(e) => setForm({ ...form, time: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Ubicación</label>
                    <input type="text" value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} />
                  </div>
                </div>
              </>
            )}

            {selectedType === "fund" && (
              <>
                <div>
                  <label className={labelClass}>Concepto *</label>
                  <input type="text" required value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Importe *</label>
                    <input type="text" required value={form.amount || ""} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Importe solicitado" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Departamento</label>
                    <select value={form.department || defaultDeptName} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass}>
                      <option value="">Sin departamento</option>
                      {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {selectedType === "department" && (
              <>
                <div>
                  <label className={labelClass}>Nombre del departamento *</label>
                  <input type="text" required value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Responsable *</label>
                  <input type="text" required value={form.manager || ""} onChange={(e) => setForm({ ...form, manager: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Integrantes (separados por coma)</label>
                  <input type="text" value={form.members || ""} onChange={(e) => setForm({ ...form, members: e.target.value })} className={inputClass} />
                </div>
              </>
            )}

            <div className="pt-3 border-t border-[#EDE7DF] flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs font-medium text-[#4A433E] hover:bg-[#FAF7F3] rounded-md">
                Cancelar
              </button>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#A35232] hover:bg-[#8B4522] rounded-md">
                <Check className="w-3.5 h-3.5" />
                Guardar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
