import { generateId } from "../auth/crypto.js";
import {
  filterTasksForSession,
  hasPermission,
  PERMISSIONS,
  sanitizePersonForRole,
} from "../auth/rbac.js";
import { extractDateFromText, extractTimeFromText } from "../ai/aiService.js";

// Reglas deterministas de campos obligatorios por herramienta de Fase 1.
const TOOL_REQUIRED_FIELDS = {
  create_task: ["title", "dueDate"],
  create_event: ["title", "eventDate"],
};

const FIELD_PROMPTS = {
  es: {
    title: "¿Cuál es el título o acción principal?",
    dueDate: "¿Para qué fecha necesitas esta tarea? (por ejemplo: hoy, mañana o YYYY-MM-DD)",
    eventDate: "¿En qué fecha será el evento? (por ejemplo: hoy, mañana o YYYY-MM-DD)",
  },
  en: {
    title: "What is the title or main action?",
    dueDate: "What due date should I set for this task? (for example: today, tomorrow, or YYYY-MM-DD)",
    eventDate: "What date should I schedule this event for? (for example: today, tomorrow, or YYYY-MM-DD)",
  },
  pt: {
    title: "Qual é o título ou ação principal?",
    dueDate: "Para qual data devo definir esta tarefa? (por exemplo: hoje, amanhã ou YYYY-MM-DD)",
    eventDate: "Para qual data devo agendar este evento? (por exemplo: hoje, amanhã ou YYYY-MM-DD)",
  },
};

const LOCALIZED_COPY = {
  es: {
    confirmTaskTitle: "Confirmar nueva tarea",
    confirmEventTitle: "Confirmar nuevo evento",
    dateLabel: "Fecha",
    ownerLabel: "Responsable",
    duplicateWarning: (title) =>
      `Ya existe un registro similar ("${title}"). Confirma solo si deseas crear uno adicional.`,
    preparedRecord: "He preparado el registro. Revisa y confirma para guardarlo.",
    dailyBrief: (t, e) =>
      `Tienes ${t} tarea${t === 1 ? "" : "s"} pendiente${t === 1 ? "" : "s"} y ${e} evento${e === 1 ? "" : "s"} programado${e === 1 ? "" : "s"}.`,
    searchFound: (n) => `Encontré ${n} resultado${n === 1 ? "" : "s"} autorizado${n === 1 ? "" : "s"}.`,
    searchEmpty: "No encontré registros autorizados que coincidan con tu consulta.",
    fallbackHelp:
      "Puedo crear tareas o eventos, buscar registros autorizados o mostrarte tu resumen del día. Indícame qué necesitas.",
  },
  en: {
    confirmTaskTitle: "Confirm new task",
    confirmEventTitle: "Confirm new event",
    dateLabel: "Date",
    ownerLabel: "Owner",
    duplicateWarning: (title) =>
      `A similar record already exists ("${title}"). Confirm only if you want to create another one.`,
    preparedRecord: "I've prepared this record for you. Review and confirm to save it.",
    dailyBrief: (t, e) =>
      `You have ${t} pending task${t === 1 ? "" : "s"} and ${e} upcoming event${e === 1 ? "" : "s"}.`,
    searchFound: (n) => `I found ${n} authorized result${n === 1 ? "" : "s"}.`,
    searchEmpty: "I couldn't find any authorized records matching your query.",
    fallbackHelp:
      "I can help you plan your day, create tasks or events, search your household records, or chat through ideas. What would you like to work on?",
  },
  pt: {
    confirmTaskTitle: "Confirmar nova tarefa",
    confirmEventTitle: "Confirmar novo evento",
    dateLabel: "Data",
    ownerLabel: "Responsável",
    duplicateWarning: (title) =>
      `Já existe um registo semelhante ("${title}"). Confirme apenas se deseja criar outro.`,
    preparedRecord: "Preparei o registo para si. Reveja e confirme para guardar.",
    dailyBrief: (t, e) =>
      `Tem ${t} tarefa${t === 1 ? "" : "s"} pendente${t === 1 ? "" : "s"} e ${e} evento${e === 1 ? "" : "s"} agendado${e === 1 ? "" : "s"}.`,
    searchFound: (n) => `Encontrei ${n} resultado${n === 1 ? "" : "s"} autorizado${n === 1 ? "" : "s"}.`,
    searchEmpty: "Não encontrei registos autorizados que correspondam à sua pesquisa.",
    fallbackHelp:
      "Posso criar tarefas ou eventos, pesquisar registos autorizados ou mostrar o resumo do dia. Como posso ajudar?",
  },
};

