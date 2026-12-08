import React, { useState } from "react";
import { Check, X, Pencil, ArrowUpRight, ShieldCheck, AlertTriangle } from "lucide-react";

/**
 * Tarjeta de acción preparada por Kalahari Coach — Flat Design con paleta Kalahari.
 */
export default function CoachActionCard({
  confirmation,
  onConfirm,
  onCancel,
  onNavigate,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDetails, setEditedDetails] = useState(confirmation.details || []);
  const [editedPayload, setEditedPayload] = useState(confirmation.payload || {});

  const handleFieldChange = (index, fieldKey, newValue) => {
    setEditedDetails((prev) =>
      prev.map((item, i) => (i === index ? { ...item, value: newValue } : item))
    );
    if (fieldKey) {
      setEditedPayload((prev) => ({ ...prev, [fieldKey]: newValue }));
    }
  };

  const handleConfirmClick = () => {
    setIsEditing(false);
    onConfirm({
      ...confirmation,
      details: editedDetails,
      payload: editedPayload,
    });
  };

  const statusBorder =
    confirmation.status === "confirmed"
      ? "border-l-[#2F6F4E]"
      : confirmation.status === "cancelled"
      ? "border-l-[#A8A29E]"
      : "border-l-[#A35232]";

  return (
    <div
      className={`mt-3 bg-white border border-[#DDD5CB] border-l-4 ${statusBorder} rounded-md overflow-hidden text-[#231B18]`}
    >
      {/* Cabecera */}
      <div className="px-3.5 py-2 bg-[#FAF7F3] border-b border-[#E5DFD7] flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#231B18]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#A35232]" />
          {confirmation.typeLabel}
        </span>

        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white ${
            confirmation.status === "confirmed"
              ? "bg-[#2F6F4E]"
              : confirmation.status === "cancelled"
              ? "bg-[#78716C]"
              : "bg-[#A35232]"
          }`}
        >
          {confirmation.status === "confirmed"
            ? "Registrado"
            : confirmation.status === "cancelled"
            ? "Cancelada"
            : "Por confirmar"}
        </span>
      </div>

      {/* Datos */}
      <div className="p-3.5 space-y-1.5 text-xs">
        {confirmation.duplicateWarning && confirmation.status === "pending" && (
          <div
            role="alert"
            className="mb-2 flex items-start gap-2 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-2.5 py-2 text-[11px] font-medium text-[#92400E]"
          >
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#B45309]" />
            <span>{confirmation.duplicateWarning}</span>
          </div>
        )}
        {editedDetails.map((d, index) => (
          <div
            key={index}
            className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 items-center"
          >
            <span className="text-[11px] text-[#6E655E]">{d.label}</span>
            <div className="sm:col-span-2">
              {isEditing && d.editable !== false ? (
                <input
                  type="text"
                  value={d.value}
                  onChange={(e) =>
                    handleFieldChange(index, d.fieldKey, e.target.value)
                  }
                  className="w-full px-2 py-1 text-xs bg-white border border-[#A35232] rounded text-[#231B18] focus:outline-none"
                />
              ) : (
                <span className="font-semibold text-[#231B18] break-words">
                  {d.value}
                </span>
              )}
            </div>
          </div>
        ))}

        {confirmation.workflowSteps && (
          <p className="pt-2 mt-2 border-t border-[#EDE7DF] text-[11px] text-[#6E655E]">
            <strong className="text-[#231B18]">Flujo:</strong>{" "}
            {confirmation.workflowSteps}
          </p>
        )}
      </div>

      {/* Botones */}
      {confirmation.status === "pending" && (
        <div className="px-3.5 py-2 bg-[#FAF7F3] border-t border-[#E5DFD7] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium text-[#4A433E] hover:bg-[#EDE7DF] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Cancelar
          </button>

          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-semibold transition-colors ${
              isEditing
                ? "bg-[#231B18] text-white border-[#231B18]"
                : "bg-white hover:bg-[#F7F3EE] text-[#231B18] border-[#D5CCC2]"
            }`}
          >
            <Pencil className="w-3 h-3" />
            {isEditing ? "Listo" : "Editar"}
          </button>

          <button
            type="button"
            onClick={handleConfirmClick}
            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#A35232] hover:bg-[#8B4522] text-white text-xs font-semibold transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            Confirmar
          </button>
        </div>
      )}

      {confirmation.status === "confirmed" && (
        <div className="px-3.5 py-2 bg-[#2F6F4E] text-white flex items-center justify-between gap-2 text-xs font-semibold">
          <span>Guardado en {confirmation.destinationName}</span>
          {confirmation.destinationNav && (
            <button
              type="button"
              onClick={() => onNavigate && onNavigate(confirmation.destinationNav)}
              className="inline-flex items-center gap-1 underline text-white"
            >
              Ver registro
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {confirmation.status === "cancelled" && (
        <div className="px-3.5 py-1.5 bg-[#FAF7F3] border-t border-[#E5DFD7] text-[11px] text-[#6E655E]">
          Acción cancelada.
        </div>
      )}
    </div>
  );
}
