import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Bot,
  Send,
  Mic,
  MicOff,
  Paperclip,
  Camera,
  Plus,
  Search,
  History,
  Sparkles,
  Radio,
  Sun,
  FileText,
  Image as ImageIcon,
  X,
  Database,
  ArrowUpRight,
  Info,
  Loader2,
} from "lucide-react";
import { ROLES } from "../../../data/dashboardData";
import CoachActionCard from "../coach/CoachActionCard";
import CoachContextPanel from "../coach/CoachContextPanel";
import CoachVoiceModal from "../coach/CoachVoiceModal";

const HISTORY_FILTERS = ["Todos", "Tema", "Persona", "Proyecto", "Negocio"];

const WORKFLOW_DESTINATIONS = {
  task: { nav: "management", sectionName: "Gestión (Tareas)" },
  project: { nav: "management", sectionName: "Gestión (Proyectos)" },
  maintenance: { nav: "management", sectionName: "Gestión (Mantenimiento)" },
  event: { nav: "calendar", sectionName: "Calendario (Eventos)" },
  fund: { nav: "finance", sectionName: "Finanzas y Aprobaciones" },
  issue: { nav: "management", sectionName: "Gestión (Incidencias)" },
};

const COACH_STORAGE_KEY = "kalahari_coach_sessions_v3";

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

