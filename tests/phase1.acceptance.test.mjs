import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createPhase1Server } from "../server/app.js";
import {
  createConfiguredGeminiProvider,
  GeminiCoachProvider,
} from "../server/ai/aiService.js";
import {
  getIdleSessionStorageKey,
  IDLE_SESSION_TIMEOUT_MS,
  isIdleSessionExpired,
  startIdleSessionMonitor,
} from "../src/services/idleSession.js";
import { loadPostgresPhase1MigrationSql } from "../server/db/postgresAdapter.js";
import enDict from "../src/i18n/locales/en.js";
import ptDict from "../src/i18n/locales/pt.js";
import esDict from "../src/i18n/locales/es.js";

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "kalahari-phase1-test-"));
}

function makeFakeWindow(initialTime) {
  let now = initialTime;
  let nextTimerId = 0;
  const timers = new Map();
  const listeners = new Map();
  const values = new Map();
  const addEventListener = (target) => (type, callback) => {
    const key = `${target}:${type}`;
    const callbacks = listeners.get(key) || new Set();
    callbacks.add(callback);
    listeners.set(key, callbacks);
  };
  const removeEventListener = (target) => (type, callback) => {
    listeners.get(`${target}:${type}`)?.delete(callback);
  };
  const fakeWindow = {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
    },
    document: {
      visibilityState: "visible",
      addEventListener: addEventListener("document"),
      removeEventListener: removeEventListener("document"),
    },
    addEventListener: addEventListener("window"),
    removeEventListener: removeEventListener("window"),
    setTimeout: (callback, delay) => {
      const id = ++nextTimerId;
      timers.set(id, { callback, dueAt: now + delay });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    dispatch: (target, type, event = {}) => {
      for (const callback of listeners.get(`${target}:${type}`) || []) {
        callback(event);
      }
    },
    advance: (milliseconds) => {
      now += milliseconds;
      let next;
      do {
        next = [...timers.entries()]
          .filter(([, timer]) => timer.dueAt <= now)
          .sort((left, right) => left[1].dueAt - right[1].dueAt)[0];
        if (next) {
          timers.delete(next[0]);
          next[1].callback();
        }
      } while (next);
    },
    now: () => now,
  };
  return fakeWindow;
}

async function startServer(options = {}) {
  const instance = createPhase1Server({
    allowLocalAuth: true,
    ...options,
    rateLimitMax: 200,
  });
  await new Promise((resolve) => instance.server.listen(0, "127.0.0.1", resolve));
  const address = instance.server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return { ...instance, baseUrl };
}

async function request(baseUrl, pathname, { method = "GET", token, body } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : Buffer.from(await response.arrayBuffer());
  return { status: response.status, headers: response.headers, data };
}

