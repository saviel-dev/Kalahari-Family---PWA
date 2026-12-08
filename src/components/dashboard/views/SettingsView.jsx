import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  Bot,
  Building2,
  CircleAlert,
  LockKeyhole,
  Plug,
  Search,
  Users,
} from "lucide-react";
import { useI18n } from "../../../i18n/I18nContext";

const SETTINGS_CATEGORIES = [
  {
    id: "general",
    title: "General",
    description: "Organización, idioma, zona horaria y moneda predeterminada.",
    icon: Building2,
    iconBoxClass: "bg-amber-500 text-white",
    sections: [
      {
        title: "Organización y formato",
        options: [
          ["Nombre de la unidad familiar", "Identidad principal del espacio Kalahari Family."],
          ["Idioma y zona horaria", "Idioma de la interfaz, fechas y recordatorios."],
          ["Moneda predeterminada", "Moneda base sugerida en solicitudes financieras."],
        ],
      },
    ],
  },
  {
    id: "users",
    title: "Usuarios y permisos",
    description: "Cuentas, roles, niveles de acceso y flujos de aprobación.",
    icon: Users,
    iconBoxClass: "bg-blue-500 text-white",
    sections: [
      {
        title: "Accesos y autorizaciones",
        options: [
          ["Usuarios y cuentas", "Gestión de accesos activos e invitaciones."],
          ["Roles y permisos por sección", "Control de lectura y edición por perfil operativo."],
          ["Flujos de aprobación", "Responsables y límites para solicitudes y compras."],
        ],
      },
    ],
  },
  {
    id: "notifications",
    title: "Notificaciones",
    description: "Avisos internos, vencimientos y recordatorios operativos.",
    icon: Bell,
    iconBoxClass: "bg-[#A35232] text-white",
    sections: [
      {
        title: "Alertas y recordatorios",
        options: [
          ["Avisos de actividad", "Notificaciones sobre tareas, eventos y aprobaciones."],
          ["Vencimientos y documentos", "Recordatorios previos a fechas límite o caducidad."],
          ["Mantenimiento preventivo", "Alertas de revisiones e incidencias abiertas."],
        ],
      },
    ],
  },
  {
    id: "coach",
    title: "Kalahari Coach",
    description: "Estilo de respuesta, confirmación humana y memoria.",
    icon: Bot,
    iconBoxClass: "bg-indigo-500 text-white",
    sections: [
      {
        title: "Comportamiento del asistente",
        options: [
          ["Estilo e idioma de respuesta", "Tono, nivel de detalle e idioma de interacción."],
          ["Confirmación humana", "Validación obligatoria antes de ejecutar acciones."],
          ["Memoria y fuentes autorizadas", "Registros que el Coach puede consultar según rol."],
        ],
      },
    ],
  },
  {
    id: "integrations",
    title: "Integraciones y archivos",
    description: "Almacenamiento documental, correo y servicios conectados.",
    icon: Plug,
    iconBoxClass: "bg-emerald-500 text-white",
    sections: [
      {
        title: "Conexiones externas",
        options: [
          ["Almacenamiento de documentos", "Conexión con proveedor para archivos familiares."],
          ["Correo y avisos externos", "Canales de envío para comunicaciones."],
          ["Catálogos compartidos", "Categorías, departamentos y unidades predeterminadas."],
        ],
      },
    ],
  },
  {
    id: "security",
    title: "Seguridad y sistema",
    description: "Autenticación, auditoría, retención y copias de seguridad.",
    icon: LockKeyhole,
    iconBoxClass: "bg-slate-700 text-white",
    sections: [
      {
        title: "Protección y respaldo",
        options: [
          ["Credenciales y sesiones", "Políticas de acceso, doble factor y dispositivos."],
          ["Auditoría y privacidad", "Registro de cambios importantes y retención de datos."],
          ["Copias de seguridad", "Estado y programación de respaldos del sistema."],
        ],
      },
    ],
  },
];

function optionMatches(option, query) {
  return `${option[0]} ${option[1]}`.toLocaleLowerCase("es").includes(query);
}

function SettingRow({ title, description }) {
  return (
    <article className="flex flex-col gap-2 border-b border-[#F0EBE5] py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-xs font-semibold text-[#302923]">{title}</h3>
        <p className="mt-0.5 text-[11px] leading-4 text-[#81756D]">{description}</p>
      </div>
      <span className="w-fit flex-shrink-0 rounded bg-[#231B18] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
        Solo lectura
      </span>
    </article>
  );
}

