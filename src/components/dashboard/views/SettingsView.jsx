import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  Bot,
  Building2,
  CalendarClock,
  CircleAlert,
  Clock3,
  FileText,
  Folder,
  HardDrive,
  Languages,
  ListChecks,
  LockKeyhole,
  Plug,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Workflow,
} from "lucide-react";

const SETTINGS_CATEGORIES = [
  {
    id: "general",
    title: "General",
    description: "Identidad de Kalahari Family, idioma y preferencias de formato.",
    icon: Building2,
    iconBoxClass: "bg-amber-500 text-white shadow-amber-500/20",
    sections: [
      {
        title: "Información de la organización",
        options: [
          ["Nombre de la organización o unidad familiar", "Nombre que identifica el espacio de Kalahari Family."],
          ["Información de Kalahari Family", "Datos generales y descripción de la organización."],
        ],
      },
      {
        title: "Idioma y formatos",
        options: [
          ["Idioma de la aplicación", "Idioma utilizado en menús, formularios y mensajes."],
          ["Zona horaria", "Zona horaria aplicada a fechas y recordatorios."],
          ["Formato de fecha y hora", "Preferencia para mostrar fechas y horas."],
          ["Moneda predeterminada", "Moneda sugerida en los formularios financieros."],
        ],
      },
      {
        title: "Preferencias generales",
        options: [
          ["Preferencias de la aplicación", "Opciones generales de visualización y uso."],
        ],
      },
    ],
  },
  {
    id: "users",
    title: "Usuarios y permisos",
    description: "Acceso de usuarios y protección de información sensible.",
    icon: Users,
    iconBoxClass: "bg-blue-500 text-white shadow-blue-500/20",
    sections: [
      {
        title: "Administración de usuarios",
        options: [
          ["Lista de usuarios", "Usuarios con acceso al espacio familiar."],
          ["Invitaciones", "Invitar nuevos usuarios o revisar invitaciones pendientes."],
          ["Estado de las cuentas", "Activar o desactivar el acceso de usuarios."],
        ],
      },
      {
        title: "Permisos de acceso",
        options: [
          ["Permisos por sección", "Definir quién puede consultar, crear, editar o eliminar registros."],
          ["Información financiera", "Controlar el acceso a saldos, gastos y datos de negocios."],
          ["Información personal y médica", "Restringir datos personales, médicos y de menores."],
        ],
      },
    ],
  },
  {
    id: "roles",
    title: "Roles y responsabilidades",
    description: "Define funciones, responsables y niveles de autorización.",
    icon: ShieldCheck,
    iconBoxClass: "bg-emerald-500 text-white shadow-emerald-500/20",
    sections: [
      {
        title: "Roles",
        options: [
          ["Roles disponibles", "Crear o modificar roles y sus responsabilidades."],
          ["Asignación de roles", "Asignar roles a usuarios autorizados."],
        ],
      },
      {
        title: "Autorizaciones",
        options: [
          ["Responsables de aprobación", "Definir quién revisa y aprueba cada operación."],
          ["Niveles de autorización", "Configurar límites y escalaciones de aprobación."],
          ["Conflictos de permisos", "Evitar permisos duplicados o contradictorios."],
        ],
      },
    ],
  },
  {
    id: "approvals",
    title: "Flujos de aprobación",
    description: "Organiza revisiones y autorizaciones para operaciones importantes.",
    icon: Workflow,
    iconBoxClass: "bg-rose-500 text-white shadow-rose-500/20",
    sections: [
      {
        title: "Flujos disponibles",
        options: [
          ["Solicitudes de fondos, gastos y compras", "Revisores, orden de aprobación y límites monetarios."],
          ["Proyectos, tareas, eventos y viajes", "Operaciones que requieren revisión antes de confirmarse."],
          ["Mantenimiento y otras solicitudes", "Responsables y pasos de autorización."],
        ],
      },
      {
        title: "Reglas del flujo",
        options: [
          ["Orden de aprobación", "Configurar revisiones secuenciales y responsables."],
          ["Límites monetarios", "Definir cuándo una operación necesita aprobación adicional."],
        ],
      },
    ],
  },
  {
    id: "notifications",
    title: "Notificaciones y recordatorios",
    description: "Controla avisos, fechas importantes y preferencias individuales.",
    icon: Bell,
    iconBoxClass: "bg-[#A95032] text-white shadow-[#A95032]/20",
    sections: [
      {
        title: "Avisos de la aplicación",
        options: [
          ["Notificaciones internas", "Avisos de actividad y solicitudes dentro de Kalahari Family."],
          ["Solicitudes pendientes", "Recordatorios de solicitudes que esperan aprobación."],
        ],
      },
      {
        title: "Recordatorios",
        options: [
          ["Tareas y vencimientos", "Avisos antes de fechas límite."],
          ["Documentos próximos a caducar", "Recordatorios de renovación y vencimiento."],
          ["Mantenimiento e inspecciones", "Avisos de revisiones programadas."],
          ["Preferencias individuales", "Canales y frecuencia de notificación por usuario."],
        ],
      },
    ],
  },
  {
    id: "coach",
    title: "Coach e inteligencia artificial",
    description: "Revisa las opciones de interacción, confirmación y memoria del Coach.",
    icon: Bot,
    iconBoxClass: "bg-indigo-500 text-white shadow-indigo-500/20",
    sections: [
      {
        title: "Comunicación",
        options: [
          ["Idioma de interacción", "Idioma preferido para conversar con Kalahari Coach."],
          ["Estilo de comunicación", "Preferencias de tono, detalle y formato de respuesta."],
          ["Nivel de iniciativa", "Elegir entre responder, sugerir o proponer acciones."],
        ],
      },
      {
        title: "Acceso y confirmaciones",
        options: [
          ["Acceso a secciones", "Información que el Coach puede consultar según permisos."],
          ["Confirmación humana", "Acciones que deben confirmarse antes de ejecutarse."],
          ["Fuentes de conocimiento", "Información autorizada para generar respuestas."],
          ["Información recordada", "Revisar o corregir información guardada por el sistema."],
        ],
      },
    ],
  },
  {
    id: "documents",
    title: "Documentos y almacenamiento",
    description: "Integraciones, carpetas, acceso y sincronización de archivos.",
    icon: Folder,
    iconBoxClass: "bg-[#8F4028] text-white shadow-[#8F4028]/20",
    sections: [
      {
        title: "Almacenamiento",
        options: [
          ["Google Drive o Dropbox", "Conectar un proveedor de almacenamiento compatible."],
          ["Carpetas y ubicaciones", "Definir dónde organizar los documentos."],
          ["Permisos de documentos", "Controlar quién puede acceder a cada archivo."],
        ],
      },
      {
        title: "Organización y copias",
        options: [
          ["Nombres automáticos", "Preferencias de nombres para documentos nuevos."],
          ["Copias de seguridad", "Configuración de respaldo de documentos."],
          ["Estado de sincronización", "Consultar la última sincronización disponible."],
        ],
      },
    ],
  },
  {
    id: "security",
    title: "Seguridad y privacidad",
    description: "Controles de acceso, sesiones y tratamiento de información.",
    icon: LockKeyhole,
    iconBoxClass: "bg-slate-700 text-white shadow-slate-700/20",
    sections: [
      {
        title: "Autenticación y sesiones",
        options: [
          ["Contraseña y autenticación", "Administrar credenciales de acceso."],
          ["Autenticación de dos factores", "Verificar si hay un segundo factor disponible."],
          ["Sesiones y dispositivos", "Consultar sesiones abiertas y dispositivos conectados."],
        ],
      },
      {
        title: "Privacidad y auditoría",
        options: [
          ["Historial de accesos", "Consultar registros de inicio de sesión."],
          ["Auditoría de acciones", "Revisar cambios importantes y quién los realizó."],
          ["Conservación de datos", "Políticas de privacidad y retención."],
          ["Solicitudes de datos", "Exportación, acceso o eliminación cuando corresponda."],
        ],
      },
    ],
  },
  {
    id: "catalogs",
    title: "Catálogos y valores predeterminados",
    description: "Valores compartidos que se utilizan en formularios y registros.",
    icon: ListChecks,
    iconBoxClass: "bg-teal-600 text-white shadow-teal-600/20",
    sections: [
      {
        title: "Operaciones",
        options: [
          ["Tipos de tareas y proyectos", "Opciones disponibles al crear actividades."],
          ["Categorías financieras", "Categorías para ingresos y gastos."],
          ["Estados y prioridades", "Valores utilizados en el seguimiento de operaciones."],
        ],
      },
      {
        title: "Recursos y documentos",
        options: [
          ["Tipos de activos e inventario", "Categorías de equipos y artículos."],
          ["Departamentos y equipos", "Áreas operativas y grupos de trabajo."],
          ["Tipos de documentos", "Clasificaciones disponibles para archivos."],
          ["Unidades de medida", "Unidades utilizadas en el inventario."],
        ],
      },
    ],
  },
  {
    id: "integrations",
    title: "Integraciones",
    description: "Conexiones con almacenamiento, correo y servicios externos.",
    icon: Plug,
    iconBoxClass: "bg-cyan-600 text-white shadow-cyan-600/20",
    sections: [
      {
        title: "Servicios externos",
        options: [
          ["Google Drive y Dropbox", "Estado y opciones de conexión de almacenamiento."],
          ["Correo electrónico", "Servicio de correo utilizado para comunicaciones."],
          ["Notificaciones externas", "Servicios de envío de avisos."],
          ["Otras integraciones", "Conexiones futuras con servicios de Kalahari."],
        ],
      },
    ],
  },
  {
    id: "backups",
    title: "Copias de seguridad y mantenimiento",
    description: "Estado del sistema, respaldos y detalles de versión.",
    icon: HardDrive,
    iconBoxClass: "bg-[#6E655E] text-white shadow-[#6E655E]/20",
    sections: [
      {
        title: "Copias de seguridad",
        options: [
          ["Estado del respaldo", "Disponibilidad y resultado de la última copia."],
          ["Frecuencia y retención", "Programación y período de conservación."],
          ["Historial de copias", "Fechas y estado de respaldos anteriores."],
        ],
      },
      {
        title: "Sistema",
        options: [
          ["Estado general", "Información de salud y mantenimiento del sistema."],
          ["Versión de la aplicación", "Información de la versión desplegada."],
        ],
      },
    ],
  },
];