test("Fase 1 — Pruebas de aceptación completas (Auth, RBAC, Multi-hogar, CRUD, Coach, Storage, Auditoría y Persistencia tras reinicio)", async (t) => {
  process.env.NODE_ENV = "test";
  const tmpDir = makeTempDir();
  const dbPath = path.join(tmpDir, "phase1.sqlite");
  const storageDir = path.join(tmpDir, "objects");
  const signingSecret = "test-signing-secret-phase1";

  let srv = await startServer({ dbPath, storageDir, signingSecret });

  t.after(async () => {
    if (srv) await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  // 0. Health check
  const health = await request(srv.baseUrl, "/api/v1/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.status, "ok");
  assert.equal(health.data.phase, 1);

  // 2. Unauthorized API access fails (401)
  for (const endpoint of [
    "/api/v1/auth/me",
    "/api/v1/people",
    "/api/v1/locations",
    "/api/v1/departments",
    "/api/v1/tasks",
    "/api/v1/events",
    "/api/v1/inbox",
    "/api/v1/action-center",
    "/api/v1/search?q=test",
    "/api/v1/audit",
  ]) {
    const res = await request(srv.baseUrl, endpoint);
    assert.equal(res.status, 401, `Esperado 401 sin sesión en ${endpoint}`);
  }

  // 1. Sign-up, Sign-in, /me & Account Recovery
  const regOwner = await request(srv.baseUrl, "/api/v1/auth/register", {
    method: "POST",
    body: {
      email: "owner@kalahari.local",
      displayName: "Carlos Morales",
      password: "PasswordSegura123!",
      householdName: "Hogar Micondo",
      locale: "es",
    },
  });
  assert.equal(regOwner.status, 201);
  assert.ok(regOwner.data.token);
  assert.equal(regOwner.data.user.roleCode, "system_owner");

  const badLogin = await request(srv.baseUrl, "/api/v1/auth/login", {
    method: "POST",
    body: { email: "owner@kalahari.local", password: "wrong-password" },
  });
  assert.equal(badLogin.status, 401);

  const loginOwner = await request(srv.baseUrl, "/api/v1/auth/login", {
    method: "POST",
    body: { email: "owner@kalahari.local", password: "PasswordSegura123!" },
  });
  assert.equal(loginOwner.status, 200);
  const ownerToken = loginOwner.data.token;

  const meRes = await request(srv.baseUrl, "/api/v1/auth/me", { token: ownerToken });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.data.organization.name, "Hogar Micondo");

  // Setup de hogar
  const setupOrg = await request(srv.baseUrl, "/api/v1/organization", {
    method: "PATCH",
    token: ownerToken,
    body: {
      name: "Kalahari Micondo",
      timezone: "Africa/Sao_Tome",
      defaultCurrency: "STN",
      defaultLocale: "pt",
      setupCompleted: true,
    },
  });
  assert.equal(setupOrg.status, 200);
  assert.equal(setupOrg.data.organization.setupCompleted, true);
  assert.equal(setupOrg.data.organization.defaultCurrency, "STN");

  // Recuperación de cuenta
  const recReq = await request(srv.baseUrl, "/api/v1/auth/recovery/request", {
    method: "POST",
    body: { email: "owner@kalahari.local" },
  });
  assert.equal(recReq.status, 200);
  assert.ok(recReq.data.testResetToken);

  const recConfirm = await request(srv.baseUrl, "/api/v1/auth/recovery/confirm", {
    method: "POST",
    body: { token: recReq.data.testResetToken, newPassword: "NuevaPassword456!" },
  });
  assert.equal(recConfirm.status, 200);

  const loginAfterReset = await request(srv.baseUrl, "/api/v1/auth/login", {
    method: "POST",
    body: { email: "owner@kalahari.local", password: "NuevaPassword456!" },
  });
  assert.equal(loginAfterReset.status, 200);

  // 3. Crear miembro con rol viewer y miembro de OTRA organización para verificar aislamiento
  const createViewer = await request(srv.baseUrl, "/api/v1/members", {
    method: "POST",
    token: ownerToken,
    body: {
      email: "viewer@kalahari.local",
      displayName: "Invitado Lectura",
      password: "ViewerPass123!",
      roleCode: "viewer",
    },
  });
  assert.equal(createViewer.status, 201);

  const loginViewer = await request(srv.baseUrl, "/api/v1/auth/login", {
    method: "POST",
    body: { email: "viewer@kalahari.local", password: "ViewerPass123!" },
  });
  assert.equal(loginViewer.status, 200);
  const viewerToken = loginViewer.data.token;

  const regOrgB = await request(srv.baseUrl, "/api/v1/auth/register", {
    method: "POST",
    body: {
      email: "other@orgb.local",
      displayName: "Usuario Org B",
      password: "OtherOrgPass123!",
      householdName: "Hogar Externo B",
    },
  });
  assert.equal(regOrgB.status, 201);
  const orgBToken = regOrgB.data.token;

  // 4. Person creation persists + sensitive field RBAC filtering
  const personCreate = await request(srv.baseUrl, "/api/v1/people", {
    method: "POST",
    token: ownerToken,
    body: {
      legalName: "Joel Silva",
      preferredName: "Joel",
      category: "independent_contractor",
      operationalRoles: ["Maintenance Team Member", "Driver"],
      legalClassification: "independent_contractor",
      phone: "+239 991 0000",
      birthDate: "1990-05-12",
      sensitiveNotes: "Alergia a penicilina",
    },
  });
  assert.equal(personCreate.status, 201);
  const joelId = personCreate.data.person.id;
  assert.equal(personCreate.data.person.sensitiveNotes, "Alergia a penicilina");

  // Viewer NO puede crear personas ni leer campos sensibles ni leer auditoría
  const viewerCreatePerson = await request(srv.baseUrl, "/api/v1/people", {
    method: "POST",
    token: viewerToken,
    body: { legalName: "Intento No Autorizado" },
  });
  assert.equal(viewerCreatePerson.status, 403);

  const viewerListPeople = await request(srv.baseUrl, "/api/v1/people", { token: viewerToken });
  assert.equal(viewerListPeople.status, 200);
  assert.equal(viewerListPeople.data.people.length, 1);
  assert.equal(viewerListPeople.data.people[0].sensitiveNotes, undefined);
  assert.equal(viewerListPeople.data.people[0].birthDate, undefined);
  assert.equal(viewerListPeople.data.people[0].restrictedFieldsHidden, true);
  const viewerInbox = await request(srv.baseUrl, "/api/v1/inbox", { token: viewerToken });
  assert.equal(viewerInbox.status, 403);

  const viewerAudit = await request(srv.baseUrl, "/api/v1/audit", { token: viewerToken });
  assert.equal(viewerAudit.status, 403);

  // Org B NO ve datos de Org A
  const orgBPeople = await request(srv.baseUrl, "/api/v1/people", { token: orgBToken });
  assert.equal(orgBPeople.status, 200);
  assert.equal(orgBPeople.data.people.length, 0);

  // 5. Locations persist (hierarchical)
  const rootLoc = await request(srv.baseUrl, "/api/v1/locations", {
    method: "POST",
    token: ownerToken,
    body: { name: "Micondo", locationType: "property" },
  });
  assert.equal(rootLoc.status, 201);

  const childLoc = await request(srv.baseUrl, "/api/v1/locations", {
    method: "POST",
    token: ownerToken,
    body: {
      name: "Kelly House",
      locationType: "building",
      parentLocationId: rootLoc.data.location.id,
    },
  });
  assert.equal(childLoc.status, 201);
  assert.equal(childLoc.data.location.parentLocationId, rootLoc.data.location.id);

  // 6. Departments persist
  const deptCreate = await request(srv.baseUrl, "/api/v1/departments", {
    method: "POST",
    token: ownerToken,
    body: {
      name: "Maintenance",
      leaderPersonId: joelId,
      leaderName: "Joel Silva",
    },
  });
  assert.equal(deptCreate.status, 201);
  const deptId = deptCreate.data.department.id;

  // 7 & 8 & 9. Coach asks for missing required information -> follow-up -> confirmation card -> persists Task
  const missingTaskMsg = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token: ownerToken,
    body: { message: "Create a task to inspect the water tank", locale: "en" },
  });
  assert.equal(missingTaskMsg.status, 200);
  assert.equal(missingTaskMsg.data.state, "needs_info");
  assert.deepEqual(missingTaskMsg.data.missingFields, ["dueDate"]);
  assert.equal(missingTaskMsg.data.confirmationCard, null);

  // Responder únicamente la fecha faltante
  const followUpMsg = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token: ownerToken,
    body: {
      message: "tomorrow for Joel",
      workflowId: missingTaskMsg.data.workflowId,
      locale: "en",
    },
  });
  assert.equal(followUpMsg.status, 200);
  assert.equal(followUpMsg.data.state, "awaiting_confirmation");
  assert.ok(followUpMsg.data.confirmationCard);
  assert.equal(followUpMsg.data.confirmationCard.payload.ownerName, "Joel");

  // Antes de confirmar NO debe existir la tarea en BD
  const tasksBeforeConfirm = await request(srv.baseUrl, "/api/v1/tasks", { token: ownerToken });
  assert.equal(tasksBeforeConfirm.data.tasks.length, 0);

  // Confirmar tarjeta con edición opcional
  const confirmTask = await request(
    srv.baseUrl,
    `/api/v1/coach/workflows/${followUpMsg.data.workflowId}/confirm`,
    {
      method: "POST",
      token: ownerToken,
      body: { payload: { priority: "high" } },
    }
  );
  assert.equal(confirmTask.status, 200);
  assert.equal(confirmTask.data.state, "executed");
  assert.equal(confirmTask.data.entityType, "task");
  assert.equal(confirmTask.data.entity.priority, "high");
  const createdTaskId = confirmTask.data.entity.id;

  // Coach crea Evento simple con tarjeta de confirmación
  const eventMsg = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token: ownerToken,
    body: {
      message: "Organize a trip to the city tomorrow at 10:00 at Micondo",
      locale: "en",
    },
  });
  assert.equal(eventMsg.status, 200);
  assert.equal(eventMsg.data.state, "awaiting_confirmation");

  const confirmEvent = await request(
    srv.baseUrl,
    `/api/v1/coach/workflows/${eventMsg.data.workflowId}/confirm`,
    { method: "POST", token: ownerToken, body: {} }
  );
  assert.equal(confirmEvent.status, 200);
  assert.equal(confirmEvent.data.entityType, "event");
  const createdEventId = confirmEvent.data.entity.id;

  // Cancelación de tarjeta no crea registro
  const cancelCandidate = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token: ownerToken,
    body: { message: "Create a task for Joel tomorrow to buy paint", locale: "en" },
  });
  assert.equal(cancelCandidate.data.state, "awaiting_confirmation");
  const cancelRes = await request(
    srv.baseUrl,
    `/api/v1/coach/workflows/${cancelCandidate.data.workflowId}/cancel`,
    { method: "POST", token: ownerToken }
  );
  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.data.state, "cancelled");

  // Inbox + conversión + Action Center + Búsqueda global
  const inboxCap = await request(srv.baseUrl, "/api/v1/inbox", {
    method: "POST",
    token: ownerToken,
    body: { title: "Revisar factura de agua", content: "Verificar lectura mensual" },
  });
  assert.equal(inboxCap.status, 201);

  const actionCenter = await request(srv.baseUrl, "/api/v1/action-center", {
    token: ownerToken,
  });
  assert.equal(actionCenter.status, 200);
  assert.equal(actionCenter.data.summary.pendingTasks, 1);
  assert.equal(actionCenter.data.summary.upcomingEvents, 1);
  assert.equal(actionCenter.data.summary.openInbox, 1);

  const searchRes = await request(srv.baseUrl, "/api/v1/search?q=water", {
    token: ownerToken,
  });
  assert.equal(searchRes.status, 200);
  assert.ok(searchRes.data.results.some((r) => r.entityType === "task" && r.id === createdTaskId));

  const inboxSearchRes = await request(srv.baseUrl, "/api/v1/search?q=factura", {
    token: ownerToken,
  });
  assert.equal(inboxSearchRes.status, 200);
  assert.ok(inboxSearchRes.data.results.some((r) => r.entityType === "inbox_item"));
  const viewerInboxSearchRes = await request(srv.baseUrl, "/api/v1/search?q=factura", {
    token: viewerToken,
  });
  assert.equal(viewerInboxSearchRes.status, 200);
  assert.equal(
    viewerInboxSearchRes.data.results.some((r) => r.entityType === "inbox_item"),
    false
  );

  // Object storage privado + checksum SHA-256 + acceso firmado + bloqueo sin auth
  const samplePayload = Buffer.from("Kalahari Phase 1 private test file", "utf8");
  const uploadRes = await request(srv.baseUrl, "/api/v1/files", {
    method: "POST",
    token: ownerToken,
    body: {
      filename: "nota-prueba.txt",
      mimeType: "text/plain",
      contentBase64: samplePayload.toString("base64"),
    },
  });
  assert.equal(uploadRes.status, 201);
  assert.equal(uploadRes.data.file.sizeBytes, samplePayload.length);
  assert.ok(uploadRes.data.signedDownloadUrl);

  const unauthDownload = await request(
    srv.baseUrl,
    `/api/v1/files/${uploadRes.data.file.id}/download`
  );
  assert.equal(unauthDownload.status, 401);

  const signedDownload = await request(srv.baseUrl, uploadRes.data.signedDownloadUrl);
  assert.equal(signedDownload.status, 200);
  assert.equal(signedDownload.data.toString("utf8"), samplePayload.toString("utf8"));

  // 10. Audit events created + append-only protection (405 on DELETE)
  const auditRes = await request(srv.baseUrl, "/api/v1/audit", { token: ownerToken });
  assert.equal(auditRes.status, 200);
  assert.ok(auditRes.data.events.some((e) => e.action === "task.created_via_coach" && e.aiAssisted));
  assert.ok(auditRes.data.events.some((e) => e.action === "event.created_via_coach" && e.aiAssisted));
  assert.ok(auditRes.data.events.some((e) => e.action === "person.created"));

  const auditDeleteAttempt = await request(srv.baseUrl, "/api/v1/audit", {
    method: "DELETE",
    token: ownerToken,
  });
  assert.equal(auditDeleteAttempt.status, 405);

  // 14. Restart/redeploy does not lose data
  await srv.close();
  srv = await startServer({ dbPath, storageDir, signingSecret });

  const meAfterRestart = await request(srv.baseUrl, "/api/v1/auth/me", { token: ownerToken });
  assert.equal(meAfterRestart.status, 200);
  assert.equal(meAfterRestart.data.organization.name, "Kalahari Micondo");

  const peopleAfterRestart = await request(srv.baseUrl, "/api/v1/people", { token: ownerToken });
  assert.equal(peopleAfterRestart.data.people.length, 1);
  assert.equal(peopleAfterRestart.data.people[0].id, joelId);

  const locsAfterRestart = await request(srv.baseUrl, "/api/v1/locations", { token: ownerToken });
  assert.equal(locsAfterRestart.data.locations.length, 2);
  assert.equal(locsAfterRestart.data.tree[0].children.length, 1);

  const deptsAfterRestart = await request(srv.baseUrl, "/api/v1/departments", { token: ownerToken });
  assert.equal(deptsAfterRestart.data.departments[0].id, deptId);

  const tasksAfterRestart = await request(srv.baseUrl, "/api/v1/tasks", { token: ownerToken });
  assert.equal(tasksAfterRestart.data.tasks.length, 1);
  assert.equal(tasksAfterRestart.data.tasks[0].id, createdTaskId);

  const eventsAfterRestart = await request(srv.baseUrl, "/api/v1/events", { token: ownerToken });
  assert.equal(eventsAfterRestart.data.events.length, 1);
  assert.equal(eventsAfterRestart.data.events[0].id, createdEventId);

  const auditAfterRestart = await request(srv.baseUrl, "/api/v1/audit", { token: ownerToken });
  assert.ok(auditAfterRestart.data.events.length >= 6);
});