function getLocaleBucket(locale) {
  const code = String(locale || "es").slice(0, 2).toLowerCase();
  return FIELD_PROMPTS[code] ? code : "es";
}

function detectMessageLanguage(message, fallbackLocale, aiDetectedLang = "") {
  const aiCode = String(aiDetectedLang || "").slice(0, 2).toLowerCase();
  if (FIELD_PROMPTS[aiCode]) return aiCode;
  const text = String(message || "").trim();
  const lower = text.toLowerCase();
  if (/[¿¡ñáéíóú]|\b(hola|buenos días|buenas tardes|tarea|mañana|qué|cómo|puedes|ayúdame|necesito|quiero|resumen)\b/i.test(lower)) {
    return "es";
  }
  if (/[ãõç]|\b(olá|bom dia|tarefa|amanhã|preciso|quero|pode|ajudar)\b/i.test(lower)) {
    return "pt";
  }
  if (/\b(hi|hello|hey|please|task|event|tomorrow|today|what|how|can you|help me|could you|schedule|create|plan|thanks|thank you|good morning|good evening)\b/i.test(lower)) {
    return "en";
  }
  return getLocaleBucket(fallbackLocale);
}

function getMissingFields(toolName, payload) {
  const required = TOOL_REQUIRED_FIELDS[toolName] || [];
  return required.filter((field) => !String(payload?.[field] || "").trim());
}

async function buildAuthorizedContext(store, session) {
  const orgId = session.organizationId;
  const [peopleRecords, locations, departments, taskRecords, events] = await Promise.all([
    hasPermission(session.roleCode, PERMISSIONS.PEOPLE_READ)
      ? store.listPeople(orgId)
      : [],
    hasPermission(session.roleCode, PERMISSIONS.LOCATIONS_READ)
      ? store.listLocations(orgId)
      : [],
    hasPermission(session.roleCode, PERMISSIONS.DEPARTMENTS_READ)
      ? store.listDepartments(orgId)
      : [],
    hasPermission(session.roleCode, PERMISSIONS.TASKS_READ)
      ? store.listTasks(orgId)
      : [],
    hasPermission(session.roleCode, PERMISSIONS.EVENTS_READ)
      ? store.listEvents(orgId)
      : [],
  ]);
  const people = peopleRecords.map((person) =>
    sanitizePersonForRole(person, session.roleCode)
  );
  const tasks = filterTasksForSession(taskRecords, session);

  return {
    userName: session.displayName || "",
    people,
    locations,
    departments,
    tasks,
    events,
  };
}

function findPotentialDuplicate(toolName, payload, context) {
  const title = String(payload?.title || "").trim().toLowerCase();
  if (!title) return null;

  if (toolName === "create_task") {
    const match = context.tasks.find(
      (t) => t.status !== "completed" && t.title.toLowerCase() === title
    );
    return match ? { entityType: "task", id: match.id, title: match.title } : null;
  }
  if (toolName === "create_event") {
    const match = context.events.find(
      (e) =>
        e.title.toLowerCase() === title &&
        (!payload.eventDate || e.eventDate === payload.eventDate)
    );
    return match ? { entityType: "event", id: match.id, title: match.title } : null;
  }
  return null;
}