function optionMatches(option, query) {
  const searchText = `${option[0]} ${option[1]}`.toLocaleLowerCase("es");
  return searchText.includes(query);
}

function SettingRow({ title, description, id }) {
  return (
    <article key={id} className="flex flex-col gap-2 border-b border-[#F0EBE5] py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-xs font-semibold text-[#514740]">{title}</h3>
        <p className="mt-1 text-[11px] leading-4 text-[#81756D]">{description}</p>
      </div>
      <span className="inline-flex w-fit flex-shrink-0 items-center gap-1.5 rounded-full border border-[#E8E0D8] bg-[#FAF7F3] px-2.5 py-1 text-[10px] font-medium text-[#81756D]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#B8AEA5]" />
        No disponible
      </span>
    </article>
  );
}

function SettingsDetail({ category, search, onBack }) {
  const query = search.trim().toLocaleLowerCase("es");
  const sections = category.sections
    .map((section) => ({
      ...section,
      options: section.options.filter((option) => !query || optionMatches(option, query)),
    }))
    .filter((section) => section.options.length > 0);
  const Icon = category.icon;

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#6E655E] hover:bg-white hover:text-[#302923]">
        <ArrowLeft className="h-4 w-4" /> Todas las categorías
      </button>

      <section className="rounded-xl border border-[#E8E0D8] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#F5E8DF] text-[#A95032]">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#302923]">{category.title}</h2>
            <p className="mt-1 text-xs leading-5 text-[#81756D]">{category.description}</p>
          </div>
        </div>
      </section>

      <aside role="status" className="flex items-start gap-2.5 rounded-lg border border-[#F2D5A5] bg-[#FFF7E8] px-3.5 py-3 text-xs leading-5 text-[#79520D]">
        <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <p>Estas opciones son informativas y todavía no se pueden modificar ni guardar desde la aplicación.</p>
      </aside>

      {sections.length ? sections.map((section) => (
        <section key={section.title} className="rounded-xl border border-[#E8E0D8] bg-white px-4 py-2 sm:px-5">
          <h3 className="border-b border-[#F0EBE5] py-3 text-xs font-semibold text-[#302923]">{section.title}</h3>
          {section.options.map(([title, description]) => (
            <SettingRow key={title} title={title} description={description} />
          ))}
        </section>
      )) : (
        <div className="rounded-xl border border-[#E8E0D8] bg-white px-4 py-10 text-center">
          <Search className="mx-auto h-5 w-5 text-[#B6AAA0]" />
          <p className="mt-2 text-xs font-semibold text-[#514740]">No hay opciones coincidentes</p>
          <p className="mt-1 text-[11px] text-[#81756D]">Prueba con otros términos de búsqueda.</p>
        </div>
      )}
    </div>
  );
}

