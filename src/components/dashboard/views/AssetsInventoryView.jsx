import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Bot,
  Boxes,
  Building2,
  CalendarClock,
  ClipboardList,
  MapPin,
  Package,
  Plus,
  Search,
  ShieldAlert,
  Truck,
  Wrench,
} from "lucide-react";
import SummaryMetricCard from "../ui/SummaryMetricCard";

const TABS = [
  { id: "overview", label: "Resumen" },
  { id: "assets", label: "Activos" },
  { id: "inventory", label: "Inventario" },
  { id: "movements", label: "Movimientos" },
];

const INPUT_CLASS =
  "w-full rounded-lg border border-[#E8E0D8] bg-white px-3 py-2.5 text-sm text-[#302923] outline-none focus:border-[#A95032] focus:ring-2 focus:ring-[#A95032]/10 disabled:cursor-not-allowed disabled:bg-[#FAF7F3] disabled:text-[#9A8E84]";

function EmptyState({ icon: Icon = Boxes, title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-[#D8CFC5] bg-[#FFFCF9] px-5 py-10 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5E8DF] text-[#A95032]">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[#514740]">{title}</h3>
      <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-[#81756D]">{description}</p>
    </div>
  );
}

function DisabledAction({ icon: Icon, children }) {
  return (
    <button
      type="button"
      disabled
      title="Disponible cuando se conecte el servicio de inventario"
      className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-[#E5DFD7] bg-[#FAF7F3] px-3 py-2.5 text-xs font-semibold text-[#9A8E84] disabled:opacity-80"
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}

function SummaryTab({ onSelectTab, onNavigateTo }) {
  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        <SummaryMetricCard label="Activos registrados" value="Sin datos" note="Sin fuente conectada" icon={Truck} color="text-[#A35232]" />
        <SummaryMetricCard label="Activos que necesitan atención" value="Sin datos" note="Sin fuente conectada" icon={Wrench} color="text-[#B45309]" />
        <SummaryMetricCard label="Artículos de inventario" value="Sin datos" note="Sin fuente conectada" icon={Package} color="text-[#2F6F4E]" />
        <SummaryMetricCard label="Productos con stock bajo" value="Sin datos" note="Sin fuente conectada" icon={AlertTriangle} color="text-[#B45309]" />
        <SummaryMetricCard label="Productos agotados" value="Sin datos" note="Sin fuente conectada" icon={ShieldAlert} color="text-[#B91C1C]" />
        <SummaryMetricCard label="Movimientos recientes" value="Sin datos" note="Sin historial conectado" icon={ArrowLeftRight} color="text-[#2563EB]" />
        <SummaryMetricCard label="Compras pendientes" value="Sin datos" note="Sin registro conectado" icon={ClipboardList} color="text-[#A35232]" />
        <SummaryMetricCard label="Mantenimientos próximos" value="Sin datos" note="Sin historial conectado" icon={CalendarClock} color="text-[#231B18]" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#A95032]" />
            <div>
              <h2 className="text-sm font-semibold text-[#302923]">Necesita atención</h2>
              <p className="mt-0.5 text-xs text-[#81756D]">Alertas de existencias y mantenimiento.</p>
            </div>
          </div>
          <EmptyState
            icon={ShieldAlert}
            title="No hay alertas disponibles"
            description="Las alertas aparecerán cuando los activos, existencias y niveles mínimos estén conectados a un registro confiable."
          />
        </div>

        <div className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-[#A95032]" />
            <div>
              <h2 className="text-sm font-semibold text-[#302923]">Actividad reciente</h2>
              <p className="mt-0.5 text-xs text-[#81756D]">Entradas, salidas, transferencias y asignaciones.</p>
            </div>
          </div>
          <EmptyState
            icon={ClipboardList}
            title="Aún no hay movimientos"
            description="No se registrarán cambios de existencias hasta disponer de almacenamiento y trazabilidad."
          />
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => onSelectTab("assets")} className="flex items-center justify-between rounded-xl border border-[#E8E0D8] bg-white p-4 text-left hover:border-[#CFA28F]">
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F7EEE8] text-[#A95032]"><Truck className="h-4 w-4" /></span>
            <span><span className="block text-xs font-semibold text-[#302923]">Directorio de activos</span><span className="mt-1 block text-[11px] text-[#81756D]">Equipos, vehículos, herramientas y máquinas</span></span>
          </span>
          <span className="text-xs font-semibold text-[#A95032]">Abrir</span>
        </button>
        <button type="button" onClick={() => onSelectTab("inventory")} className="flex items-center justify-between rounded-xl border border-[#E8E0D8] bg-white p-4 text-left hover:border-[#CFA28F]">
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F7EEE8] text-[#A95032]"><Package className="h-4 w-4" /></span>
            <span><span className="block text-xs font-semibold text-[#302923]">Control de inventario</span><span className="mt-1 block text-[11px] text-[#81756D]">Materiales, consumibles y productos</span></span>
          </span>
          <span className="text-xs font-semibold text-[#A95032]">Abrir</span>
        </button>
      </section>

      <section className="rounded-xl border border-[#E8E0D8] bg-[#FAF7F3] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-5">
        <div className="flex items-start gap-3">
          <Bot className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#A95032]" />
          <p className="text-xs leading-5 text-[#6E655E]">
            Puedes consultar con Kalahari Coach; las altas, movimientos y cambios de existencias se habilitarán cuando exista un servicio con registro auditable.
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
          <button type="button" onClick={() => onNavigateTo("locations")} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD7] bg-white px-3 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">
            <MapPin className="h-3.5 w-3.5" /> Ubicaciones
          </button>
          <button type="button" onClick={() => onNavigateTo("management")} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD7] bg-white px-3 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">
            <Wrench className="h-3.5 w-3.5" /> Gestión y mantenimiento
          </button>
        </div>
      </section>
    </div>
  );
}

function AssetsTab() {
  const [layout, setLayout] = useState("cards");
  return (
    <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#302923]">Activos</h2>
          <p className="mt-1 text-xs text-[#81756D]">Cada bien duradero tendrá su ficha, ubicación, estado e historial.</p>
        </div>
        <DisabledAction icon={Plus}>Registrar activo</DisabledAction>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(130px,180px))]">
        <label className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
          <input disabled aria-label="Buscar activos" className={`${INPUT_CLASS} pl-9`} placeholder="Buscar por nombre, serie, ubicación o responsable..." />
        </label>
        <select disabled aria-label="Categoría de activo" className={INPUT_CLASS}><option>Todas las categorías</option></select>
        <select disabled aria-label="Ubicación del activo" className={INPUT_CLASS}><option>Todas las ubicaciones</option></select>
        <select disabled aria-label="Estado del activo" className={INPUT_CLASS}><option>Todos los estados</option></select>
      </div>
      <div className="mt-4 flex items-center justify-between border-b border-[#F0EBE5] pb-3">
        <p className="text-[11px] text-[#81756D]">Sin datos de activos conectados</p>
        <div className="flex rounded-lg border border-[#E8E0D8] p-0.5">
          <button type="button" onClick={() => setLayout("cards")} aria-pressed={layout === "cards"} className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${layout === "cards" ? "bg-[#F5E8DF] text-[#8F4028]" : "text-[#81756D]"}`}>Tarjetas</button>
          <button type="button" onClick={() => setLayout("table")} aria-pressed={layout === "table"} className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${layout === "table" ? "bg-[#F5E8DF] text-[#8F4028]" : "text-[#81756D]"}`}>Tabla</button>
        </div>
      </div>
      <div className="pt-4">
        <EmptyState
          icon={Truck}
          title="No hay activos registrados"
          description="Vehículos, máquinas y herramientas se mostrarán aquí cuando exista una fuente compartida para registrar sus fichas e historial."
        />
      </div>
    </section>
  );
}