test("Fase 1 — Firebase es la identidad única y la API vincula el hogar por UID verificado", async (t) => {
  const tmpDir = makeTempDir();
  const uid = "firebase-uid-owner-001";
  const identityVerifier = async (token) => {
    if (token !== "verified-firebase-id-token") {
      throw Object.assign(new Error("Token de Firebase inválido."), { statusCode: 401 });
    }
    return {
      uid,
      email: "firebase-owner@kalahari.local",
      displayName: "Firebase Owner",
      emailVerified: true,
    };
  };
  const srv = await startServer({
    dbPath: path.join(tmpDir, "firebase-identity.sqlite"),
    storageDir: path.join(tmpDir, "objects"),
    signingSecret: "test-firebase-identity-secret",
    identityVerifier,
    allowLocalAuth: false,
  });

  t.after(async () => {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const localRegistration = await request(srv.baseUrl, "/api/v1/auth/register", {
    method: "POST",
    body: {
      email: "duplicate@kalahari.local",
      displayName: "Local Password Account",
      password: "LocalPassword123!",
    },
  });
  assert.equal(localRegistration.status, 404);

  const noTokenBootstrap = await request(srv.baseUrl, "/api/v1/auth/bootstrap", {
    method: "POST",
    body: { displayName: "Firebase Owner" },
  });
  assert.equal(noTokenBootstrap.status, 401);

  const headers = { token: "verified-firebase-id-token" };
  const bootstrap = await request(srv.baseUrl, "/api/v1/auth/bootstrap", {
    method: "POST",
    ...headers,
    body: { displayName: "Firebase Owner", locale: "es" },
  });
  assert.equal(bootstrap.status, 200);
  assert.equal(bootstrap.data.user.id, uid);
  assert.equal(bootstrap.data.user.roleCode, "system_owner");

  const me = await request(srv.baseUrl, "/api/v1/auth/me", headers);
  assert.equal(me.status, 200);
  assert.equal(me.data.user.id, uid);
  assert.equal(me.data.organization.id, bootstrap.data.organization.id);

  const repeatedBootstrap = await request(srv.baseUrl, "/api/v1/auth/bootstrap", {
    method: "POST",
    ...headers,
    body: { displayName: "Firebase Owner", locale: "es" },
  });
  assert.equal(repeatedBootstrap.status, 200);
  assert.equal(repeatedBootstrap.data.organization.id, bootstrap.data.organization.id);

  const concurrentBootstraps = await Promise.all(
    Array.from({ length: 2 }, () =>
      request(srv.baseUrl, "/api/v1/auth/bootstrap", {
        method: "POST",
        ...headers,
        body: { displayName: "Firebase Owner", locale: "es" },
      })
    )
  );
  assert.deepEqual(
    concurrentBootstraps.map((result) => result.status),
    [200, 200]
  );

  const invalidToken = await request(srv.baseUrl, "/api/v1/auth/me", {
    token: "forged-token",
  });
  assert.equal(invalidToken.status, 401);
});

test("Fase 1 — Respaldo seguro ante fallo del proveedor de IA (AI Failure Safety §138)", async (t) => {
  const tmpDir = makeTempDir();
  const srv = await startServer({
    dbPath: path.join(tmpDir, "ai-fallback.sqlite"),
    storageDir: path.join(tmpDir, "objects"),
    aiProvider: {
      providerName: "broken-provider",
      async interpretCommand() {
        throw new Error("Simulated AI outage");
      },
    },
  });
  t.after(async () => {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const reg = await request(srv.baseUrl, "/api/v1/auth/register", {
    method: "POST",
    body: {
      email: "fallback@kalahari.local",
      displayName: "Kelly Oliveira",
      password: "PasswordSegura123!",
    },
  });
  const token = reg.data.token;

  const msg = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token,
    body: { message: "Create a task for Kelly tomorrow to verify generator", locale: "en" },
  });
  assert.equal(msg.status, 200);
  assert.equal(msg.data.state, "awaiting_confirmation");
});

test("Fase 1 — Arquitectura de localización (EN, PT, ES) sin claves faltantes", () => {
  const enKeys = Object.keys(enDict).sort();
  const ptKeys = Object.keys(ptDict).sort();
  const esKeys = Object.keys(esDict).sort();

  assert.ok(enKeys.includes("people.add_person"));
  assert.deepEqual(ptKeys, enKeys, "PT debe tener exactamente las mismas claves que EN");
  assert.deepEqual(esKeys, enKeys, "ES debe tener exactamente las mismas claves que EN");
});

test("Fase 1 — Migración SQL de PostgreSQL define todas las tablas base multi-hogar", () => {
  const sql = loadPostgresPhase1MigrationSql();
  for (const table of [
    "organizations",
    "users",
    "roles",
    "permissions",
    "role_permissions",
    "memberships",
    "sessions",
    "password_reset_tokens",
    "locations",
    "departments",
    "people",
    "tasks",
    "events",
    "object_files",
    "inbox_items",
    "observations",
    "workflows",
    "audit_events",
  ]) {
    assert.ok(
      sql.includes(`CREATE TABLE IF NOT EXISTS ${table}`),
      `Falta tabla ${table} en 001_phase1_core.sql`
    );
  }
  assert.ok(sql.includes("organization_id"), "Las tablas deben incluir organization_id");
});

test("Fase 1 — Regresiones QA (PATCH persona sin sensitiveNotes, DELETE eventos/inbox, Coach no secuestra preguntas, finanzas fuera de tarea y títulos limpios)", async (t) => {
  process.env.NODE_ENV = "test";
  const tmpDir = makeTempDir();
  const srv = await startServer({
    dbPath: path.join(tmpDir, "qa-regressions.sqlite"),
    storageDir: path.join(tmpDir, "objects"),
    signingSecret: "test-qa-regressions-secret",
  });
  t.after(async () => {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  const reg = await request(srv.baseUrl, "/api/v1/auth/register", {
    method: "POST",
    body: {
      email: "qa@kalahari.local",
      displayName: "Saviel Isculpi",
      password: "PasswordSegura123!",
      householdName: "Hogar QA",
    },
  });
  assert.equal(reg.status, 201);
  const token = reg.data.token;

  // ERR-01: PATCH /api/v1/people/:id sin sensitiveNotes
  const pCreate = await request(srv.baseUrl, "/api/v1/people", {
    method: "POST",
    token,
    body: { legalName: "Maria QA", phone: "+239 111 0000" },
  });
  assert.equal(pCreate.status, 201);
  const pPatch = await request(srv.baseUrl, `/api/v1/people/${pCreate.data.person.id}`, {
    method: "PATCH",
    token,
    body: { preferredName: "Mary QA", phone: "+239 222 0000" },
  });
  assert.equal(pPatch.status, 200);
  assert.equal(pPatch.data.person.preferredName, "Mary QA");

  // ERR-05: DELETE /api/v1/events/:id y DELETE /api/v1/inbox/:id
  const evtCreate = await request(srv.baseUrl, "/api/v1/events", {
    method: "POST",
    token,
    body: { title: "Reunión QA", eventDate: "2026-12-20" },
  });
  assert.equal(evtCreate.status, 201);
  const evtDel = await request(srv.baseUrl, `/api/v1/events/${evtCreate.data.event.id}`, {
    method: "DELETE",
    token,
  });
  assert.equal(evtDel.status, 200);
  const evtList = await request(srv.baseUrl, "/api/v1/events", { token });
  assert.equal(evtList.data.events.length, 0);

  const inbCreate = await request(srv.baseUrl, "/api/v1/inbox", {
    method: "POST",
    token,
    body: { title: "Nota temporal QA", content: "Borrar luego" },
  });
  assert.equal(inbCreate.status, 201);
  const inbDel = await request(srv.baseUrl, `/api/v1/inbox/${inbCreate.data.item.id}`, {
    method: "DELETE",
    token,
  });
  assert.equal(inbDel.status, 200);
  const inbList = await request(srv.baseUrl, "/api/v1/inbox", { token });
  assert.equal(inbList.data.items.length, 0);

  // ERR-03: Coach con workflow pendiente en needs_info NO secuestra "¿Qué debo hacer hoy?"
  const stuckStart = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token,
    body: { message: "Crea una tarea para comprar cemento", locale: "es" },
  });
  assert.equal(stuckStart.status, 200);
  assert.equal(stuckStart.data.state, "needs_info");

  const unrelatedBrief = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token,
    body: { message: "¿Qué debo hacer hoy?", locale: "es" },
  });
  assert.equal(unrelatedBrief.status, 200);
  assert.equal(unrelatedBrief.data.state, "answered");
  assert.ok(unrelatedBrief.data.brief);

  // ERR-04: Solicitud de fondos no se convierte en create_task
  const fundsMsg = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token,
    body: {
      message: "Necesito 2000 dobras mañana para comprar alimento de gallinas",
      locale: "es",
    },
  });
  assert.equal(fundsMsg.status, 200);
  assert.equal(fundsMsg.data.state, "answered");
  assert.equal(fundsMsg.data.confirmationCard, null);
  assert.equal(fundsMsg.data.outOfScopeDomain, "finance");
  assert.match(fundsMsg.data.reply, /2000 dobras/i);

  // ERR-09: Título limpio en español sin prefijo de comando ni hora ni "sin colaboradores"
  const esTask = await request(srv.baseUrl, "/api/v1/coach/message", {
    method: "POST",
    token,
    body: {
      message: "crea la tarea de revisar el motor del vehiculo hoy a las 2pm sin colaboradores",
      locale: "es",
    },
  });
  assert.equal(esTask.status, 200);
  assert.equal(esTask.data.state, "awaiting_confirmation");
  assert.equal(esTask.data.confirmationCard.payload.title, "Revisar el motor del vehiculo");
});