function mergeFollowUpAnswer(workflow, message, context) {
  const payload = { ...workflow.payload };
  const missing = workflow.missingFields || [];
  const firstMissing = missing[0];

  if (firstMissing === "dueDate" || firstMissing === "eventDate") {
    const parsedDate = extractDateFromText(message);
    if (parsedDate) {
      payload[firstMissing] = parsedDate;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(message.trim())) {
      payload[firstMissing] = message.trim();
    }
    const parsedTime = extractTimeFromText(message);
    if (parsedTime && workflow.toolName === "create_event" && !payload.eventTime) {
      payload.eventTime = parsedTime;
    }
  } else if (firstMissing === "title" && message.trim()) {
    payload.title = message.trim();
  }

  // Enriquecer persona si aparece en la respuesta
  if (workflow.toolName === "create_task" && !payload.ownerName) {
    const foundPerson = context.people.find((p) => {
      const n = (p.preferredName || p.legalName || "").toLowerCase();
      return n && message.toLowerCase().includes(n.split(" ")[0]);
    });
    if (foundPerson) {
      payload.ownerPersonId = foundPerson.id;
      payload.ownerName = foundPerson.preferredName || foundPerson.legalName;
    }
  }

  return payload;
}

function buildConfirmationCard(workflow, duplicate, lang = "es") {
  const copy = LOCALIZED_COPY[lang] || LOCALIZED_COPY.es;
  const isTask = workflow.toolName === "create_task";
  return {
    workflowId: workflow.id,
    toolName: workflow.toolName,
    title: isTask ? copy.confirmTaskTitle : copy.confirmEventTitle,
    summary: isTask
      ? `${workflow.payload.title} · ${copy.dateLabel}: ${workflow.payload.dueDate}${
          workflow.payload.ownerName ? ` · ${copy.ownerLabel}: ${workflow.payload.ownerName}` : ""
        }`
      : `${workflow.payload.title} · ${copy.dateLabel}: ${workflow.payload.eventDate}${
          workflow.payload.eventTime ? ` ${workflow.payload.eventTime}` : ""
        }`,
    payload: workflow.payload,
    confidence: workflow.confidence,
    duplicateWarning: duplicate ? copy.duplicateWarning(duplicate.title) : null,
    actions: ["confirm", "edit", "cancel"],
  };
}