function InventoryTab() {
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#302923]">Inventario</h2>
            <p className="mt-1 text-xs text-[#81756D]">Las cantidades se calcularán exclusivamente mediante movimientos trazables.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <DisabledAction icon={Plus}>Nuevo artículo</DisabledAction>
            <DisabledAction icon={ArrowDownToLine}>Registrar entrada</DisabledAction>
            <DisabledAction icon={ArrowUpFromLine}>Registrar salida</DisabledAction>
            <DisabledAction icon={ArrowLeftRight}>Transferir</DisabledAction>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <SummaryMetricCard label="Artículos" value="Sin datos" icon={Package} color="text-[#2F6F4E]" />
          <SummaryMetricCard label="Stock bajo" value="Sin datos" icon={AlertTriangle} color="text-[#B45309]" />
          <SummaryMetricCard label="Agotados" value="Sin datos" icon={ShieldAlert} color="text-[#B91C1C]" />
          <SummaryMetricCard label="Reservados" value="Sin datos" icon={ClipboardList} color="text-[#2563EB]" />
        </div>
      </section>
      <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
        <div className="grid gap-2 sm:grid-cols-[minmax(220px,1fr)_repeat(2,minmax(150px,200px))]">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
            <input disabled aria-label="Buscar artículos" className={`${INPUT_CLASS} pl-9`} placeholder="Buscar artículo, código o ubicación..." />
          </label>
          <select disabled aria-label="Categoría de inventario" className={INPUT_CLASS}><option>Todas las categorías</option></select>
          <select disabled aria-label="Ubicación del inventario" className={INPUT_CLASS}><option>Todas las ubicaciones</option></select>
        </div>
        <div className="mt-4">
          <EmptyState
            icon={Package}
            title="No hay artículos de inventario conectados"
            description="No se muestran cantidades estimadas. Las existencias, reservas y alertas requieren artículos y movimientos registrados."
          />
        </div>
      </section>
    </div>
  );
}