function getCurrentTime() {
  return new Date().toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function loadCoachConversations(initialList) {
  try {
    const raw = localStorage.getItem(COACH_STORAGE_KEY);
    if (!raw) return initialList;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialList;
  } catch {
    return initialList;
  }
}

export default function CoachView({
  user,
  metrics = {},
  tasks = [],
  projects = [],
  events = [],
  approvals = [],
  issues = [],
  maintenance = [],
  reminders = [],
  memoryRecords = [],
  initialPrompt = "",
  onClearInitialPrompt,
  onTriggerFromCoach,
  onNavigateTo,
}) {
  const userRole = user?.role || "admin";
  const currentRole = ROLES.find((r) => r.id === userRole) || ROLES[0];
  const firstName = user?.name?.split(" ")[0] || "Carlos";

  const defaultConversations = useMemo(
    () => [
      {
        id: "conv-new",
        title: "Nueva sesión de asesoría",
        category: "Tema",
        entityTag: "General",
        dateLabel: "Hoy",
        updatedAt: "Hoy",
        pendingFlow: null,
        messages: [],
      },
      {
        id: "conv-passport",
        title: "Renovación del pasaporte de Matteo",
        category: "Persona",
        entityTag: "Matteo M.",
        dateLabel: "Ayer",
        updatedAt: "Ayer, 15:20",
        pendingFlow: null,
        messages: [
          {
            id: "m-pas-1",
            sender: "user",
            timestamp: "15:18",
            text: "¿Qué documentos necesitamos para renovar el pasaporte de Matteo?",
          },
          {
            id: "m-pas-2",
            sender: "coach",
            timestamp: "15:20",
            recordType: "memory",
            text: "Según el proceso administrativo registrado, se requieren partida de nacimiento apostillada, pasaportes de los padres y formulario oficial firmado. El pasaporte actual vence el 2 Ene, 2027.",
            sources: [
              {
                id: "PROC-0078",
                title: "Checklist de nacionalidad y documentación",
                date: "04 de marzo de 2026",
                nav: "resources",
              },
            ],
          },
        ],
      },
      {
        id: "conv-kelly-house",
        title: "Seguimiento construcción casa de Kelly",
        category: "Proyecto",
        entityTag: "Construction",
        dateLabel: "24 Nov",
        updatedAt: "24 Nov, 11:10",
        pendingFlow: null,
        messages: [
          {
            id: "m-kel-1",
            sender: "user",
            timestamp: "11:09",
            text: "¿Qué acordamos con Zeferino sobre la construcción?",
          },
          {
            id: "m-kel-2",
            sender: "coach",
            timestamp: "11:10",
            recordType: "memory",
            text: "Hecho registrado: con Zeferino se acordó la entrega de acabados interiores, instalación eléctrica y pruebas hidráulicas con pago en dos hitos previa inspección técnica.",
            sources: [
              {
                id: "AG-0041",
                title: "Acuerdo con Zeferino sobre terminación de construcción",
                date: "12 de agosto de 2026",
                nav: "management",
              },
            ],
          },
        ],
      },
    ],
    []
  );

  const [conversations, setConversations] = useState(() =>
    loadCoachConversations(defaultConversations)
  );
  const [activeConvId, setActiveConvId] = useState("conv-new");
  const [historySearch, setHistorySearch] = useState("");
  const [historyCategory, setHistoryCategory] = useState("Todos");

  // Panel lateral opcional (inicia cerrado para mantener la interfaz despejada)
  const [activeSidePanel, setActiveSidePanel] = useState(null); // null | "history" | "context"

  const [inputValue, setInputValue] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [coachStatus, setCoachStatus] = useState("ready");
  const [voiceNotice, setVoiceNotice] = useState("");
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const [snoozedIds, setSnoozedIds] = useState([]);
  const [delegatedMap, setDelegatedMap] = useState({});

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(COACH_STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // Ignorar errores de cuota
    }
  }, [conversations]);

  const activeConversation =
    conversations.find((c) => c.id === activeConvId) || conversations[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages?.length, coachStatus]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      110
    )}px`;
  }, [inputValue]);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  // 4 sugerencias dinámicas limpias adaptadas al rol
  const dynamicSuggestions = useMemo(() => {
    const list = [
      "¿Qué debo hacer hoy?",
      "Muéstrame los proyectos que están atrasados.",
    ];
    if (userRole === "admin" || userRole === "family") {
      list.push("¿Hay algún documento que deba renovar?");
    } else {
      list.push("¿Cuándo reparamos por última vez esta bomba?");
    }
    if (userRole === "admin" || userRole === "finance") {
      list.push("¿Cuánto gastamos en alimento para gallinas el mes pasado?");
    } else {
      list.push("Quiero organizar una salida a la ciudad mañana.");
    }
    return list;
  }, [userRole]);

  // Recomendaciones proactivas basadas en datos reales y permisos
  const proactiveRecommendations = useMemo(() => {
    const recs = [];

    const openMaint = maintenance.find((m) => m.status !== "resuelta");
    if (openMaint) {
      recs.push({
        id: `rec-mnt-${openMaint.id}`,
        category: "Mantenimiento",
        severity: openMaint.priority === "high" ? "critical" : "warning",
        whatHappens: `${openMaint.problem} (${openMaint.location}).`,
        whyImportant: "Evita deterioro de las instalaciones y costos mayores.",
        recommendedAction: `Confirmar avance con ${openMaint.assignedTo}.`,
        resolvePrompt: "Busca todas las incidencias relacionadas con el agua.",
      });
    }

    const pendingFunds = approvals.filter((a) => a.status === "pending");
    if (pendingFunds.length > 0 && userRole !== "family") {
      recs.push({
        id: "rec-approvals",
        category: "Finanzas",
        severity: "warning",
        whatHappens: `${pendingFunds.length} solicitudes de fondos esperan revisión.`,
        whyImportant: "Las compras operativas dependen de tu aprobación.",
        recommendedAction: "Revisar montos y autorizar las urgentes.",
        resolvePrompt: "¿Qué debo hacer hoy?",
      });
    }

    const passportRem = reminders.find((r) =>
      r.title.toLowerCase().includes("pasaporte")
    );
    if (passportRem && (userRole === "admin" || userRole === "family")) {
      recs.push({
        id: "rec-passport",
        category: "Documentación",
        severity: "info",
        whatHappens: `${passportRem.title} (${passportRem.date}).`,
        whyImportant: "Los trámites consulares requieren preparación anticipada.",
        recommendedAction: "Iniciar checklist de renovación esta semana.",
        resolvePrompt:
          "Necesito comenzar el registro de nacionalidad portuguesa de Matteo.",
      });
    }

    if (userRole === "admin" || userRole === "finance") {
      recs.push({
        id: "rec-minimarket",
        category: "Negocio",
        severity: "warning",
        whatHappens: "El Mini Market tiene 3 productos bajo inventario mínimo.",
        whyImportant: "Previene quiebre de stock en artículos esenciales.",
        recommendedAction: "Preparar lista de reposición para la próxima compra.",
        resolvePrompt: "Busca información del inventario del Mini Market.",
      });
    }

    return recs
      .filter((r) => !snoozedIds.includes(r.id))
      .map((r) => ({ ...r, delegatedTo: delegatedMap[r.id] || null }));
  }, [maintenance, approvals, reminders, userRole, snoozedIds, delegatedMap]);

  const filteredConversations = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return conversations.filter((c) => {
      if (historyCategory !== "Todos" && c.category !== historyCategory) {
        return false;
      }
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        (c.entityTag || "").toLowerCase().includes(q)
      );
    });
  }, [conversations, historySearch, historyCategory]);

  const updateConversation = (convId, updater) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? updater(c) : c))
    );
  };

  const handleNewConversation = () => {
    const newId = `conv-${Date.now()}`;
    const newConv = {
      id: newId,
      title: "Nueva sesión de asesoría",
      category: "Tema",
      entityTag: "General",
      dateLabel: "Hoy",
      updatedAt: `Hoy, ${getCurrentTime()}`,
      pendingFlow: null,
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(newId);
    setInputValue("");
    setAttachments([]);
    setCoachStatus("ready");
    setActiveSidePanel(null);
  };

  const buildDailyBriefingReply = () => {
    const items = [];
    if (reminders[0]) {
      items.push({
        num: items.length + 1,
        area: "Documentación",
        summary: `${reminders[0].title} (${reminders[0].date}).`,
        actionLabel: "Revisar",
        prompt: "¿Hay algún documento que deba renovar?",
      });
    }
    if (userRole === "admin" || userRole === "finance") {
      const pendingApp = approvals.filter((a) => a.status === "pending").length;
      items.push({
        num: items.length + 1,
        area: "Negocio y Finanzas",
        summary: `Mini Market con 3 productos en mínimo y ${pendingApp} aprobaciones pendientes.`,
        actionLabel: "Ver inventario",
        prompt: "Busca información del inventario del Mini Market.",
      });
    }
    if (events[0]) {
      items.push({
        num: items.length + 1,
        area: "Organización",
        summary: `${events[0].title} — ${events[0].date}, ${events[0].time}.`,
        actionLabel: "Organizar",
        prompt: "Quiero organizar una salida a la ciudad mañana.",
      });
    }
    const openMnt = maintenance.find((m) => m.status !== "resuelta");
    if (openMnt) {
      items.push({
        num: items.length + 1,
        area: "Mantenimiento",
        summary: `${openMnt.problem} (${openMnt.location}).`,
        actionLabel: "Consultar",
        prompt: "Busca todas las incidencias relacionadas con el agua.",
      });
    }

    return {
      recordType: "temporary",
      text: `${getTimeGreeting()}, ${firstName}. Estas son las prioridades recomendadas para hoy:`,
      briefing: items.slice(0, 4),
    };
  };

  const searchKalahariData = (queryText) => {
    const q = queryText.toLowerCase();
    const stopWords = [
      "para", "sobre", "tiene", "todas", "todos", "como", "cuando", "donde",
      "cual", "muestrame", "muéstrame", "busca", "encuentra", "quiero",
    ];
    const tokens = q
      .replace(/[¿?¡!.,]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.includes(w));

    const matchedMemory = memoryRecords.filter((rec) => {
      const h = `${rec.title} ${rec.summary} ${rec.category} ${rec.department} ${(rec.keywords || []).join(" ")}`.toLowerCase();
      return tokens.some((tk) => h.includes(tk));
    });
    const matchedTasks = tasks.filter((t) => {
      const h = `${t.title} ${t.description} ${t.assignedTo} ${t.department}`.toLowerCase();
      return tokens.some((tk) => h.includes(tk));
    });
    const matchedIssues = issues.filter((i) => {
      const h = `${i.title} ${i.description || ""} ${i.responsible} ${i.department}`.toLowerCase();
      return tokens.some((tk) => h.includes(tk));
    });
    const matchedMaint = maintenance.filter((m) => {
      const h = `${m.problem} ${m.location} ${m.assignedTo}`.toLowerCase();
      return tokens.some((tk) => h.includes(tk));
    });
    return { matchedMemory, matchedTasks, matchedIssues, matchedMaint };
  };

  const interpretMessage = (userText, currentAttachments) => {
    const clean = userText.trim();
    const lower = clean.toLowerCase();

    if (currentAttachments && currentAttachments.length > 0) {
      const firstFile = currentAttachments[0];
      return {
        category: "Tema",
        reply: {
          recordType: "pending_action",
          text: `Recibí "${firstFile.name}". La lectura automática por IA está pendiente de backend, pero puedo crear la tarea de clasificación y archivo para tu confirmación:`,
          confirmation: {
            status: "pending",
            workflow: "task",
            typeLabel: "Clasificación de documento",
            workflowSteps: "Carga → Metadatos → Confirmación → Archivo",
            payload: {
              title: `Archivar documento: ${firstFile.name}`,
              description: clean || "Documento adjuntado desde Coach.",
              department: "Household Operations",
              assignedTo: user?.name || "Carlos Morales",
              dueDate: "Hoy, 18:00",
              priority: "medium",
            },
            details: [
              { label: "Archivo", value: firstFile.name, editable: false },
              { label: "Acción", value: `Archivar documento: ${firstFile.name}`, fieldKey: "title" },
              { label: "Departamento", value: "Household Operations", fieldKey: "department" },
            ],
          },
        },
      };
    }

    if (
      lower.includes("qué debo hacer hoy") ||
      lower.includes("que debo hacer hoy") ||
      lower.includes("organizar mi día") ||
      lower.includes("briefing") ||
      lower.includes("asuntos necesitan")
    ) {
      return { category: "Tema", reply: buildDailyBriefingReply() };
    }

    if (
      lower.includes("solicitar") &&
      (lower.includes("dobras") || lower.includes("stn") || lower.includes("$") || lower.includes("fondo") || lower.includes("comprar"))
    ) {
      const numMatch = clean.match(/(\d[\d.,]*)\s*(dobras|stn)?/i);
      const isDobras = lower.includes("dobras") || lower.includes("stn");
      const amountStr = numMatch
        ? isDobras
          ? `${numMatch[1]} STN`
          : `$${numMatch[1]}`
        : "$250.00";
      const business = lower.includes("gallin")
        ? "Egg Production"
        : lower.includes("market")
        ? "Mini Market"
        : "Finance";

      return {
        category: "Negocio",
        reply: {
          recordType: "pending_action",
          text: "Preparé la solicitud de fondos. Puedes editar cualquier dato antes de confirmar:",
          confirmation: {
            status: "pending",
            workflow: "fund",
            typeLabel: "Nueva solicitud de fondos",
            workflowSteps: "Finanzas → Aprobador final → Desembolso",
            payload: {
              title: clean,
              amount: amountStr,
              department: business,
              urgency: lower.includes("urgente") ? "high" : "medium",
            },
            details: [
              { label: "Solicitante", value: user?.name || "Carlos Morales", editable: false },
              { label: "Importe", value: amountStr, fieldKey: "amount" },
              { label: "Motivo", value: clean, fieldKey: "title" },
              { label: "Negocio", value: business, fieldKey: "department" },
            ],
          },
        },
      };
    }

    if (
      lower.includes("grifo") ||
      lower.includes("fuga") ||
      lower.includes("perdiendo agua") ||
      lower.includes("avería")
    ) {
      const loc = lower.includes("kelly") ? "Baño de Kelly" : "Casa Principal";
      return {
        category: "Tema",
        reply: {
          recordType: "pending_action",
          text: "Preparé el reporte de mantenimiento. Confirma para registrarlo en Gestión:",
          confirmation: {
            status: "pending",
            workflow: "maintenance",
            typeLabel: "Solicitud de mantenimiento",
            workflowSteps: "Reporte → Revisión → Asignación → Resolución",
            payload: {
              problem: clean,
              location: loc,
              assignedTo: "Manuel Rivas",
              department: "Maintenance",
              priority: "high",
            },
            details: [
              { label: "Problema", value: clean, fieldKey: "problem" },
              { label: "Ubicación", value: loc, fieldKey: "location" },
              { label: "Responsable", value: "Manuel Rivas", fieldKey: "assignedTo" },
            ],
          },
        },
      };
    }

    if (lower.includes("nacionalidad") || (lower.includes("renovar") && lower.includes("pasaporte"))) {
      const personName = lower.includes("matteo") ? "Matteo" : "Miembro familiar";
      const relevantMem = memoryRecords.find((m) => m.id === "PROC-0078");
      return {
        category: "Persona",
        reply: {
          recordType: "pending_action",
          text: `Preparé el proyecto administrativo para ${personName} y recuperé el checklist usado anteriormente en Kalahari Memory.`,
          sources: relevantMem
            ? [{ id: relevantMem.id, title: relevantMem.title, date: relevantMem.date, nav: relevantMem.nav }]
            : undefined,
          confirmation: {
            status: "pending",
            workflow: "project",
            typeLabel: `Proceso administrativo — ${personName}`,
            workflowSteps: "Identificación → Checklist documentos → Fechas → Seguimiento",
            payload: {
              name: `Registro de nacionalidad portuguesa de ${personName}`,
              leader: user?.name || "Carlos Morales",
              collaborators: "María Morales",
              department: "Household Operations",
              dueDate: "30 Dic, 2026",
              priority: "high",
            },
            details: [
              { label: "Proceso", value: `Registro de nacionalidad portuguesa de ${personName}`, fieldKey: "name" },
              { label: "Responsable", value: user?.name || "Carlos Morales", fieldKey: "leader" },
              { label: "Fecha objetivo", value: "30 Dic, 2026", fieldKey: "dueDate" },
            ],
          },
        },
      };
    }

    if (lower.includes("salida a la ciudad") || lower.includes("organizar una salida") || lower.includes("agendar evento")) {
      return {
        category: "Tema",
        reply: {
          recordType: "pending_action",
          text: "Preparé el evento de salida a la ciudad. Edita o confirma para agregarlo al calendario:",
          confirmation: {
            status: "pending",
            workflow: "event",
            typeLabel: "Salida a la ciudad",
            workflowSteps: "Fecha → Participantes → Vehículo → Confirmación",
            payload: {
              title: "Salida a la ciudad",
              category: "Salidas a la ciudad",
              department: "Transportation",
              date: lower.includes("mañana") ? "Mañana" : "Próximo viernes",
              time: "08:00 AM",
              location: "Centro de la ciudad",
              participants: `${user?.name || "Carlos Morales"}, Juan Pérez`,
            },
            details: [
              { label: "Evento", value: "Salida a la ciudad", fieldKey: "title" },
              { label: "Fecha", value: lower.includes("mañana") ? "Mañana" : "Próximo viernes", fieldKey: "date" },
              { label: "Hora", value: "08:00 AM", fieldKey: "time" },
              { label: "Participantes", value: `${user?.name || "Carlos Morales"}, Juan Pérez`, fieldKey: "participants" },
            ],
          },
        },
      };
    }

    if (lower.includes("proyecto") && (lower.includes("atrasad") || lower.includes("pendiente") || lower.includes("muéstrame"))) {
      const activeList = projects.filter((p) => p.status !== "completado");
      const riskList = activeList.filter((p) => p.status === "en_riesgo" || p.dateBucket === "overdue");
      const listToShow = lower.includes("atrasad") && riskList.length > 0 ? riskList : activeList;
      return {
        category: "Proyecto",
        reply: {
          recordType: "memory",
          text: `Proyectos registrados (${listToShow.length}):`,
          structuredList: listToShow.map((p) => ({
            title: p.name,
            meta: `Líder: ${p.leader} • ${p.progress}% • Límite: ${p.dueDate}`,
            badge: p.status === "en_riesgo" ? "En riesgo" : "Activo",
            isAlert: p.status === "en_riesgo",
            nav: "management",
          })),
        },
      };
    }

    if (lower.includes("crear un proyecto") || lower.includes("nuevo proyecto")) {
      const titleGuess = clean.replace(/quiero crear un proyecto( para)?/i, "").trim() || "Nuevo proyecto operativo";
      return {
        category: "Proyecto",
        reply: {
          recordType: "pending_action",
          text: "Preparé el nuevo proyecto. Revisa el líder y confirma:",
          confirmation: {
            status: "pending",
            workflow: "project",
            typeLabel: "Nuevo proyecto",
            workflowSteps: "Objetivo → Líder → Colaboradores → Seguimiento",
            payload: {
              name: titleGuess,
              leader: user?.name || "Carlos Morales",
              collaborators: "Abdou Diallo",
              department: "Construction",
              dueDate: "20 Dic, 2026",
              priority: "high",
            },
            details: [
              { label: "Proyecto", value: titleGuess, fieldKey: "name" },
              { label: "Líder", value: user?.name || "Carlos Morales", fieldKey: "leader" },
              { label: "Departamento", value: "Construction", fieldKey: "department" },
            ],
          },
        },
      };
    }

    if (lower.includes("documento") && (lower.includes("vence") || lower.includes("renovar"))) {
      return {
        category: "Persona",
        reply: {
          recordType: "memory",
          text: `Vencimientos autorizados encontrados (${reminders.length}):`,
          structuredList: reminders.map((r) => ({
            title: r.title,
            meta: `${r.date} • ${r.action}`,
            badge: r.category,
            isAlert: false,
            nav: "resources",
          })),
        },
      };
    }

    if (lower.includes("incidencia")) {
      const openIssues = issues.filter((i) => i.status === "open");
      const filtered = lower.includes("agua")
        ? openIssues.filter((i) => `${i.title} ${i.description}`.toLowerCase().includes("agua") || `${i.title}`.toLowerCase().includes("fuga") || `${i.title}`.toLowerCase().includes("pozo"))
        : openIssues;
      return {
        category: "Tema",
        reply: {
          recordType: "memory",
          text: `Incidencias críticas abiertas (${filtered.length}):`,
          structuredList: filtered.map((i) => ({
            title: i.title,
            meta: `${i.department} • ${i.responsible}`,
            badge: "Crítica",
            isAlert: true,
            nav: "management",
          })),
        },
      };
    }

    const { matchedMemory, matchedTasks, matchedIssues, matchedMaint } = searchKalahariData(clean);
    if (matchedMemory.length > 0) {
      const top = matchedMemory[0];
      return {
        category: top.category === "Registro de negocio" || top.category === "Transacción financiera" ? "Negocio" : "Tema",
        reply: {
          recordType: "memory",
          text: `Hecho registrado:\n${top.summary}`,
          sources: matchedMemory.slice(0, 2).map((m) => ({
            id: m.id,
            title: m.title,
            date: m.date,
            nav: m.nav,
          })),
        },
      };
    }

    if (matchedTasks.length + matchedIssues.length + matchedMaint.length > 0) {
      const combined = [
        ...matchedTasks.map((t) => ({ title: t.title, meta: `Tarea • ${t.assignedTo} • ${t.dueDate}`, badge: "Tarea", isAlert: false, nav: "management" })),
        ...matchedIssues.map((i) => ({ title: i.title, meta: `Incidencia • ${i.responsible}`, badge: "Crítica", isAlert: true, nav: "management" })),
        ...matchedMaint.map((m) => ({ title: m.problem, meta: `Mantenimiento • ${m.location}`, badge: "Mantenimiento", isAlert: false, nav: "management" })),
      ].slice(0, 4);

      return {
        category: "Tema",
        reply: {
          recordType: "memory",
          text: `Registros encontrados (${combined.length}):`,
          structuredList: combined,
        },
      };
    }

    return {
      category: "Tema",
      reply: {
        recordType: "temporary",
        text: `Entendido: "${clean}". ¿Deseas que lo registre como tarea, mantenimiento, evento o solicitud de fondos, o prefieres consultar tu briefing del día?`,
      },
    };
  };

  const handleSendMessage = (customText) => {
    const textToSend = (customText ?? inputValue).trim();
    const currentFiles = [...attachments];
    if (!textToSend && currentFiles.length === 0) return;

    const time = getCurrentTime();
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      sender: "user",
      timestamp: time,
      text: textToSend || "Archivo adjunto compartido.",
      attachments: currentFiles,
    };

    const convId = activeConversation.id;
    updateConversation(convId, (conv) => ({
      ...conv,
      title:
        conv.messages.length === 0
          ? (textToSend || currentFiles[0]?.name || "Consulta").slice(0, 36)
          : conv.title,
      updatedAt: `Hoy, ${time}`,
      messages: [...conv.messages, userMsg],
    }));

    if (!customText) setInputValue("");
    setAttachments([]);
    setCoachStatus("analyzing");

    setTimeout(() => {
      const { category, reply } = interpretMessage(textToSend, currentFiles);
      const coachMsg = {
        id: `msg-c-${Date.now() + 1}`,
        sender: "coach",
        timestamp: getCurrentTime(),
        ...reply,
      };
      updateConversation(convId, (conv) => ({
        ...conv,
        category: conv.messages.length <= 1 ? category : conv.category,
        updatedAt: `Hoy, ${getCurrentTime()}`,
        messages: [...conv.messages, coachMsg],
      }));
      setCoachStatus(reply.confirmation ? "waiting" : "ready");
    }, 260);
  };

  const handleConfirmCard = (messageId, updatedConfirmation) => {
    if (onTriggerFromCoach) {
      onTriggerFromCoach(updatedConfirmation.workflow, updatedConfirmation.payload);
    }
    const dest =
      WORKFLOW_DESTINATIONS[updatedConfirmation.workflow] ||
      WORKFLOW_DESTINATIONS.task;

    updateConversation(activeConversation.id, (conv) => ({
      ...conv,
      messages: conv.messages.map((m) =>
        m.id === messageId
          ? {
              ...m,
              recordType: "permanent",
              confirmation: {
                ...updatedConfirmation,
                status: "confirmed",
                destinationNav: dest.nav,
                destinationName: dest.sectionName,
              },
            }
          : m
      ),
    }));
    setCoachStatus("ready");
  };

  const handleCancelCard = (messageId) => {
    updateConversation(activeConversation.id, (conv) => ({
      ...conv,
      messages: conv.messages.map((m) =>
        m.id === messageId
          ? { ...m, confirmation: { ...m.confirmation, status: "cancelled" } }
          : m
      ),
    }));
    setCoachStatus("ready");
  };

  const handleFilesSelected = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const mapped = Array.from(fileList).map((f) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name || "captura.png",
      size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      isImage: f.type.startsWith("image/"),
    }));
    setAttachments((prev) => [...prev, ...mapped]);
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === "file") {
        const file = items[i].getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      handleFilesSelected(files);
    }
  };

  const handleToggleVoiceDictation = () => {
    setVoiceNotice("");
    if (coachStatus === "listening") {
      recognitionRef.current?.stop();
      setCoachStatus("ready");
      return;
    }

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceNotice(
        "El dictado por voz no está disponible en este navegador. La transcripción en servidor está pendiente de integración."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "es-ES";
      recognition.interimResults = false;
      recognition.onstart = () => setCoachStatus("listening");
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
          setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
        setCoachStatus("ready");
      };
      recognition.onerror = () => {
        setVoiceNotice("No se pudo acceder al micrófono. Revisa los permisos del navegador.");
        setCoachStatus("ready");
      };
      recognition.onend = () => setCoachStatus((s) => (s === "listening" ? "ready" : s));
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setVoiceNotice("No se pudo iniciar la grabación de voz.");
      setCoachStatus("ready");
    }
  };

  const isEmptySession = activeConversation.messages.length === 0;

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-3 flex flex-col min-h-0 overflow-hidden">
      <div className="flex gap-3.5 flex-1 min-h-0 overflow-hidden">
        {/* ÁREA PRINCIPAL DE CONVERSACIÓN (ocupa todo el protagonismo) */}
        <section className="flex-1 min-w-0 bg-white border border-[#E5DFD7] rounded-xl flex flex-col h-full min-h-0 overflow-hidden">
          {/* Barra superior minimalista con paleta Kalahari */}
          <div className="px-4 py-2.5 border-b border-[#EDE7DF] flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveSidePanel((p) => (p === "history" ? null : "history"))
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors ${
                  activeSidePanel === "history"
                    ? "bg-[#231B18] text-white border-[#231B18]"
                    : "bg-[#FAF7F3] text-[#231B18] border-[#E5DFD7] hover:bg-[#F2EBE2]"
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Historial</span>
              </button>

              <button
                type="button"
                onClick={handleNewConversation}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo chat</span>
              </button>

              {coachStatus !== "ready" && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FAF3EC] border border-[#E5D0C0] text-[11px] font-semibold text-[#A35232]">
                  {coachStatus === "analyzing" && (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  )}
                  {coachStatus === "listening"
                    ? "Escuchando..."
                    : coachStatus === "analyzing"
                    ? "Analizando..."
                    : "Esperando confirmación"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSendMessage("¿Qué debo hacer hoy?")}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#FAF7F3] hover:bg-[#F2EBE2] border border-[#E5DFD7] text-[#231B18] text-xs font-semibold transition-colors"
              >
                <Sun className="w-3.5 h-3.5 text-[#A35232]" />
                <span className="hidden sm:inline">Briefing</span>
              </button>

              <button
                type="button"
                onClick={() => setVoiceModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#FAF7F3] hover:bg-[#F2EBE2] border border-[#E5DFD7] text-[#231B18] text-xs font-semibold transition-colors"
                title="Conversación por voz"
              >
                <Radio className="w-3.5 h-3.5 text-[#2F6F4E]" />
                <span className="hidden sm:inline">Voz</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveSidePanel((p) => (p === "context" ? null : "context"))
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors ${
                  activeSidePanel === "context"
                    ? "bg-[#231B18] text-white border-[#231B18]"
                    : "bg-[#FAF7F3] text-[#231B18] border-[#E5DFD7] hover:bg-[#F2EBE2]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#A35232]" />
                <span className="hidden sm:inline">Recomendaciones</span>
                {proactiveRecommendations.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-[#A35232] text-white text-[10px] font-bold">
                    {proactiveRecommendations.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Lienzo de conversación limpio y sereno */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-6 bg-[#FDFBF9]">
            {isEmptySession ? (
              <div className="max-w-xl mx-auto h-full flex flex-col justify-center space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-10 h-10 rounded-lg bg-[#A35232] text-white flex items-center justify-center mx-auto">
                    <Bot className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#A35232]">
                    Kalahari Coach
                  </p>
                  <h1 className="headline-font text-2xl sm:text-[26px] font-medium text-[#231B18] leading-snug">
                    {getTimeGreeting()}, {firstName}. ¿En qué puedo ayudarte hoy?
                  </h1>
                  <p className="text-xs text-[#6E655E]">
                    Tu asesor personal para organizar, resolver y mejorar todo lo que haces.
                  </p>
                </div>

                {/* 4 sugerencias limpias adaptadas al perfil */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {dynamicSuggestions.map((sug, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(sug)}
                      className="text-left px-3.5 py-3 rounded-lg bg-white hover:bg-[#FAF7F3] border border-[#E5DFD7] hover:border-[#A35232] text-xs font-medium text-[#231B18] transition-colors flex items-center justify-between gap-2 group"
                    >
                      <span className="leading-snug">{sug}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#A8A29E] group-hover:text-[#A35232] flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto space-y-4">
                {activeConversation.messages.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-2.5 ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isUser && (
                        <div className="w-7 h-7 rounded-md bg-[#231B18] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                      )}

                      <div
                        className={`max-w-[88%] sm:max-w-[80%] rounded-lg px-4 py-3 text-[13px] leading-relaxed ${
                          isUser
                            ? "bg-[#A35232] text-white"
                            : "bg-white border border-[#E5DFD7] text-[#231B18]"
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.text}</p>

                        {/* Adjuntos */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {msg.attachments.map((att) => (
                              <span
                                key={att.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 text-[11px] text-white"
                              >
                                {att.isImage ? (
                                  <ImageIcon className="w-3 h-3" />
                                ) : (
                                  <FileText className="w-3 h-3" />
                                )}
                                {att.name}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Briefing diario */}
                        {msg.briefing && msg.briefing.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {msg.briefing.map((item) => (
                              <div
                                key={item.num}
                                className="p-2.5 rounded-md bg-[#FAF7F3] border border-[#E5DFD7] border-l-4 border-l-[#A35232] flex items-center justify-between gap-2.5"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#231B18]">
                                    {item.num}. {item.area}
                                  </p>
                                  <p className="text-[11.5px] text-[#4A433E] mt-0.5">
                                    {item.summary}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleSendMessage(item.prompt)}
                                  className="px-2.5 py-1 rounded bg-[#231B18] hover:bg-[#A35232] text-white text-[11px] font-semibold flex-shrink-0 transition-colors"
                                >
                                  {item.actionLabel}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Resultados estructurados */}
                        {msg.structuredList && msg.structuredList.length > 0 && (
                          <div className="mt-3 border border-[#E5DFD7] rounded-md divide-y divide-[#EDE7DF]">
                            {msg.structuredList.map((row, idx) => (
                              <div
                                key={idx}
                                className="p-2.5 flex items-center justify-between gap-2 bg-[#FAF7F3]/70"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase text-white ${
                                        row.isAlert ? "bg-[#B91C1C]" : "bg-[#231B18]"
                                      }`}
                                    >
                                      {row.badge}
                                    </span>
                                    <p className="text-xs font-semibold text-[#231B18] truncate">
                                      {row.title}
                                    </p>
                                  </div>
                                  <p className="text-[11px] text-[#6E655E] mt-0.5">
                                    {row.meta}
                                  </p>
                                </div>
                                {row.nav && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigateTo && onNavigateTo(row.nav)}
                                    className="px-2 py-1 rounded bg-white hover:bg-[#A35232] hover:text-white border border-[#DDD5CB] text-[10.5px] font-semibold text-[#231B18] flex-shrink-0 transition-colors"
                                  >
                                    Ver
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Fuentes trazables de Kalahari Memory */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-2.5 space-y-1.5">
                            {msg.sources.map((src) => (
                              <div
                                key={src.id}
                                className="px-3 py-2 rounded-md bg-[#FAF7F3] border border-[#E5DFD7] border-l-4 border-l-[#2F6F4E] flex items-center justify-between gap-2 text-[11px]"
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#231B18] truncate">
                                    Fuente: #{src.id} • {src.title}
                                  </p>
                                  <p className="text-[#6E655E]">{src.date}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onNavigateTo && onNavigateTo(src.nav)}
                                  className="text-[#2F6F4E] font-bold hover:underline flex-shrink-0"
                                >
                                  Ver registro
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Tarjeta de acción editable */}
                        {msg.confirmation && (
                          <CoachActionCard
                            confirmation={msg.confirmation}
                            onConfirm={(updated) =>
                              handleConfirmCard(msg.id, updated)
                            }
                            onCancel={() => handleCancelCard(msg.id)}
                            onNavigate={onNavigateTo}
                          />
                        )}

                        <span
                          className={`block text-[10px] mt-1.5 ${
                            isUser ? "text-white/75 text-right" : "text-[#8C837A]"
                          }`}
                        >
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Aviso de voz */}
          {voiceNotice && (
            <div className="px-4 py-2 bg-[#FAF7F3] border-t border-[#E5DFD7] flex items-center justify-between gap-2 text-xs text-[#4A433E] flex-shrink-0">
              <span className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-[#A35232] flex-shrink-0" />
                {voiceNotice}
              </span>
              <button
                type="button"
                onClick={() => setVoiceNotice("")}
                className="text-[#6E655E] hover:text-[#231B18]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Adjuntos previos */}
          {attachments.length > 0 && (
            <div className="px-4 py-2 bg-[#FAF7F3] border-t border-[#E5DFD7] flex flex-wrap gap-1.5 flex-shrink-0">
              {attachments.map((att) => (
                <span
                  key={att.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-[#DDD5CB] text-xs text-[#231B18]"
                >
                  {att.isImage ? (
                    <ImageIcon className="w-3.5 h-3.5 text-[#A35232]" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[#A35232]" />
                  )}
                  <span className="max-w-[140px] truncate">{att.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments((prev) => prev.filter((x) => x.id !== att.id))
                    }
                    className="text-[#78716C] hover:text-[#B91C1C]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Campo de entrada inteligente — limpio y compacto */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 sm:px-5 sm:py-3.5 bg-white border-t border-[#EDE7DF] flex-shrink-0"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = "";
              }}
            />

            <div className="max-w-2xl mx-auto flex items-end gap-2 bg-[#FAF8F5] border border-[#D8CFC4] focus-within:border-[#A35232] focus-within:bg-white rounded-lg p-1.5 transition-colors">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-8 h-8 rounded-md text-[#6E655E] hover:bg-[#EFE9E1] hover:text-[#231B18] flex items-center justify-center flex-shrink-0"
                title="Adjuntar documento"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="w-8 h-8 rounded-md text-[#6E655E] hover:bg-[#EFE9E1] hover:text-[#231B18] flex items-center justify-center flex-shrink-0"
                title="Fotografía"
              >
                <Camera className="w-4 h-4" />
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Cuéntame qué necesitas, qué problema tienes o qué quieres organizar..."
                className="flex-1 bg-transparent px-1.5 py-1.5 text-[13px] text-[#231B18] placeholder:text-[#8C837A] focus:outline-none resize-none leading-snug"
              />

              <button
                type="button"
                onClick={handleToggleVoiceDictation}
                className={`w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 transition-colors ${
                  coachStatus === "listening"
                    ? "bg-[#B91C1C] text-white"
                    : "text-[#6E655E] hover:bg-[#EFE9E1] hover:text-[#231B18]"
                }`}
                title="Mensaje de voz"
              >
                {coachStatus === "listening" ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <button
                type="submit"
                disabled={!inputValue.trim() && attachments.length === 0}
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-md bg-[#A35232] hover:bg-[#8B4522] disabled:opacity-40 text-white text-xs font-semibold transition-colors flex-shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </div>
          </form>
        </section>

        {/* PANEL LATERAL DESPLEGABLE (solo cuando el usuario elige Historial o Recomendaciones) */}
        {activeSidePanel === "history" && (
          <aside className="hidden lg:flex flex-col w-72 flex-shrink-0 h-full min-h-0 bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5DFD7] bg-[#FAF7F3] flex items-center justify-between">
              <h3 className="headline-font text-sm font-bold text-[#231B18]">
                Historial
              </h3>
              <button
                type="button"
                onClick={() => setActiveSidePanel(null)}
                className="p-1 rounded text-[#6E655E] hover:bg-[#EDE7DF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2 border-b border-[#EDE7DF]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8C837A] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Buscar conversación..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#E5DFD7] rounded-md text-[#231B18] focus:outline-none focus:border-[#A35232]"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {HISTORY_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setHistoryCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      historyCategory === cat
                        ? "bg-[#231B18] text-white"
                        : "bg-[#FAF7F3] text-[#6E655E] border border-[#E5DFD7]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#EDE7DF]">
              {filteredConversations.map((conv) => {
                const selected = conv.id === activeConversation.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setActiveConvId(conv.id)}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors border-l-4 ${
                      selected
                        ? "bg-[#FAF3EC] border-l-[#A35232]"
                        : "bg-white border-l-transparent hover:bg-[#FAF7F3]"
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#231B18] truncate">
                      {conv.title}
                    </p>
                    <p className="text-[10.5px] text-[#6E655E] mt-0.5">
                      {conv.category} • {conv.updatedAt}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="p-2.5 bg-[#FAF7F3] border-t border-[#E5DFD7] text-[10.5px] text-[#6E655E] flex items-start gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#2F6F4E] flex-shrink-0 mt-0.5" />
              <span>Registros confirmados se guardan en Kalahari Memory.</span>
            </div>
          </aside>
        )}

        {activeSidePanel === "context" && (
          <aside className="hidden lg:flex flex-col w-80 flex-shrink-0 h-full min-h-0">
            <CoachContextPanel
              userRole={userRole}
              roleLabel={currentRole?.label || "Miembro"}
              metrics={metrics}
              reminders={reminders}
              proactiveRecommendations={proactiveRecommendations}
              onResolveNow={(rec) => {
                setActiveSidePanel(null);
                handleSendMessage(
                  rec.resolvePrompt || `Ayúdame a resolver: ${rec.whatHappens}`
                );
              }}
              onSnoozeRecommendation={(id) => setSnoozedIds((p) => [...p, id])}
              onDelegateRecommendation={(rec, person) => {
                setDelegatedMap((p) => ({ ...p, [rec.id]: person }));
                if (onTriggerFromCoach) {
                  onTriggerFromCoach("task", {
                    title: `Seguimiento delegado: ${rec.whatHappens}`,
                    assignedTo: person,
                    department: "Household Operations",
                    dueDate: "Hoy, 18:00",
                    priority: "high",
                  });
                }
              }}
              onClosePanel={() => setActiveSidePanel(null)}
            />
          </aside>
        )}
      </div>

      {/* Drawer móvil/tablet cuando se abre Historial o Recomendaciones */}
      {activeSidePanel && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#231B18]/45"
            onClick={() => setActiveSidePanel(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-[90vw] h-full p-2 ml-auto">
            {activeSidePanel === "context" ? (
              <CoachContextPanel
                userRole={userRole}
                roleLabel={currentRole?.label || "Miembro"}
                metrics={metrics}
                reminders={reminders}
                proactiveRecommendations={proactiveRecommendations}
                onResolveNow={(rec) => {
                  setActiveSidePanel(null);
                  handleSendMessage(
                    rec.resolvePrompt || `Ayúdame a resolver: ${rec.whatHappens}`
                  );
                }}
                onSnoozeRecommendation={(id) => setSnoozedIds((p) => [...p, id])}
                onDelegateRecommendation={(rec, person) => {
                  setDelegatedMap((p) => ({ ...p, [rec.id]: person }));
                  if (onTriggerFromCoach) {
                    onTriggerFromCoach("task", {
                      title: `Seguimiento delegado: ${rec.whatHappens}`,
                      assignedTo: person,
                      department: "Household Operations",
                      dueDate: "Hoy, 18:00",
                      priority: "high",
                    });
                  }
                }}
                onClosePanel={() => setActiveSidePanel(null)}
              />
            ) : (
              <div className="flex flex-col h-full bg-white border border-[#E5DFD7] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E5DFD7] bg-[#FAF7F3] flex items-center justify-between">
                  <h3 className="headline-font text-sm font-bold text-[#231B18]">
                    Historial
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveSidePanel(null)}
                    className="p-1 rounded text-[#6E655E]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-[#EDE7DF]">
                  {filteredConversations.map((conv) => (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => {
                        setActiveConvId(conv.id);
                        setActiveSidePanel(null);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-[#FAF7F3]"
                    >
                      <p className="text-xs font-semibold text-[#231B18] truncate">
                        {conv.title}
                      </p>
                      <p className="text-[10.5px] text-[#6E655E] mt-0.5">
                        {conv.category} • {conv.updatedAt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <CoachVoiceModal
        isOpen={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onSwitchToText={() => {
          setVoiceModalOpen(false);
          setTimeout(() => textareaRef.current?.focus(), 60);
        }}
      />
    </main>
  );
}
