import React, { useState } from "react";
import {
  Bot,
  CircleAlert,
  FileText,
  FolderOpen,
  Package,
  Truck,
  Wrench,
} from "lucide-react";
import StatusStatCard from "../ui/StatusStatCard";
import { useI18n } from "../../../i18n/I18nContext";

const TABS = [
  { id: "overview", label: "Resumen" },
  { id: "assets", label: "Activos e inventario" },
];

export default function AssetsInventoryView({
  documents = [],
  assets = [],
  inventory = [],
  onAskCoach,
  onNavigateTo,
}) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      {/* Cabecera compacta */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E8E0D8] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">
            {t("resources.title")}
          </h1>
          <p className="mt-0.5 text-xs text-[#81756D]">
            {t("resources.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              onAskCoach(
                "Ayúdame a consultar documentos, vencimientos, activos e inventario."
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#231B18] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D2B1F]"
          >
            <Bot className="h-3.5 w-3.5" /> Preguntar a Coach
          </button>
          <button
            type="button"
            onClick={() => onNavigateTo && onNavigateTo("management")}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#A35232] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8B4522]"
          >
            <Wrench className="h-3.5 w-3.5" /> Ir a Gestión
          </button>
        </div>
      </section>

      {/* Navegación única (2 pestañas esenciales) */}
      <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden rounded-xl border border-[#E8E0D8] bg-white px-2 pt-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={`flex-shrink-0 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "border-[#A35232] text-[#8F4028]"
                : "border-transparent text-[#81756D] hover:text-[#302923]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* RESUMEN */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <StatusStatCard
              label="Documentos registrados"
              count={documents.length}
              badge="Archivo"
              icon={FileText}
              iconBoxClass="bg-[#A35232] text-white"
              onClick={() =>
                onAskCoach("Muéstrame los documentos y vencimientos registrados.")
              }
            />
            <StatusStatCard
              label="Activos y equipos"
              count={assets.length}
              badge="Activos"
              icon={Truck}
              iconBoxClass="bg-indigo-500 text-white"
              onClick={() => setActiveTab("assets")}
            />
            <StatusStatCard
              label="Artículos de inventario"
              count={inventory.length}
              badge="Stock"
              icon={Package}
              iconBoxClass="bg-emerald-500 text-white"
              onClick={() => setActiveTab("assets")}
            />
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E8E0D8] bg-white p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#302923]">
                  Documentos y vencimientos
                </h2>
                <span className="rounded bg-[#231B18] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Sin conectar
                </span>
              </div>
              <p className="text-xs leading-5 text-[#6E655E]">
                Pasaportes, contratos, pólizas y archivos familiares se mostrarán aquí cuando se conecte el almacenamiento documental.
              </p>
            </div>

            <div className="rounded-xl border border-[#E8E0D8] bg-white p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#302923]">
                  Activos e inventario
                </h2>
                <span className="rounded bg-[#B45309] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  Pendiente
                </span>
              </div>
              <p className="text-xs leading-5 text-[#6E655E]">
                Vehículos, herramientas, existencias y movimientos trazables aparecerán al habilitar el registro compartido de recursos.
              </p>
            </div>
          </section>

          <p className="flex items-center gap-2 rounded-xl border border-[#E8E0D8] bg-[#FAF7F3] px-4 py-2.5 text-[11.5px] text-[#6E655E]">
            <CircleAlert className="h-4 w-4 flex-shrink-0 text-[#A35232]" />
            Las altas y movimientos están deshabilitados hasta contar con almacenamiento y trazabilidad conectados.
          </p>
        </div>
      )}

      {/* ACTIVOS E INVENTARIO */}
      {activeTab === "assets" && (
        <section className="rounded-xl border border-dashed border-[#D8CFC5] bg-white px-5 py-10 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#A35232] text-white">
            <FolderOpen className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-sm font-semibold text-[#302923]">
            Sin servicio de activos e inventario conectado
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#81756D]">
            Aquí se centralizarán vehículos, equipos, herramientas, existencias y su historial de entradas y salidas sin datos simulados.
          </p>
          <button
            type="button"
            onClick={() =>
              onAskCoach("Ayúdame a consultar los activos e inventario disponibles.")
            }
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#231B18] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D2B1F]"
          >
            <Bot className="h-3.5 w-3.5" /> Consultar con Coach
          </button>
        </section>
      )}
    </main>
  );
}