test("Gemini Coach — usa clave solo de servidor y envía contexto autorizado mínimo", async () => {
  const action = {
    toolName: "create_task",
    confidence: 0.9,
    payload: { title: "Revisar bomba", dueDate: "2026-12-08" },
  };
  let requestUrl;
  let requestOptions;
  const provider = new GeminiCoachProvider({
    apiKey: "server-only-test-key",
    model: "gemini-test-model",
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        async json() {
          return {
            candidates: [
              {
                content: {
                  parts: [{ text: JSON.stringify(action) }],
                },
              },
            ],
          };
        },
      };
    },
  });

  const result = await provider.interpretCommand({
    message: "Crea una tarea para revisar la bomba",
    context: {
      people: [
        {
          id: "person-1",
          legalName: "Ana QA",
          sensitiveNotes: "dato privado que no debe enviarse",
        },
      ],
      locations: [
        { id: "loc-1", name: "Finca QA", address: "dirección privada" },
      ],
    },
  });

  assert.deepEqual(result, action);
  assert.equal(new URL(requestUrl).search, "");
  assert.equal(requestOptions.headers["x-goog-api-key"], "server-only-test-key");
  assert.equal(requestUrl.includes("server-only-test-key"), false);
  const requestBody = JSON.parse(requestOptions.body);
  assert.equal(
    requestBody.generationConfig.responseMimeType,
    "application/json"
  );
  assert.ok(
    requestBody.generationConfig.responseSchema.properties.toolName.enum.includes(
      "create_task"
    )
  );
  const prompt = requestBody.contents[0].parts[0].text;
  assert.match(prompt, /Ana QA/);
  assert.doesNotMatch(prompt, /dato privado|dirección privada/);

  const configured = createConfiguredGeminiProvider({
    GEMINI_API_KEY: "server-only-test-key",
    GEMINI_MODEL: "gemini-test-model",
    NODE_ENV: "production",
  });
  assert.equal(configured.providerName, "gemini");
  assert.equal(configured.model, "gemini-test-model");
});

test("Sesión — expira tras una hora inactiva y actividad renueva el plazo", () => {
  const startedAt = 1000;
  assert.equal(
    isIdleSessionExpired(startedAt, startedAt + IDLE_SESSION_TIMEOUT_MS - 1),
    false
  );
  assert.equal(
    isIdleSessionExpired(startedAt, startedAt + IDLE_SESSION_TIMEOUT_MS),
    true
  );

  const fakeWindow = makeFakeWindow(startedAt);
  let expired = 0;
  startIdleSessionMonitor({
    userId: "idle-test-user",
    onIdle: () => {
      expired += 1;
    },
    windowRef: fakeWindow,
    now: fakeWindow.now,
  });

  fakeWindow.advance(IDLE_SESSION_TIMEOUT_MS - 1);
  assert.equal(expired, 0);
  fakeWindow.dispatch("window", "keydown");
  fakeWindow.advance(IDLE_SESSION_TIMEOUT_MS - 1);
  assert.equal(expired, 0);
  fakeWindow.advance(1);
  assert.equal(expired, 1);
  assert.equal(
    fakeWindow.localStorage.getItem(getIdleSessionStorageKey("idle-test-user")),
    null
  );
});
