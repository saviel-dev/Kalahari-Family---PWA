import React, { useState, useEffect } from "react";
import { X, Check, Calendar, DollarSign, ListTodo, AlertCircle } from "lucide-react";

export default function ActionModal({ isOpen, onClose, type = "task", onSave, initialData = {} }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (type === "task") {
        setFormData({
          title: initialData.title || "",
          description: initialData.description || "",
          dueDate: initialData.dueDate || "Hoy, 18:00",
          priority: initialData.priority || "medium",
          project: initialData.project || "General",
        });
      } else if (type === "event") {
        setFormData({
          title: initialData.title || "",
          date: initialData.date || "Mañana",
          time: initialData.time || "10:00 AM",
          location: initialData.location || "Sede Principal",
          participants: initialData.participants || "Familia Kalahari",
          coordinator: initialData.coordinator || "Carlos Morales",
        });
      } else if (type === "fund") {
        setFormData({
          title: initialData.title || "",
          reason: initialData.reason || "",
          amount: initialData.amount || "",
          urgency: initialData.urgency || "medium",
        });
      }
    }
  }, [isOpen, type, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(type, formData);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs modal-backdrop-animate"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[420px] bg-white rounded-xl shadow-lg border border-slate-200 p-5 z-10 modal-content-animate">
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              {type === "task" && <ListTodo className="w-4 h-4" />}
              {type === "event" && <Calendar className="w-4 h-4" />}
              {type === "fund" && <DollarSign className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {type === "task" && "Registrar nueva tarea"}
                {type === "event" && "Organizar nuevo evento"}
                {type === "fund" && "Solicitar fondos / compras"}
              </h3>
              <p className="text-[11px] text-slate-500">
                Completa los datos para registrar la actividad
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {type === "task" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre de la tarea *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Inspeccionar generador"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Descripción
                </label>
                <textarea
                  rows="2"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detalles sobre lo que se debe hacer..."
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fecha límite
                  </label>
                  <input
                    type="text"
                    value={formData.dueDate || ""}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    placeholder="Hoy, 18:00"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Prioridad
                  </label>
                  <select
                    value={formData.priority || "medium"}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  >
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proyecto relacionado
                </label>
                <input
                  type="text"
                  value={formData.project || ""}
                  onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                  placeholder="Ej: Finca Norte / Hogar"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            </>
          )}

          {type === "event" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre del evento *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Salida médica familiar"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fecha
                  </label>
                  <input
                    type="text"
                    value={formData.date || ""}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    placeholder="Viernes 21 Nov"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hora
                  </label>
                  <input
                    type="text"
                    value={formData.time || ""}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    placeholder="10:00 AM"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ubicación
                </label>
                <input
                  type="text"
                  value={formData.location || ""}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ej: Centro Médico / Ciudad"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Participantes
                </label>
                <input
                  type="text"
                  value={formData.participants || ""}
                  onChange={(e) => setFormData({ ...formData, participants: e.target.value })}
                  placeholder="Ej: Sofía M., Carlos M."
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            </>
          )}

          {type === "fund" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Concepto / Título *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Repuestos generador solar"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monto estimado ($) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.amount || ""}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="$450.00"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Urgencia
                  </label>
                  <select
                    value={formData.urgency || "medium"}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  >
                    <option value="low">Baja / Planificada</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta / Crítica</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Justificación / Motivo
                </label>
                <textarea
                  rows="2"
                  value={formData.reason || ""}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Explica la necesidad y destino de los fondos..."
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 resize-none"
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-2xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Confirmar y Guardar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}