function MovementsTab() {
  return (
    <section className="rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
      <div>
        <h2 className="text-sm font-semibold text-[#302923]">Movimientos e historial</h2>
        <p className="mt-1 text-xs text-[#81756D]">Entradas, salidas, transferencias, reservas y ajustes autorizados.</p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-4">
        <label className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
          <input disabled aria-label="Buscar movimientos" className={`${INPUT_CLASS} pl-9`} placeholder="Buscar artículo, activo o responsable..." />
        </label>
        <select disabled aria-label="Tipo de movimiento" className={INPUT_CLASS}><option>Todos los movimientos</option></select>
        <select disabled aria-label="Filtrar por ubicación" className={INPUT_CLASS}><option>Todas las ubicaciones</option></select>
      </div>
      <div className="mt-4">
        <EmptyState
          icon={ArrowLeftRight}
          title="Todavía no hay movimientos"
          description="El historial aparecerá cuando las operaciones se registren con responsable, fecha, motivo y ubicación."
        />
      </div>
    </section>
  );
}

export default function AssetsInventoryView({ onAskCoach, onNavigateTo }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [coachPrompt, setCoachPrompt] = useState("Ayúdame a consultar los activos e inventario disponibles.");

  const askCoach = () =>
    onAskCoach(coachPrompt.trim() || "Ayúdame a consultar los activos e inventario disponibles.");
  const tabContent = {
    overview: <SummaryTab onSelectTab={setActiveTab} onNavigateTo={onNavigateTo} />,
    assets: <AssetsTab />,
    inventory: <InventoryTab />,
    movements: <MovementsTab />,
  }[activeTab];

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      <section className="flex flex-col gap-4 rounded-xl border border-[#E8E0D8] bg-white px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">Activos e inventario</h1>
          <p className="mt-1 text-xs text-[#81756D] sm:text-sm">Controla los equipos, materiales, herramientas y existencias de Kalahari Family.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="asset-coach-prompt">Consulta para Kalahari Coach</label>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#E8E0D8] bg-white px-3 lg:max-w-[270px]">
            <Bot className="h-4 w-4 flex-shrink-0 text-[#A95032]" />
            <input id="asset-coach-prompt" value={coachPrompt} onChange={(event) => setCoachPrompt(event.target.value)} className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-xs text-[#514740] outline-none" />
          </div>
          <button type="button" onClick={askCoach} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#302923] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#514740]">
            Preguntar a Coach
          </button>
          <DisabledAction icon={Plus}>Registrar activo</DisabledAction>
          <DisabledAction icon={Package}>Registrar inventario</DisabledAction>
        </div>
      </section>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#E8E0D8] bg-white px-2 pt-1">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-current={activeTab === tab.id ? "page" : undefined} className={`flex-shrink-0 border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${activeTab === tab.id ? "border-[#A95032] text-[#8F4028]" : "border-transparent text-[#81756D] hover:text-[#302923]"}`}>
            {tab.label}
          </button>
        ))}
      </div>

      <aside role="status" className="flex items-start gap-2.5 rounded-lg border border-[#F2D5A5] bg-[#FFF7E8] px-3.5 py-3 text-xs leading-5 text-[#79520D]">
        <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <p>
          Esta aplicación no dispone aún de un servicio de activos e inventario. Las operaciones que cambian existencias están deshabilitadas para evitar datos sin historial o sincronización.
        </p>
      </aside>

      {tabContent}
    </main>
  );
}
