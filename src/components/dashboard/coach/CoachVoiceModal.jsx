import React, { useState } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PhoneOff,
  MessageSquare,
  Radio,
} from "lucide-react";

/**
 * Modalidad 2: Interfaz preparada para conversación de voz en tiempo real — Paleta Kalahari.
 */
export default function CoachVoiceModal({ isOpen, onClose, onSwitchToText }) {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [voicePhase, setVoicePhase] = useState("standby");

  if (!isOpen) return null;

  const phaseMeta = {
    standby: { label: "Canal de voz en espera", color: "bg-[#231B18]" },
    listening: { label: "Escuchando...", color: "bg-[#A35232]" },
    processing: { label: "Procesando...", color: "bg-[#78716C]" },
    speaking: { label: "Respondiendo...", color: "bg-[#2F6F4E]" },
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#231B18]/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[400px] bg-white border border-[#DDD5CB] rounded-xl overflow-hidden z-10">
        <div className="bg-[#231B18] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#E6B89C]" />
            <h3 className="text-xs font-bold tracking-wide">
              Kalahari Coach • Voz en tiempo real
            </h3>
          </div>
          <button
            type="button"
            onClick={onSwitchToText}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white"
          >
            <MessageSquare className="w-3 h-3" />
            Texto
          </button>
        </div>

        <div className="p-6 bg-[#FAF7F3] flex flex-col items-center text-center space-y-4">
          <div
            className={`w-20 h-20 rounded-full ${phaseMeta[voicePhase].color} text-white flex items-center justify-center border-4 border-white`}
          >
            {isMuted ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </div>

          <div className="space-y-1">
            <span
              className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold text-white ${phaseMeta[voicePhase].color}`}
            >
              {isMuted ? "Silenciado" : phaseMeta[voicePhase].label}
            </span>
            <p className="text-xs text-[#4A433E] max-w-xs mx-auto pt-1">
              Interfaz preparada para audio bidireccional. El canal de voz en tiempo real aún no está conectado al servidor.
            </p>
          </div>

          <div className="w-full grid grid-cols-3 gap-1.5">
            {[
              { id: "listening", label: "Escucha" },
              { id: "processing", label: "Proceso" },
              { id: "speaking", label: "Respuesta" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setVoicePhase(voicePhase === st.id ? "standby" : st.id)}
                className={`py-1.5 rounded border text-[11px] font-semibold transition-colors ${
                  voicePhase === st.id
                    ? "bg-[#A35232] text-white border-[#A35232]"
                    : "bg-white text-[#4A433E] border-[#DDD5CB]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="w-full bg-white border border-[#E5DFD7] rounded-md px-3 py-2 flex items-center gap-2.5">
            {volume === 0 ? (
              <VolumeX className="w-4 h-4 text-[#78716C]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#231B18]" />
            )}
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volumen"
              className="flex-1 accent-[#A35232]"
            />
            <span className="text-[11px] font-semibold text-[#231B18] w-8 text-right">
              {volume}%
            </span>
          </div>
        </div>

        <div className="px-4 py-3 bg-white border-t border-[#E5DFD7] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold ${
              isMuted
                ? "bg-[#231B18] text-white border-[#231B18]"
                : "bg-[#FAF7F3] text-[#231B18] border-[#DDD5CB]"
            }`}
          >
            {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {isMuted ? "Reactivar" : "Silenciar"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold"
          >
            <PhoneOff className="w-3.5 h-3.5" />
            Terminar
          </button>
        </div>
      </div>
    </div>
  );
}
