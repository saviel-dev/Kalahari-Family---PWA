import React, { useState } from "react";
import { Sparkles, Mic, MicOff, Send, CornerDownLeft, Bot, AlertTriangle, Check, RefreshCw } from "lucide-react";

export default function CoachWidget({ onTriggerAction, tasksCount, approvalsCount, eventsCount }) {
  const [query, setQuery] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [responseState, setResponseState] = useState(null); // { type, text, actionSummary, actionPayload }

  const quickPrompts = [
    { label: "¿Qué tengo pendiente hoy?", prompt: "¿Qué tengo pendiente hoy?" },
    { label: "Solicitar fondos", prompt: "Quiero solicitar fondos para repuestos" },
    { label: "Organizar salida", prompt: "Organiza una salida a la ciudad para abastecimiento" },
    { label: "Registrar tarea", prompt: "Registra una nueva tarea de mantenimiento" },
  ];

  const handleVoiceToggle = () => {
    if (!isRecording) {
      setIsRecording(true);
      // Simular grabación de voz por 2.5s
      setTimeout(() => {
        setIsRecording(false);
        setQuery("Organiza una salida a la ciudad para este viernes");
      }, 2500);
    } else {
      setIsRecording(false);
    }
  };

  const handleSend = (textToSend) => {
    const text = textToSend || query;
    if (!text.trim()) return;

    setIsProcessing(true);
    setResponseState(null);

    // Simular interpretación del Coach con IA según el texto ingresado
    setTimeout(() => {
      setIsProcessing(false);
      const lower = text.toLowerCase();

      if (lower.includes("pendiente") || lower.includes("hoy")) {
        setResponseState({
          type: "info",
          text: `Hoy tienes ${tasksCount} tareas pendientes, ${approvalsCount} solicitudes de fondos por revisar y ${eventsCount} eventos programados esta semana. ¿Deseas que prioricemos la revisión de presupuestos o la supervisión de riego?`,
        });
      } else if (lower.includes("fondo") || lower.includes("dinero") || lower.includes("compr")) {
        setResponseState({
          type: "workflow_confirm",
          workflow: "fund",
          text: "He preparado el borrador para la solicitud de fondos según tu indicación:",
          actionSummary: {
            title: "Solicitud de fondos para repuestos",
            amount: "$450.00",
            urgency: "medium",
            reason: "Adquisición de insumos urgentes según indicación de voz/texto",
          },
        });
      } else if (lower.includes("salida") || lower.includes("evento") || lower.includes("ciudad")) {
        setResponseState({
          type: "workflow_confirm",
          workflow: "event",
          text: "He estructurado los datos para el nuevo evento:",
          actionSummary: {
            title: "Salida grupal de abastecimiento a la ciudad",
            date: "Viernes 21 Nov",
            time: "07:00 AM",
            location: "Centro Logístico / Mercados",
            participants: "Equipo Compras, Juan P.",
          },
        });
      } else if (lower.includes("tarea") || lower.includes("mantenimiento")) {
        setResponseState({
          type: "workflow_confirm",
          workflow: "task",
          text: "He preparado el registro de la nueva tarea operativa:",
          actionSummary: {
            title: "Mantenimiento preventivo de equipos",
            description: "Revisión programada iniciada a través de Kalahari Coach",
            dueDate: "Mañana, 12:00",
            priority: "high",
            project: "Operaciones Finca",
          },
        });
      } else {
        setResponseState({
          type: "info",
          text: `He analizado tu consulta: "${text}". Basado en las políticas familiares y de seguridad de Kalahari, los registros están actualizados y no hay anomalías urgentes. ¿Deseas registrar alguna acción específica?`,
        });
      }

      setQuery("");
    }, 600);
  };

  const handleConfirmAction = () => {
    if (responseState && responseState.actionSummary) {
      onTriggerAction(responseState.workflow, responseState.actionSummary);
      setResponseState({
        type: "success",
        text: "¡Operación autorizada y registrada exitosamente en el sistema!",
      });
      setTimeout(() => setResponseState(null), 3500);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-2xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>Kalahari Coach</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium bg-blue-50 text-blue-700 border border-blue-200">
                IA Asistente
              </span>
            </h2>
          </div>
        </div>
        <p className="text-[11px] text-slate-500">
          Escribe instrucciones o utiliza tu voz para coordinar actividades familiares y operativas.
        </p>
      </div>

      {/* Input principal del asistente */}
      <div className="relative flex items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={
            isRecording
              ? "Escuchando tu voz... habla ahora"
              : "Ej: ¿Qué tengo pendiente hoy?, Solicitar fondos para repuestos..."
          }
          disabled={isRecording || isProcessing}
          className={`w-full pl-3 pr-20 py-2 text-xs bg-slate-50 border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all ${
            isRecording ? "border-rose-400 bg-rose-50/40 animate-pulse" : "border-slate-200"
          }`}
        />

        <div className="absolute right-1.5 flex items-center gap-1">
          {/* Botón de voz */}
          <button
            type="button"
            onClick={handleVoiceToggle}
            className={`p-1.5 rounded-md transition-colors ${
              isRecording
                ? "bg-rose-500 text-white animate-bounce"
                : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            }`}
            title={isRecording ? "Detener grabación" : "Grabar mensaje de voz"}
          >
            {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>

          {/* Botón de enviar */}
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!query.trim() || isProcessing}
            className="p-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
            title="Enviar instrucción"
          >
            {isProcessing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Sugerencias rápidas (Chips) */}
      <div className="flex flex-wrap items-center gap-1.5 mt-2">
        <span className="text-[10px] text-slate-400 font-medium mr-1">Sugerencias:</span>
        {quickPrompts.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(item.prompt)}
            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Panel de respuesta e interacción de la IA */}
      {responseState && (
        <div className="mt-3 p-3 rounded-lg bg-blue-50/60 border border-blue-100 text-xs text-slate-800 animate-fade-in">
          <div className="flex items-start gap-2">
            <Bot className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <p className="leading-relaxed">{responseState.text}</p>

              {/* Confirmación explícita antes de guardar cambios sensibles */}
              {responseState.type === "workflow_confirm" && responseState.actionSummary && (
                <div className="bg-white p-2.5 rounded-md border border-slate-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900 border-b border-slate-100 pb-1">
                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                    <span>Confirmación de registro requerida</span>
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <p>
                      <strong>Elemento:</strong> {responseState.actionSummary.title}
                    </p>
                    {responseState.actionSummary.amount && (
                      <p>
                        <strong>Monto:</strong> {responseState.actionSummary.amount}
                      </p>
                    )}
                    {responseState.actionSummary.date && (
                      <p>
                        <strong>Fecha:</strong> {responseState.actionSummary.date} ({responseState.actionSummary.time})
                      </p>
                    )}
                    {responseState.actionSummary.dueDate && (
                      <p>
                        <strong>Límite:</strong> {responseState.actionSummary.dueDate}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setResponseState(null)}
                      className="px-2 py-1 text-[11px] rounded font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Descartar
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmAction}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-blue-600 hover:bg-blue-700 text-white shadow-2xs"
                    >
                      <Check className="w-3 h-3" />
                      <span>Confirmar y Registrar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
