import React from "react";
import {
  Home,
  Bot,
  Briefcase,
  Users,
  Wallet,
  Folder,
  Settings,
  MapPin,
  ClipboardList,
  X,
} from "lucide-react";
import logoSvg from "../../assets/logo.svg";
import { useI18n } from "../../i18n/I18nContext";

// Secciones agrupadas con los enlaces principales de Kalahari Family
const NAV_GROUPS = [
  {
    groupKey: "nav.group.menu",
    items: [
      {
        id: "dashboard",
        labelKey: "nav.home",
        description: "Resumen del día, prioridades y alertas importantes.",
        icon: Home,
      },
      {
        id: "coach",
        labelKey: "nav.coach",
        description:
          "Asistente central para consultar, solicitar, crear y gestionar cualquier cosa.",
        icon: Bot,
      },
      {
        id: "actioncenter",
        labelKey: "nav.action_center",
        description: "Elementos y aprobaciones que requieren atención inmediata.",
        icon: ClipboardList,
      },
      {
        id: "management",
        labelKey: "nav.management",
        description:
          "Tareas, proyectos, rutinas, calendario, eventos y mantenimiento.",
        icon: Briefcase,
      },
      {
        id: "people",
        labelKey: "nav.people",
        description:
          "Familia, trabajadores, proveedores, departamentos y responsabilidades.",
        icon: Users,
      },
      {
        id: "locations",
        labelKey: "nav.locations",
        description: "Propiedades, edificaciones, habitaciones y áreas operativas.",
        icon: MapPin,
      },
    ],
  },
  {
    groupKey: "nav.group.finance",
    items: [
      {
        id: "finance",
        labelKey: "nav.finance",
        description:
          "Solicitudes de dinero, gastos, presupuestos, inventario y negocios.",
        icon: Wallet,
      },
    ],
  },
  {
    groupKey: "nav.group.resources",
    items: [
      {
        id: "resources",
        labelKey: "nav.resources",
        description: "Documentos, activos, vehículos, equipos e inventario.",
        icon: Folder,
      },
    ],
  },
  {
    groupKey: "nav.group.admin",
    items: [
      {
        id: "settings",
        labelKey: "nav.settings",
        description: "Preferencias y configuración de Kalahari Family.",
        icon: Settings,
      },
    ],
  },
];

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
}) {
  const { t } = useI18n();
  const handleNav = (id) => {
    onSelectNav(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white rounded-3xl px-4 py-5 shadow-[0_2px_14px_rgba(35,27,24,0.04)] border border-[#EAE5DF]/80 overflow-y-auto">
      {/* Parte superior: Logo + Grupos de navegación */}
      <div>
        {/* Marca / Logo */}
        <div className="flex items-center justify-between px-2 pb-5">
          <div className="flex items-center gap-2.5">
            <img
              src={logoSvg}
              alt="Kalahari Logo"
              className="w-7 h-7 rounded-lg flex-shrink-0"
            />
            <span className="headline-font text-[20px] font-bold text-[#231B18] tracking-tight leading-none">
              Kalahari
            </span>
          </div>

          {/* Cierre en móvil */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1 rounded-lg text-[#78716C] hover:bg-[#F5EFE7] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegación categorizada con ítem activo tipo Pill */}
        <nav className="space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.groupKey}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A8A29E]">
                {t(group.groupKey)}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  const label = t(item.labelKey);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      title={item.description}
                      className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-[12.5px] font-medium transition-all text-left ${
                        isActive
                          ? "bg-[#A35232] text-white font-semibold shadow-[0_4px_12px_rgba(163,82,50,0.25)]"
                          : "text-[#6E655E] hover:bg-[#F7F3EE] hover:text-[#231B18]"
                      }`}
                    >
                      <Icon
                        className={`w-[16px] h-[16px] flex-shrink-0 ${
                          isActive ? "text-white" : "text-[#78716C]"
                        }`}
                      />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Telón oscuro en móvil */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/25 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Drawer en móvil */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 p-3 md:hidden transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar flotante en desktop */}
      <aside className="hidden md:flex flex-col w-60 p-3 pr-0 flex-shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>
    </>
  );
}