export function createWorkflowEngine({ store, aiService }) {
  return {
    async processCoachMessage({ session, message, locale, workflowId = null, history = [] }) {
      if (!hasPermission(session.roleCode, PERMISSIONS.COACH_USE)) {
        throw Object.assign(new Error("No tienes permiso para usar Kalahari Coach."), {
          statusCode: 403,
        });
      }

      let lang = detectMessageLanguage(message, locale || session.preferredLocale);
      let copy = LOCALIZED_COPY[lang] || LOCALIZED_COPY.es;
      const context = await buildAuthorizedContext(store, session);

      // 1. Evaluar primero la intención del mensaje para evitar secuestrar preguntas no relacionadas
      const trimmedMessage = String(message || "").trim();
      const pendingWorkflow = workflowId
        ? await store.getWorkflowById(session.organizationId, workflowId)
        : await store.getLatestPendingWorkflowForUser(
            session.organizationId,
            session.userId
          );

      let cachedInterpretation = null;

      if (
        pendingWorkflow &&
        pendingWorkflow.actorUserId === session.userId &&
        pendingWorkflow.currentState === "needs_info"
      ) {
        if (/^(cancel|cancelar|descartar|olvida|olvidalo|olvídalo|never\s*mind|abort)$/i.test(trimmedMessage)) {
          await store.updateWorkflow(session.organizationId, pendingWorkflow.id, {
            currentState: "cancelled",
          });
          return {
            state: "cancelled",
            workflowId: pendingWorkflow.id,
            missingFields: [],
            reply:
              lang === "en"
                ? "Pending draft cancelled. How else can I help?"
                : lang === "pt"
                  ? "Rascunho pendente cancelado. Como mais posso ajudar?"
                  : "Borrador pendiente cancelado. ¿En qué más puedo ayudarte?",
            confirmationCard: null,
          };
        }

        const probeIntent = await aiService.interpretCommand({ message, context, history });
        cachedInterpretation = probeIntent;
        const isDistinctNewQuery =
          probeIntent.toolName === "daily_brief" ||
          probeIntent.toolName === "search" ||
          Boolean(probeIntent.payload?.outOfScopeDomain) ||
          (!workflowId &&
            (probeIntent.toolName === "create_task" || probeIntent.toolName === "create_event") &&
            Boolean(probeIntent.payload?.title) &&
            probeIntent.confidence >= 0.85);

        if (!isDistinctNewQuery) {
          const mergedPayload = mergeFollowUpAnswer(pendingWorkflow, message, context);
          const remaining = getMissingFields(pendingWorkflow.toolName, mergedPayload);

          if (remaining.length > 0) {
            const updated = await store.updateWorkflow(session.organizationId, pendingWorkflow.id, {
              currentState: "needs_info",
              payload: mergedPayload,
              missingFields: remaining,
            });
            return {
              state: "needs_info",
              workflowId: updated.id,
              missingFields: remaining,
              reply: FIELD_PROMPTS[lang][remaining[0]],
              confirmationCard: null,
            };
          }

          const updated = await store.updateWorkflow(session.organizationId, pendingWorkflow.id, {
            currentState: "awaiting_confirmation",
            payload: mergedPayload,
            missingFields: [],
          });
          const duplicate = findPotentialDuplicate(updated.toolName, updated.payload, context);
          return {
            state: "awaiting_confirmation",
            workflowId: updated.id,
            missingFields: [],
            reply: copy.preparedRecord,
            confirmationCard: buildConfirmationCard(updated, duplicate, lang),
          };
        }
      }

      // 2. Interpretar nuevo comando mediante la capa de IA (con contexto filtrado por permisos)
      const interpreted =
        cachedInterpretation ||
        (await aiService.interpretCommand({ message, context, history }));
      lang = detectMessageLanguage(
        message,
        locale || session.preferredLocale,
        interpreted.detectedLanguage
      );
      copy = LOCALIZED_COPY[lang] || LOCALIZED_COPY.es;
      const aiReply =
        typeof interpreted.reply === "string" && interpreted.reply.trim()
          ? interpreted.reply.trim()
          : "";

      if (interpreted.toolName === "daily_brief") {
        const pendingTasks = context.tasks.filter((t) => t.status !== "completed").slice(0, 5);
        const upcomingEvents = context.events.slice(0, 5);
        return {
          state: "answered",
          workflowId: null,
          missingFields: [],
          reply: aiReply || copy.dailyBrief(pendingTasks.length, upcomingEvents.length),
          brief: { tasks: pendingTasks, events: upcomingEvents },
          confirmationCard: null,
        };
      }

      if (interpreted.toolName === "search") {
        const q = String(interpreted.payload.query || "").toLowerCase();
        const matches = [
          ...context.people
            .filter((p) => `${p.legalName} ${p.preferredName}`.toLowerCase().includes(q))
            .map((p) => ({ entityType: "person", id: p.id, title: p.legalName })),
          ...context.locations
            .filter((l) => l.name.toLowerCase().includes(q))
            .map((l) => ({ entityType: "location", id: l.id, title: l.name })),
          ...context.tasks
            .filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q))
            .map((t) => ({ entityType: "task", id: t.id, title: t.title })),
          ...context.events
            .filter((e) => `${e.title} ${e.locationName}`.toLowerCase().includes(q))
            .map((e) => ({ entityType: "event", id: e.id, title: e.title })),
        ].slice(0, 10);
        return {
          state: "answered",
          workflowId: null,
          missingFields: [],
          reply: matches.length
            ? aiReply || copy.searchFound(matches.length)
            : copy.searchEmpty,
          results: matches,
          confirmationCard: null,
        };
      }

      if (interpreted.toolName === "create_task" || interpreted.toolName === "create_event") {
        const requiredPermission =
          interpreted.toolName === "create_task"
            ? PERMISSIONS.TASKS_WRITE
            : PERMISSIONS.EVENTS_WRITE;

        if (!hasPermission(session.roleCode, requiredPermission)) {
          throw Object.assign(
            new Error("No tienes permiso para crear este tipo de registro."),
            { statusCode: 403 }
          );
        }

        const missing = getMissingFields(interpreted.toolName, interpreted.payload);
        const state = missing.length > 0 ? "needs_info" : "awaiting_confirmation";
        const workflow = await store.createWorkflow({
          id: generateId("wf"),
          organizationId: session.organizationId,
          workflowType: interpreted.toolName === "create_task" ? "task" : "event",
          currentState: state,
          toolName: interpreted.toolName,
          payload: interpreted.payload,
          missingFields: missing,
          confidence: interpreted.confidence,
          actorUserId: session.userId,
        });

        if (state === "needs_info") {
          return {
            state: "needs_info",
            workflowId: workflow.id,
            missingFields: missing,
            reply: aiReply || FIELD_PROMPTS[lang][missing[0]],
            confirmationCard: null,
          };
        }

        const duplicate = findPotentialDuplicate(workflow.toolName, workflow.payload, context);
        return {
          state: "awaiting_confirmation",
          workflowId: workflow.id,
          missingFields: [],
          reply: aiReply || copy.preparedRecord,
          confirmationCard: buildConfirmationCard(workflow, duplicate, lang),
        };
      }

      if (interpreted.payload?.outOfScopeDomain === "finance") {
        const amountNote = interpreted.payload.detectedAmount
          ? ` (${interpreted.payload.detectedAmount})`
          : "";
        return {
          state: "answered",
          workflowId: null,
          missingFields: [],
          outOfScopeDomain: "finance",
          reply:
            aiReply ||
            (lang === "en"
              ? `Detected a funds/financial request${amountNote}. Automatic finance workflows are not created as tasks by Coach yet — please submit it in Finance & Businesses.`
              : lang === "pt"
                ? `Detetei um pedido financeiro${amountNote}. Os fluxos financeiros ainda não são criados pelo Coach — registe-o em Finanças e Negócios.`
                : `Detecté una solicitud financiera${amountNote}. Para no perder el importe ni registrarla como una tarea genérica, créala desde la sección Finanzas y negocios.`),
          confirmationCard: null,
        };
      }

      if (interpreted.payload?.outOfScopeDomain === "maintenance") {
        return {
          state: "answered",
          workflowId: null,
          missingFields: [],
          outOfScopeDomain: "maintenance",
          reply:
            aiReply ||
            (lang === "en"
              ? "Detected a maintenance report. Please log it under Management → Maintenance, or ask me explicitly to create a task with a due date."
              : lang === "pt"
                ? "Detetei um registo de manutenção. Registe-o em Gestão → Manutenção ou peça explicitamente para criar uma tarefa com data."
                : "Detecté un reporte de mantenimiento. Regístralo en Gestión → Mantenimiento o pídeme explícitamente crear una tarea con fecha."),
          confirmationCard: null,
        };
      }

      return {
        state: "answered",
        workflowId: null,
        missingFields: [],
        reply: aiReply || copy.fallbackHelp,
        confirmationCard: null,
      };
    },

    async confirmWorkflow({ session, workflowId, editedPayload = {} }) {
      const workflow = await store.getWorkflowById(session.organizationId, workflowId);
      if (!workflow) {
        throw Object.assign(new Error("Flujo de confirmación no encontrado."), {
          statusCode: 404,
        });
      }
      if (workflow.actorUserId !== session.userId) {
        throw Object.assign(new Error("No puedes confirmar un flujo de otro usuario."), {
          statusCode: 403,
        });
      }
      if (workflow.currentState !== "awaiting_confirmation") {
        throw Object.assign(
          new Error(`El flujo no está pendiente de confirmación (estado: ${workflow.currentState}).`),
          { statusCode: 400 }
        );
      }

      const mergedPayload = { ...workflow.payload, ...editedPayload };
      const missing = getMissingFields(workflow.toolName, mergedPayload);
      if (missing.length > 0) {
        throw Object.assign(
          new Error(`Faltan campos obligatorios: ${missing.join(", ")}`),
          { statusCode: 400 }
        );
      }

      let createdEntity;
      let entityType;

      if (workflow.toolName === "create_task") {
        if (!hasPermission(session.roleCode, PERMISSIONS.TASKS_WRITE)) {
          throw Object.assign(new Error("Sin permiso para crear tareas."), { statusCode: 403 });
        }
        entityType = "task";
        createdEntity = await store.createTask({
          id: generateId("tsk"),
          organizationId: session.organizationId,
          title: String(mergedPayload.title).trim(),
          description: String(mergedPayload.description || "").trim(),
          ownerPersonId: mergedPayload.ownerPersonId || null,
          ownerName: String(mergedPayload.ownerName || session.displayName).trim(),
          dueDate: String(mergedPayload.dueDate).trim(),
          priority: ["low", "medium", "high"].includes(mergedPayload.priority)
            ? mergedPayload.priority
            : "medium",
          locationId: mergedPayload.locationId || null,
          departmentId: mergedPayload.departmentId || null,
          status: "pending",
          createdBy: session.userId,
        });
      } else if (workflow.toolName === "create_event") {
        if (!hasPermission(session.roleCode, PERMISSIONS.EVENTS_WRITE)) {
          throw Object.assign(new Error("Sin permiso para crear eventos."), { statusCode: 403 });
        }
        entityType = "event";
        createdEntity = await store.createEvent({
          id: generateId("evt"),
          organizationId: session.organizationId,
          title: String(mergedPayload.title).trim(),
          purpose: String(mergedPayload.purpose || "").trim(),
          category: String(mergedPayload.category || "family").trim(),
          eventDate: String(mergedPayload.eventDate).trim(),
          eventTime: String(mergedPayload.eventTime || "").trim(),
          coordinatorName: String(mergedPayload.coordinatorName || session.displayName).trim(),
          locationId: mergedPayload.locationId || null,
          locationName: String(mergedPayload.locationName || "").trim(),
          participants: Array.isArray(mergedPayload.participants)
            ? mergedPayload.participants
            : [],
          status: "scheduled",
          notes: String(mergedPayload.notes || "").trim(),
          createdBy: session.userId,
        });
      } else {
        throw Object.assign(new Error("Herramienta de flujo no soportada."), { statusCode: 400 });
      }

      await store.updateWorkflow(session.organizationId, workflow.id, {
        currentState: "executed",
        payload: mergedPayload,
        linkedEntityType: entityType,
        linkedEntityId: createdEntity.id,
      });

      await store.createObservation({
        id: generateId("obs"),
        organizationId: session.organizationId,
        sourceType: "text",
        creatorUserId: session.userId,
        relatedLocationId: createdEntity.locationId || null,
        content: createdEntity.title,
        confidence: workflow.confidence,
        aiSummary: `Acción confirmada (${workflow.toolName}): ${createdEntity.title}`,
        linkedEntities: [{ entityType, entityId: createdEntity.id }],
        provenance: "human_confirmed_ai_proposal",
        retentionClass: "operational_record",
      });

      await store.appendAuditEvent({
        id: generateId("aud"),
        organizationId: session.organizationId,
        actorUserId: session.userId,
        actorName: session.displayName,
        action: `${entityType}.created_via_coach`,
        entityType,
        entityId: createdEntity.id,
        newValue: createdEntity,
        source: "kalahari_coach",
        aiAssisted: true,
      });

      return {
        state: "executed",
        workflowId: workflow.id,
        entityType,
        entity: createdEntity,
      };
    },

    async cancelWorkflow({ session, workflowId }) {
      const workflow = await store.getWorkflowById(session.organizationId, workflowId);
      if (!workflow) {
        throw Object.assign(new Error("Flujo no encontrado."), { statusCode: 404 });
      }
      if (workflow.actorUserId !== session.userId) {
        throw Object.assign(new Error("No puedes cancelar un flujo de otro usuario."), {
          statusCode: 403,
        });
      }
      await store.updateWorkflow(session.organizationId, workflow.id, {
        currentState: "cancelled",
      });
      await store.appendAuditEvent({
        id: generateId("aud"),
        organizationId: session.organizationId,
        actorUserId: session.userId,
        actorName: session.displayName,
        action: "workflow.cancelled",
        entityType: "workflow",
        entityId: workflow.id,
        newValue: { currentState: "cancelled" },
        source: "kalahari_coach",
        aiAssisted: true,
      });
      return { state: "cancelled", workflowId: workflow.id };
    },
  };
}