function SettingsDetail({ category, search, onBack }) {
  const query = search.trim().toLocaleLowerCase("es");
  const sections = category.sections
    .map((section) => ({
      ...section,
      options: section.options.filter(
        (option) => !query || optionMatches(option, query)
      ),
    }))
    .filter((section) => section.options.length > 0);
  const Icon = category.icon;

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-md bg-[#231B18] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D2B1F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Todas las categorías
      </button>

      <section className="flex items-center gap-3 rounded-xl border border-[#E8E0D8] bg-white p-4 sm:p-5">
        <span
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${category.iconBoxClass}`}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[#302923]">{category.title}</h2>
          <p className="mt-0.5 text-xs text-[#81756D]">{category.description}</p>
        </div>
      </section>

      {sections.length ? (
        sections.map((section) => (
          <section
            key={section.title}
            className="rounded-xl border border-[#E8E0D8] bg-white px-4 py-2 sm:px-5"
          >
            <h3 className="border-b border-[#F0EBE5] py-3 text-xs font-semibold text-[#302923]">
              {section.title}
            </h3>
            {section.options.map(([title, description]) => (
              <SettingRow key={title} title={title} description={description} />
            ))}
          </section>
        ))
      ) : (
        <div className="rounded-xl border border-[#E8E0D8] bg-white px-4 py-10 text-center">
          <Search className="mx-auto h-5 w-5 text-[#B6AAA0]" />
          <p className="mt-2 text-xs font-semibold text-[#514740]">
            No hay opciones coincidentes
          </p>
          <p className="mt-1 text-[11px] text-[#81756D]">
            Prueba con otros términos de búsqueda.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SettingsView({ user, settings = [] }) {
  const { t } = useI18n();
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [search, setSearch] = useState("");

  const isAdmin = user?.role === "admin";
  const query = search.trim().toLocaleLowerCase("es");
  const selectedCategory = SETTINGS_CATEGORIES.find(
    (category) => category.id === selectedCategoryId
  );

  const visibleCategories = useMemo(
    () =>
      SETTINGS_CATEGORIES.filter((category) => {
        if (!query) return true;
        const options = category.sections
          .flatMap((section) => section.options)
          .flat()
          .join(" ");
        return `${category.title} ${category.description} ${options}`
          .toLocaleLowerCase("es")
          .includes(query);
      }),
    [query]
  );

  if (!isAdmin) {
    return (
      <main className="flex-1 w-full px-4 py-4 sm:px-6">
        <section className="mx-auto max-w-xl rounded-xl border border-[#E8E0D8] bg-white px-5 py-10 text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#B45309] text-white">
            <LockKeyhole className="h-5 w-5" />
          </span>
          <h1 className="mt-4 text-lg font-semibold text-[#302923]">
            Acceso restringido
          </h1>
          <p className="mt-2 text-xs leading-5 text-[#81756D]">
            La configuración general está disponible únicamente para el administrador de Kalahari Family.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      {/* Cabecera compacta */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E8E0D8] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">
            {t("settings.title")}
          </h1>
          <p className="mt-0.5 text-xs text-[#81756D]">
            {t("settings.subtitle")}
          </p>
        </div>

        <label className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A8E84]" />
          <span className="sr-only">Buscar configuraciones</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-[#E8E0D8] bg-[#FAF8F5] py-2 pl-8 pr-3 text-xs text-[#302923] outline-none focus:border-[#A35232] focus:bg-white"
            placeholder="Buscar configuración..."
          />
        </label>
      </section>

      {selectedCategory ? (
        <SettingsDetail
          category={selectedCategory}
          search={search}
          onBack={() => setSelectedCategoryId("")}
        />
      ) : visibleCategories.length ? (
        <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCategories.map((category) => {
            const Icon = category.icon;
            const settingCount = category.sections.reduce(
              (total, section) => total + section.options.length,
              0
            );
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategoryId(category.id)}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#EAE5DF]/90 bg-white px-4 py-3.5 text-left shadow-[0_2px_10px_rgba(35,27,24,0.03)] transition-all hover:border-[#D5CCC2] hover:shadow-sm"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${category.iconBoxClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-[#302923] group-hover:text-[#231B18]">
                      {category.title}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-4 text-[#78716C]">
                      {category.description}
                    </span>
                  </span>
                </span>
                <span className="flex-shrink-0 self-end rounded-full bg-[#1C1917] px-2 py-0.5 text-[9.5px] font-semibold text-white">
                  {settingCount} opc.
                </span>
              </button>
            );
          })}
        </section>
      ) : (
        <div className="rounded-xl border border-[#E8E0D8] bg-white px-4 py-10 text-center">
          <Search className="mx-auto h-5 w-5 text-[#B6AAA0]" />
          <p className="mt-2 text-xs font-semibold text-[#514740]">
            No encontramos esa configuración
          </p>
          <p className="mt-1 text-[11px] text-[#81756D]">
            Revisa la búsqueda o prueba con otra palabra.
          </p>
        </div>
      )}

      <p className="flex items-center gap-2 rounded-xl border border-[#E8E0D8] bg-[#FAF7F3] px-4 py-2.5 text-[11.5px] text-[#6E655E]">
        <CircleAlert className="h-4 w-4 flex-shrink-0 text-[#A35232]" />
        Las opciones son de solo lectura hasta conectar un servicio central de configuración.
        {settings.length > 0 &&
          ` ${settings.length} ajustes guardados se sincronizaron con este hogar.`}
      </p>
    </main>
  );
}