export default function SettingsView({ user }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [search, setSearch] = useState("");
  const isAdmin = user?.role === "admin";
  const query = search.trim().toLocaleLowerCase("es");
  const selectedCategory = SETTINGS_CATEGORIES.find((category) => category.id === selectedCategoryId);
  const visibleCategories = useMemo(
    () => SETTINGS_CATEGORIES.filter((category) => {
      if (!query) return true;
      const options = category.sections.flatMap((section) => section.options).flat().join(" ");
      return `${category.title} ${category.description} ${options}`.toLocaleLowerCase("es").includes(query);
    }),
    [query]
  );

  if (!isAdmin) {
    return (
      <main className="flex-1 w-full px-4 py-4 sm:px-6">
        <section className="mx-auto max-w-2xl rounded-xl border border-[#E8E0D8] bg-white px-5 py-10 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF7E8] text-[#9A5B00]"><LockKeyhole className="h-5 w-5" /></span>
          <h1 className="mt-4 text-lg font-semibold text-[#302923]">Acceso restringido</h1>
          <p className="mt-2 text-sm leading-6 text-[#81756D]">La configuración general está disponible únicamente para el administrador de Kalahari Family.</p>
          <p className="mt-3 text-[11px] leading-5 text-[#9A8E84]">El control de permisos requiere validación en un servicio seguro y no se sustituye con esta restricción visual.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      <section className="rounded-xl border border-[#E8E0D8] bg-white px-5 py-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#F5E8DF] text-[#A95032]">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <div>
            <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">Configuración</h1>
            <p className="mt-1 text-xs leading-5 text-[#81756D] sm:text-sm">Administra las preferencias, accesos e integraciones de Kalahari Family.</p>
          </div>
        </div>
        <label className="relative mt-4 block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
          <span className="sr-only">Buscar configuraciones</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-lg border border-[#E8E0D8] bg-[#FFFCF9] py-2.5 pl-9 pr-3 text-sm text-[#302923] outline-none focus:border-[#A95032] focus:ring-2 focus:ring-[#A95032]/10" placeholder="Buscar configuraciones..." />
        </label>
      </section>

      <aside role="status" className="flex items-start gap-2.5 rounded-lg border border-[#D8E5F6] bg-[#F2F7FE] px-3.5 py-3 text-xs leading-5 text-[#315B89]">
        <CircleAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <p>La aplicación todavía no tiene un servicio central de configuración. Las opciones se muestran como referencia y no se guardan ni cambian conexiones, permisos o preferencias del sistema.</p>
      </aside>

      {selectedCategory ? (
        <SettingsDetail
          category={selectedCategory}
          search={search}
          onBack={() => setSelectedCategoryId("")}
        />
      ) : (
        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#302923]">Categorías</h2>
              <p className="mt-1 text-xs text-[#81756D]">{visibleCategories.length} de {SETTINGS_CATEGORIES.length} categorías</p>
            </div>
          </div>
          {visibleCategories.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {visibleCategories.map((category) => {
                const Icon = category.icon;
                const settingCount = category.sections.reduce((total, section) => total + section.options.length, 0);
                return (
                  <button key={category.id} type="button" onClick={() => setSelectedCategoryId(category.id)} className="group flex min-h-24 items-center justify-between gap-3 rounded-2xl border border-[#EAE5DF]/90 bg-white px-4 py-3.5 text-left shadow-[0_2px_10px_rgba(35,27,24,0.03)] transition-all hover:border-[#D5CCC2] hover:shadow-sm">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl shadow-sm ${category.iconBoxClass}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-semibold text-[#302923] transition-colors group-hover:text-[#231B18]">{category.title}</span>
                        <span className="mt-1 block text-[11px] leading-4 text-[#78716C]">{category.description}</span>
                      </span>
                    </span>
                    <span className="flex-shrink-0 rounded-full bg-[#1C1917] px-2 py-0.5 text-[9.5px] font-semibold text-white">{settingCount} opciones</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[#E8E0D8] bg-white px-4 py-10 text-center">
              <Search className="mx-auto h-5 w-5 text-[#B6AAA0]" />
              <p className="mt-2 text-xs font-semibold text-[#514740]">No encontramos esa configuración</p>
              <p className="mt-1 text-[11px] text-[#81756D]">Revisa la búsqueda o prueba con otra palabra.</p>
            </div>
          )}
        </section>
      )}

      {!selectedCategory && (
        <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E8E0D8] py-3 text-[10px] text-[#9A8E84]">
          <span className="inline-flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> Preferencias</span>
          <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> Recordatorios</span>
          <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" /> Flujos de trabajo</span>
          <span className="inline-flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> Seguridad y datos</span>
        </footer>
      )}
    </main>
  );
}
