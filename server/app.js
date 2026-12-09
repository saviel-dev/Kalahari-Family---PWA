import http from "node:http";
import os from "node:os";
import path from "node:path";
import {
  generateId,
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from "./auth/crypto.js";
import {
  filterInboxForSession,
  filterTasksForSession,
  getRolePermissions,
  hasPermission,
  isPrivilegedRole,
  normalizeRoleCode,
  PERMISSIONS,
  sanitizePersonForRole,
} from "./auth/rbac.js";
import { createStore } from "./db/index.js";
import { LocalObjectStorage } from "./storage/objectStorage.js";
import { createAiService } from "./ai/aiService.js";
import { createWorkflowEngine } from "./workflows/workflowEngine.js";
import { createFirebaseTokenVerifier } from "./auth/firebaseIdentity.js";

const SESSION_COOKIE_NAME = "kalahari_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

function parseCookies(cookieHeader = "") {
  return Object.fromEntries(
    String(cookieHeader)
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const idx = part.indexOf("=");
        if (idx === -1) return [part, ""];
        return [part.slice(0, idx), decodeURIComponent(part.slice(idx + 1))];
      })
  );
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  if (req.body !== undefined) {
    if (req.body === null || req.body === "") {
      return Promise.resolve({});
    }
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > maxBytes) {
        return Promise.reject(
          Object.assign(new Error("Cuerpo de solicitud demasiado grande."), { statusCode: 413 })
        );
      }
      try {
        return Promise.resolve(JSON.parse(req.body.toString("utf8")));
      } catch {
        return Promise.reject(Object.assign(new Error("JSON inválido."), { statusCode: 400 }));
      }
    }
    if (typeof req.body === "string") {
      if (Buffer.byteLength(req.body, "utf8") > maxBytes) {
        return Promise.reject(
          Object.assign(new Error("Cuerpo de solicitud demasiado grande."), { statusCode: 413 })
        );
      }
      try {
        return Promise.resolve(JSON.parse(req.body));
      } catch {
        return Promise.reject(Object.assign(new Error("JSON inválido."), { statusCode: 400 }));
      }
    }
    if (typeof req.body === "object") {
      return Promise.resolve(req.body);
    }
  }

  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error("Cuerpo de solicitud demasiado grande."), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("JSON inválido."), { statusCode: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    ...extraHeaders,
  });
  res.end(body);
}

function extractSessionToken(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || "";
}

function assertEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw Object.assign(new Error("Correo electrónico inválido."), { statusCode: 400 });
  }
  return normalized;
}

function assertRequiredString(value, label, minLen = 1, maxLen = 200) {
  const clean = String(value || "").trim();
  if (clean.length < minLen || clean.length > maxLen) {
    throw Object.assign(
      new Error(`${label} debe tener entre ${minLen} y ${maxLen} caracteres.`),
      { statusCode: 400 }
    );
  }
  return clean;
}

function buildLocationTree(locations) {
  const byId = new Map(locations.map((loc) => [loc.id, { ...loc, children: [] }]));
  const roots = [];
  byId.forEach((node) => {
    if (node.parentLocationId && byId.has(node.parentLocationId)) {
      byId.get(node.parentLocationId).children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

export function createPhase1Server({
  dbPath,
  storageDir,
  signingSecret,
  aiProvider = null,
  identityVerifier = null,
  allowLocalAuth =
    process.env.NODE_ENV === "test" ||
    process.env.KALAHARI_ENABLE_LOCAL_AUTH === "true",
  rateLimitMax = 60,
} = {}) {
  const store = createStore({ dbPath });
  const effectiveSecret =
    signingSecret || process.env.KALAHARI_SIGNING_SECRET || generateOpaqueToken(32);
  const defaultStorageDir = process.env.VERCEL
    ? path.join(os.tmpdir(), "kalahari-data", "objects")
    : path.resolve(process.cwd(), ".kalahari-data", "objects");
  const objectStorage = new LocalObjectStorage({
    baseDir: storageDir || defaultStorageDir,
    signingSecret: effectiveSecret,
  });
  const aiService = createAiService({ primaryProvider: aiProvider });
  const workflowEngine = createWorkflowEngine({ store, aiService });
  const verifyFirebaseToken = identityVerifier || createFirebaseTokenVerifier();

  const rateBuckets = new Map();
  function enforceRateLimit(key) {
    const now = Date.now();
    const windowMs = 60 * 1000;
    const entry = rateBuckets.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > entry.resetAt) {
      entry.count = 0;
      entry.resetAt = now + windowMs;
    }
    entry.count += 1;
    rateBuckets.set(key, entry);
    if (entry.count > rateLimitMax) {
      throw Object.assign(new Error("Demasiadas solicitudes. Intenta nuevamente en un minuto."), {
        statusCode: 429,
      });
    }
  }

  function requireAuth(req) {
    if (req.phase1Session) return req.phase1Session;
    if (req.firebaseIdentity) {
      throw Object.assign(
        new Error("La cuenta autenticada todavía no está vinculada al hogar."),
        { statusCode: 403 }
      );
    }
    throw Object.assign(new Error("Autenticación requerida."), { statusCode: 401 });
  }

  async function resolveFirebaseSession(identity) {
    const user = await store.getUserById(identity.uid);
    if (!user || user.status !== "active") return null;
    const membership = await store.getPrimaryMembershipForUser(user.id);
    if (!membership || membership.status !== "active") return null;
    const organization = await store.getOrganizationById(membership.organization_id);
    if (!organization) return null;
    return {
      sessionId: `firebase:${identity.uid}`,
      userId: user.id,
      organizationId: organization.id,
      email: user.email || identity.email,
      displayName: user.display_name || identity.displayName,
      preferredLocale: user.preferred_locale,
      roleCode: membership.role_code,
      membershipStatus: membership.status,
      rawToken: "",
    };
  }

  function requireLocalAuthEnabled(res) {
    if (allowLocalAuth) return true;
    sendJson(res, 404, { error: "Esta ruta de autenticación local está deshabilitada." });
    return false;
  }

  function requirePerm(session, permission) {
    if (!hasPermission(session.roleCode, permission)) {
      throw Object.assign(new Error(`Permiso insuficiente (${permission}).`), {
        statusCode: 403,
      });
    }
  }

  function createSessionCookie(token, maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000)) {
    return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
  }

  const requestHandler = async (req, res) => {
    try {
      const token = extractSessionToken(req);
      if (token) {
        if (identityVerifier) {
          req.firebaseIdentity = await verifyFirebaseToken(token);
          req.phase1Session = await resolveFirebaseSession(req.firebaseIdentity);
        } else if (allowLocalAuth) {
          const localSession = await store.getSessionByTokenHash(sha256Hex(token));
          if (localSession) req.phase1Session = { ...localSession, rawToken: token };
        } else {
          req.firebaseIdentity = await verifyFirebaseToken(token);
          req.phase1Session = await resolveFirebaseSession(req.firebaseIdentity);
        }
      }

      const url = new URL(req.url || "/", "http://localhost");
      const pathname = url.pathname;
      const method = req.method || "GET";

      // Health check público
      if (method === "GET" && pathname === "/api/v1/health") {
        return sendJson(res, 200, {
          status: "ok",
          phase: 1,
          persistenceDriver: store.driver,
          aiProvider: aiService.providerName,
          firebaseAdminConfigured: Boolean(
            process.env.KALAHARI_FIREBASE_SERVICE_ACCOUNT_JSON ||
              process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
              (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) ||
              process.env.GOOGLE_APPLICATION_CREDENTIALS
          ),
          timestamp: new Date().toISOString(),
        });
      }

      // --- AUTH ---
      if (method === "POST" && pathname === "/api/v1/auth/bootstrap") {
        const identity = req.firebaseIdentity;
        if (!identity) {
          return sendJson(res, 401, { error: "Se requiere una sesión válida de Firebase." });
        }

        const uid = assertRequiredString(identity.uid, "Identificador de Firebase", 1, 128);
        const email = assertEmail(identity.email);
        const emailPrefix = email.split("@")[0];
        const body = await readJsonBody(req);
        const explicitDisplayName = String(body.displayName || identity.displayName || "").trim();
        const displayName = assertRequiredString(
          explicitDisplayName || emailPrefix,
          "Nombre",
          2,
          120
        );
        const preferredLocale = ["en", "pt", "es"].includes(body.locale) ? body.locale : "es";
        let user = await store.getUserById(uid);

        if (!user) {
          const existingEmail = await store.getUserByEmail(email);
          if (existingEmail) {
            return sendJson(res, 409, {
              error:
                "Este correo ya está asociado a otra identidad. Se requiere vinculación administrativa.",
            });
          }

          try {
            user = await store.createUser({
              id: uid,
              email,
              passwordHash: hashPassword(generateOpaqueToken(32)),
              displayName,
              preferredLocale,
              householdId: uid,
            });
          } catch (error) {
            user = await store.getUserById(uid);
            if (!user) throw error;
          }
        } else if (
          explicitDisplayName &&
          explicitDisplayName !== emailPrefix &&
          (!user.display_name || user.display_name === emailPrefix)
        ) {
          user = await store.updateUserDisplayName(uid, displayName);
        }

        if (user.email && user.email !== email) {
          return sendJson(res, 403, {
            error: "El correo de la sesión no coincide con la identidad vinculada.",
          });
        }

        const householdId = user.household_id || uid;
        const membershipRecord = await store.getMembershipRecord(householdId, uid);
        if (!membershipRecord && householdId === uid) {
          if (householdId !== uid) {
            return sendJson(res, 403, {
              error: "La identidad no tiene una membresía activa en ningún hogar.",
            });
          }

          let organization = await store.getOrganizationById(householdId);
          if (!organization) {
            try {
              organization = await store.createOrganization({
                id: householdId,
                ownerUid: uid,
                name:
                  String(body.householdName || "").trim() ||
                  `Hogar de ${displayName.split(" ")[0]}`,
                timezone: String(body.timezone || "Africa/Sao_Tome"),
                defaultCurrency: String(body.defaultCurrency || "STN"),
                defaultLocale: preferredLocale,
              });
            } catch (error) {
              organization = await store.getOrganizationById(householdId);
              if (!organization) throw error;
            }
          }
          if (organization.ownerUid && organization.ownerUid !== uid) {
            return sendJson(res, 403, {
              error: "El hogar vinculado pertenece a otra identidad.",
            });
          }

          let membershipCreated = false;
          try {
            await store.createMembership({
              id: generateId("mem"),
              organizationId: organization.id,
              userId: uid,
              roleCode: "system_owner",
            });
            membershipCreated = true;
          } catch (error) {
            if (!(await store.getMembership(householdId, uid))) throw error;
          }

          if (membershipCreated) {
            await store.appendAuditEvent({
              id: generateId("aud"),
              organizationId: organization.id,
              actorUserId: uid,
              actorName: user.display_name,
              action: "auth.firebase_identity_linked",
              entityType: "organization",
              entityId: organization.id,
              newValue: { email, roleCode: "system_owner" },
              source: "firebase_auth",
            });
          }
        } else if (
          explicitDisplayName &&
          explicitDisplayName !== emailPrefix &&
          householdId === uid
        ) {
          const currentOrg = await store.getOrganizationById(householdId);
          if (
            currentOrg &&
            !currentOrg.setupCompleted &&
            currentOrg.name === `Hogar de ${emailPrefix}`
          ) {
            await store.updateOrganization(householdId, {
              name: `Hogar de ${displayName.split(" ")[0]}`,
            });
          }
        }

        const session = await resolveFirebaseSession(identity);
        if (!session) {
          return sendJson(res, 403, {
            error: "La identidad no tiene una membresía activa en ningún hogar.",
          });
        }
        const organization = await store.getOrganizationById(session.organizationId);
        return sendJson(res, 200, {
          user: {
            id: session.userId,
            email: session.email,
            displayName: session.displayName,
            roleCode: session.roleCode,
            preferredLocale: session.preferredLocale,
            permissions: getRolePermissions(session.roleCode),
          },
          organization,
        });
      }

      if (method === "POST" && pathname === "/api/v1/auth/register") {
        if (!requireLocalAuthEnabled(res)) return;
        enforceRateLimit(`auth:${req.socket.remoteAddress || "local"}`);
        const body = await readJsonBody(req);
        const email = assertEmail(body.email);
        const displayName = assertRequiredString(body.displayName || body.name, "Nombre", 2, 120);
        const password = assertRequiredString(body.password, "Contraseña", 8, 128);
        const householdName =
          String(body.householdName || "").trim() || `Hogar de ${displayName.split(" ")[0]}`;
        const preferredLocale = ["en", "pt", "es"].includes(body.locale) ? body.locale : "es";

        if (await store.getUserByEmail(email)) {
          return sendJson(res, 409, { error: "Ya existe una cuenta registrada con ese correo." });
        }

        const userId = generateId("usr");
        const orgId = generateId("org");
        const user = await store.createUser({
          id: userId,
          email,
          passwordHash: hashPassword(password),
          displayName,
          preferredLocale,
          householdId: orgId,
        });
        const org = await store.createOrganization({
          id: orgId,
          ownerUid: userId,
          name: householdName,
          timezone: String(body.timezone || "Africa/Sao_Tome"),
          defaultCurrency: String(body.defaultCurrency || "STN"),
          defaultLocale: preferredLocale,
          setupCompleted: Boolean(body.setupCompleted),
        });
        await store.createMembership({
          id: generateId("mem"),
          organizationId: org.id,
          userId: user.id,
          roleCode: "system_owner",
        });

        const rawToken = generateOpaqueToken(32);
        await store.createSession({
          id: generateId("ses"),
          userId: user.id,
          organizationId: org.id,
          tokenHash: sha256Hex(rawToken),
          expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
        });

        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: org.id,
          actorUserId: user.id,
          actorName: user.display_name,
          action: "auth.registered",
          entityType: "organization",
          entityId: org.id,
          newValue: { email: user.email, organizationName: org.name, roleCode: "system_owner" },
          source: "auth_api",
        });

        return sendJson(
          res,
          201,
          {
            token: rawToken,
            user: {
              id: user.id,
              email: user.email,
              displayName: user.display_name,
              roleCode: "system_owner",
              preferredLocale: user.preferred_locale,
              permissions: getRolePermissions("system_owner"),
            },
            organization: org,
          },
          { "Set-Cookie": createSessionCookie(rawToken) }
        );
      }

      if (method === "POST" && pathname === "/api/v1/auth/login") {
        if (!requireLocalAuthEnabled(res)) return;
        enforceRateLimit(`auth:${req.socket.remoteAddress || "local"}`);
        const body = await readJsonBody(req);
        const email = assertEmail(body.email);
        const password = String(body.password || "");
        const user = await store.getUserByEmail(email);

        if (!user || !verifyPassword(password, user.password_hash)) {
          return sendJson(res, 401, { error: "Credenciales inválidas." });
        }

        const membership = await store.getPrimaryMembershipForUser(user.id);
        if (!membership) {
          return sendJson(res, 403, { error: "La cuenta no tiene una membresía activa." });
        }
        const org = await store.getOrganizationById(membership.organization_id);
        const rawToken = generateOpaqueToken(32);
        await store.createSession({
          id: generateId("ses"),
          userId: user.id,
          organizationId: org.id,
          tokenHash: sha256Hex(rawToken),
          expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
        });

        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: org.id,
          actorUserId: user.id,
          actorName: user.display_name,
          action: "auth.signed_in",
          entityType: "user",
          entityId: user.id,
          newValue: { email: user.email, roleCode: membership.role_code },
          source: "auth_api",
        });

        return sendJson(
          res,
          200,
          {
            token: rawToken,
            user: {
              id: user.id,
              email: user.email,
              displayName: user.display_name,
              roleCode: membership.role_code,
              preferredLocale: user.preferred_locale,
              permissions: getRolePermissions(membership.role_code),
            },
            organization: org,
          },
          { "Set-Cookie": createSessionCookie(rawToken) }
        );
      }

      if (method === "POST" && pathname === "/api/v1/auth/logout") {
        const session = requireAuth(req);
        if (session.rawToken) await store.revokeSession(sha256Hex(session.rawToken));
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "auth.signed_out",
          entityType: "session",
          entityId: session.sessionId,
          source: "auth_api",
        });
        return sendJson(
          res,
          200,
          { ok: true },
          { "Set-Cookie": createSessionCookie("", 0) }
        );
      }

      if (method === "GET" && pathname === "/api/v1/auth/me") {
        const session = requireAuth(req);
        const org = await store.getOrganizationById(session.organizationId);
        return sendJson(res, 200, {
          user: {
            id: session.userId,
            email: session.email,
            displayName: session.displayName,
            roleCode: session.roleCode,
            preferredLocale: session.preferredLocale,
            permissions: getRolePermissions(session.roleCode),
          },
          organization: org,
        });
      }

      if (method === "POST" && pathname === "/api/v1/auth/recovery/request") {
        if (!requireLocalAuthEnabled(res)) return;
        enforceRateLimit(`recovery:${req.socket.remoteAddress || "local"}`);
        const body = await readJsonBody(req);
        const email = assertEmail(body.email);
        const user = await store.getUserByEmail(email);
        let resetTokenForTest = null;
        if (user) {
          const rawResetToken = generateOpaqueToken(24);
          await store.createPasswordResetToken({
            id: generateId("rst"),
            userId: user.id,
            tokenHash: sha256Hex(rawResetToken),
            expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString(),
          });
          // Solo exponer en respuesta en entorno de pruebas local (sin SMTP configurado)
          if (process.env.NODE_ENV === "test") {
            resetTokenForTest = rawResetToken;
          }
        }
        return sendJson(res, 200, {
          ok: true,
          message:
            "Si existe una cuenta con ese correo, se generó la solicitud de recuperación.",
          ...(resetTokenForTest ? { testResetToken: resetTokenForTest } : {}),
        });
      }

      if (method === "POST" && pathname === "/api/v1/auth/recovery/confirm") {
        if (!requireLocalAuthEnabled(res)) return;
        const body = await readJsonBody(req);
        const token = assertRequiredString(body.token, "Token de recuperación", 10, 200);
        const newPassword = assertRequiredString(body.newPassword, "Nueva contraseña", 8, 128);
        const record = await store.consumePasswordResetToken(sha256Hex(token));
        if (!record) {
          return sendJson(res, 400, { error: "El enlace o token de recuperación expiró o no es válido." });
        }
        await store.updateUserPassword(record.user_id, hashPassword(newPassword));
        return sendJson(res, 200, { ok: true });
      }

      // --- ORGANIZATION & MEMBERS ---
      if (method === "GET" && pathname === "/api/v1/organization") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.ORGANIZATION_READ);
        return sendJson(res, 200, {
          organization: await store.getOrganizationById(session.organizationId),
        });
      }

      if (method === "PATCH" && pathname === "/api/v1/organization") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.ORGANIZATION_MANAGE);
        const body = await readJsonBody(req);
        const before = await store.getOrganizationById(session.organizationId);
        const updated = await store.updateOrganization(session.organizationId, {
          name: body.name ? assertRequiredString(body.name, "Nombre del hogar", 2, 120) : undefined,
          timezone: body.timezone ? String(body.timezone).trim() : undefined,
          defaultCurrency: body.defaultCurrency
            ? String(body.defaultCurrency).trim().toUpperCase()
            : undefined,
          defaultLocale: ["en", "pt", "es"].includes(body.defaultLocale)
            ? body.defaultLocale
            : undefined,
          setupCompleted:
            typeof body.setupCompleted === "boolean" ? body.setupCompleted : undefined,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "organization.updated",
          entityType: "organization",
          entityId: session.organizationId,
          oldValue: before,
          newValue: updated,
        });
        return sendJson(res, 200, { organization: updated });
      }

      if (method === "GET" && pathname === "/api/v1/members") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.MEMBERS_READ);
        return sendJson(res, 200, {
          members: await store.listMembers(session.organizationId),
        });
      }

      if (method === "POST" && pathname === "/api/v1/members") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.MEMBERS_MANAGE);
        const body = await readJsonBody(req);
        const email = assertEmail(body.email);
        const displayName = assertRequiredString(body.displayName || body.name, "Nombre", 2, 120);
        const password = assertRequiredString(body.password, "Contraseña", 8, 128);
        const roleCode = normalizeRoleCode(body.roleCode || body.role);

        if (await store.getUserByEmail(email)) {
          return sendJson(res, 409, { error: "Ya existe un usuario con ese correo." });
        }

        const user = await store.createUser({
          id: generateId("usr"),
          email,
          passwordHash: hashPassword(password),
          displayName,
          preferredLocale: ["en", "pt", "es"].includes(body.locale) ? body.locale : "es",
          householdId: session.organizationId,
        });
        const membership = await store.createMembership({
          id: generateId("mem"),
          organizationId: session.organizationId,
          userId: user.id,
          roleCode,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "member.created",
          entityType: "membership",
          entityId: membership.id,
          newValue: { email, displayName, roleCode },
        });
        return sendJson(res, 201, {
          member: {
            id: membership.id,
            userId: user.id,
            email: user.email,
            displayName: user.display_name,
            roleCode,
          },
        });
      }

      // --- PEOPLE ---
      if (method === "GET" && pathname === "/api/v1/people") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.PEOPLE_READ);
        const people = (await store
          .listPeople(session.organizationId))
          .map((person) => sanitizePersonForRole(person, session.roleCode));
        return sendJson(res, 200, { people });
      }

      if (method === "POST" && pathname === "/api/v1/people") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.PEOPLE_WRITE);
        const body = await readJsonBody(req);
        const legalName = assertRequiredString(body.legalName || body.name, "Nombre legal", 2, 150);
        const person = await store.createPerson({
          id: generateId("per"),
          organizationId: session.organizationId,
          legalName,
          preferredName: String(body.preferredName || "").trim(),
          category: String(body.category || "adult_household_member").trim(),
          operationalRoles: Array.isArray(body.operationalRoles) ? body.operationalRoles : [],
          legalClassification: String(body.legalClassification || "to_be_confirmed").trim(),
          phone: String(body.phone || "").trim(),
          email: String(body.email || "").trim(),
          birthDate: String(body.birthDate || "").trim(),
          locationId: body.locationId || null,
          departmentId: body.departmentId || null,
          status: String(body.status || "active").trim(),
          sensitiveNotes: hasPermission(session.roleCode, PERMISSIONS.PEOPLE_READ_SENSITIVE)
            ? String(body.sensitiveNotes || "").trim()
            : "",
          createdBy: session.userId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "person.created",
          entityType: "person",
          entityId: person.id,
          newValue: { legalName: person.legalName, category: person.category },
        });
        return sendJson(res, 201, {
          person: sanitizePersonForRole(person, session.roleCode),
        });
      }

      const personMatch = pathname.match(/^\/api\/v1\/people\/([^/]+)$/);
      if (personMatch) {
        const session = requireAuth(req);
        const personId = personMatch[1];
        if (method === "PATCH") {
          requirePerm(session, PERMISSIONS.PEOPLE_WRITE);
          const before = await store.getPersonById(session.organizationId, personId);
          if (!before) return sendJson(res, 404, { error: "Persona no encontrada." });
          const body = await readJsonBody(req);
          const patch = { ...body };
          if (
            !hasPermission(session.roleCode, PERMISSIONS.PEOPLE_READ_SENSITIVE) ||
            body.sensitiveNotes === undefined
          ) {
            delete patch.sensitiveNotes;
          }
          const updated = await store.updatePerson(session.organizationId, personId, patch);
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "person.updated",
            entityType: "person",
            entityId: personId,
            oldValue: { legalName: before.legalName, category: before.category },
            newValue: { legalName: updated.legalName, category: updated.category },
          });
          return sendJson(res, 200, {
            person: sanitizePersonForRole(updated, session.roleCode),
          });
        }
        if (method === "DELETE") {
          requirePerm(session, PERMISSIONS.PEOPLE_WRITE);
          const deleted = await store.softDeletePerson(session.organizationId, personId);
          if (!deleted) return sendJson(res, 404, { error: "Persona no encontrada." });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "person.soft_deleted",
            entityType: "person",
            entityId: personId,
            oldValue: { legalName: deleted.legalName },
          });
          return sendJson(res, 200, { ok: true, id: personId });
        }
      }

      // --- LOCATIONS ---
      if (method === "GET" && pathname === "/api/v1/locations") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.LOCATIONS_READ);
        const locations = await store.listLocations(session.organizationId);
        return sendJson(res, 200, { locations, tree: buildLocationTree(locations) });
      }

      if (method === "POST" && pathname === "/api/v1/locations") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.LOCATIONS_WRITE);
        const body = await readJsonBody(req);
        const name = assertRequiredString(body.name, "Nombre de ubicación", 2, 120);
        if (body.parentLocationId) {
          const parent = await store.getLocationById(session.organizationId, body.parentLocationId);
          if (!parent) {
            return sendJson(res, 400, { error: "La ubicación padre no existe en esta organización." });
          }
        }
        const location = await store.createLocation({
          id: generateId("loc"),
          organizationId: session.organizationId,
          parentLocationId: body.parentLocationId || null,
          name,
          locationType: String(body.locationType || "area").trim(),
          description: String(body.description || "").trim(),
          createdBy: session.userId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "location.created",
          entityType: "location",
          entityId: location.id,
          newValue: location,
        });
        return sendJson(res, 201, { location });
      }

      const locationMatch = pathname.match(/^\/api\/v1\/locations\/([^/]+)$/);
      if (locationMatch) {
        const session = requireAuth(req);
        const locationId = locationMatch[1];
        if (method === "PATCH") {
          requirePerm(session, PERMISSIONS.LOCATIONS_WRITE);
          const before = await store.getLocationById(session.organizationId, locationId);
          if (!before) return sendJson(res, 404, { error: "Ubicación no encontrada." });
          const body = await readJsonBody(req);
          if (body.parentLocationId === locationId) {
            return sendJson(res, 400, { error: "Una ubicación no puede ser su propio padre." });
          }
          const updated = await store.updateLocation(session.organizationId, locationId, body);
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "location.updated",
            entityType: "location",
            entityId: locationId,
            oldValue: before,
            newValue: updated,
          });
          return sendJson(res, 200, { location: updated });
        }
        if (method === "DELETE") {
          requirePerm(session, PERMISSIONS.LOCATIONS_WRITE);
          const deleted = await store.softDeleteLocation(session.organizationId, locationId);
          if (!deleted) return sendJson(res, 404, { error: "Ubicación no encontrada." });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "location.soft_deleted",
            entityType: "location",
            entityId: locationId,
            oldValue: deleted,
          });
          return sendJson(res, 200, { ok: true, id: locationId });
        }
      }

      // --- DEPARTMENTS ---
      if (method === "GET" && pathname === "/api/v1/departments") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.DEPARTMENTS_READ);
        return sendJson(res, 200, {
          departments: await store.listDepartments(session.organizationId),
        });
      }

      if (method === "POST" && pathname === "/api/v1/departments") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.DEPARTMENTS_WRITE);
        const body = await readJsonBody(req);
        const name = assertRequiredString(body.name, "Nombre de departamento", 2, 120);
        const department = await store.createDepartment({
          id: generateId("dep"),
          organizationId: session.organizationId,
          name,
          description: String(body.description || "").trim(),
          leaderPersonId: body.leaderPersonId || null,
          leaderName: String(body.leaderName || body.manager || "").trim(),
          createdBy: session.userId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "department.created",
          entityType: "department",
          entityId: department.id,
          newValue: department,
        });
        return sendJson(res, 201, { department });
      }

      const deptMatch = pathname.match(/^\/api\/v1\/departments\/([^/]+)$/);
      if (deptMatch) {
        const session = requireAuth(req);
        const deptId = deptMatch[1];
        if (method === "PATCH") {
          requirePerm(session, PERMISSIONS.DEPARTMENTS_WRITE);
          const before = await store.getDepartmentById(session.organizationId, deptId);
          if (!before) return sendJson(res, 404, { error: "Departamento no encontrado." });
          const body = await readJsonBody(req);
          const updated = await store.updateDepartment(session.organizationId, deptId, body);
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "department.updated",
            entityType: "department",
            entityId: deptId,
            oldValue: before,
            newValue: updated,
          });
          return sendJson(res, 200, { department: updated });
        }
        if (method === "DELETE") {
          requirePerm(session, PERMISSIONS.DEPARTMENTS_WRITE);
          const deleted = await store.softDeleteDepartment(session.organizationId, deptId);
          if (!deleted) return sendJson(res, 404, { error: "Departamento no encontrado." });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "department.soft_deleted",
            entityType: "department",
            entityId: deptId,
            oldValue: deleted,
          });
          return sendJson(res, 200, { ok: true, id: deptId });
        }
      }

      // --- TASKS ---
      if (method === "GET" && pathname === "/api/v1/tasks") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.TASKS_READ);
        const tasks = filterTasksForSession(
          await store.listTasks(session.organizationId),
          session
        );
        return sendJson(res, 200, { tasks });
      }

      if (method === "POST" && pathname === "/api/v1/tasks") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.TASKS_WRITE);
        const body = await readJsonBody(req);
        const title = assertRequiredString(body.title, "Título de la tarea", 2, 200);
        const task = await store.createTask({
          id: generateId("tsk"),
          organizationId: session.organizationId,
          title,
          description: String(body.description || "").trim(),
          ownerPersonId: body.ownerPersonId || null,
          ownerName: String(body.ownerName || session.displayName).trim(),
          dueDate: String(body.dueDate || "").trim(),
          priority: ["low", "medium", "high"].includes(body.priority) ? body.priority : "medium",
          locationId: body.locationId || null,
          departmentId: body.departmentId || null,
          status: String(body.status || "pending").trim(),
          visibility: body.visibility === "private" ? "private" : "organization",
          createdBy: session.userId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "task.created",
          entityType: "task",
          entityId: task.id,
          newValue: task,
        });
        return sendJson(res, 201, { task });
      }

      const taskMatch = pathname.match(/^\/api\/v1\/tasks\/([^/]+)$/);
      if (taskMatch) {
        const session = requireAuth(req);
        const taskId = taskMatch[1];
        if (method === "PATCH") {
          requirePerm(session, PERMISSIONS.TASKS_WRITE);
          const before = await store.getTaskById(session.organizationId, taskId);
          if (!before) return sendJson(res, 404, { error: "Tarea no encontrada." });
          const body = await readJsonBody(req);
          const updated = await store.updateTask(session.organizationId, taskId, body);
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "task.updated",
            entityType: "task",
            entityId: taskId,
            oldValue: { status: before.status, title: before.title },
            newValue: { status: updated.status, title: updated.title },
          });
          return sendJson(res, 200, { task: updated });
        }
        if (method === "DELETE") {
          requirePerm(session, PERMISSIONS.TASKS_WRITE);
          const deleted = await store.softDeleteTask(session.organizationId, taskId);
          if (!deleted) return sendJson(res, 404, { error: "Tarea no encontrada." });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "task.soft_deleted",
            entityType: "task",
            entityId: taskId,
            oldValue: { title: deleted.title },
          });
          return sendJson(res, 200, { ok: true, id: taskId });
        }
      }

      // --- EVENTS ---
      if (method === "GET" && pathname === "/api/v1/events") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.EVENTS_READ);
        return sendJson(res, 200, {
          events: await store.listEvents(session.organizationId),
        });
      }

      if (method === "POST" && pathname === "/api/v1/events") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.EVENTS_WRITE);
        const body = await readJsonBody(req);
        const title = assertRequiredString(body.title, "Título del evento", 2, 200);
        const eventDate = assertRequiredString(body.eventDate, "Fecha del evento", 4, 40);
        const event = await store.createEvent({
          id: generateId("evt"),
          organizationId: session.organizationId,
          title,
          purpose: String(body.purpose || "").trim(),
          category: String(body.category || "family").trim(),
          eventDate,
          eventTime: String(body.eventTime || "").trim(),
          coordinatorName: String(body.coordinatorName || session.displayName).trim(),
          locationId: body.locationId || null,
          locationName: String(body.locationName || "").trim(),
          participants: Array.isArray(body.participants) ? body.participants : [],
          status: String(body.status || "scheduled").trim(),
          notes: String(body.notes || "").trim(),
          createdBy: session.userId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "event.created",
          entityType: "event",
          entityId: event.id,
          newValue: event,
        });
        return sendJson(res, 201, { event });
      }

      const eventMatch = pathname.match(/^\/api\/v1\/events\/([^/]+)$/);
      if (eventMatch) {
        const session = requireAuth(req);
        const eventId = eventMatch[1];
        if (method === "PATCH") {
          requirePerm(session, PERMISSIONS.EVENTS_WRITE);
          const before = await store.getEventById(session.organizationId, eventId);
          if (!before) return sendJson(res, 404, { error: "Evento no encontrado." });
          const body = await readJsonBody(req);
          const updated = await store.updateEvent(session.organizationId, eventId, body);
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "event.updated",
            entityType: "event",
            entityId: eventId,
            oldValue: { status: before.status, title: before.title },
            newValue: { status: updated.status, title: updated.title },
          });
          return sendJson(res, 200, { event: updated });
        }
        if (method === "DELETE") {
          requirePerm(session, PERMISSIONS.EVENTS_WRITE);
          const deleted = await store.softDeleteEvent(session.organizationId, eventId);
          if (!deleted) return sendJson(res, 404, { error: "Evento no encontrado." });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "event.soft_deleted",
            entityType: "event",
            entityId: eventId,
            oldValue: { title: deleted.title, eventDate: deleted.eventDate },
          });
          return sendJson(res, 200, { ok: true, id: eventId });
        }
      }

      // --- UNIVERSAL INBOX ---
      if (method === "GET" && pathname === "/api/v1/inbox") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.INBOX_READ);
        const items = filterInboxForSession(
          await store.listInboxItems(session.organizationId),
          session
        );
        return sendJson(res, 200, { items });
      }

      if (method === "POST" && pathname === "/api/v1/inbox") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.INBOX_WRITE);
        const body = await readJsonBody(req);
        const title = assertRequiredString(body.title || body.content, "Contenido del inbox", 2, 200);
        const item = await store.createInboxItem({
          id: generateId("inb"),
          organizationId: session.organizationId,
          sourceType: String(body.sourceType || "text").trim(),
          title,
          content: String(body.content || "").trim(),
          fileId: body.fileId || null,
          suggestedDestination: String(body.suggestedDestination || "task").trim(),
          createdBy: session.userId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "inbox.captured",
          entityType: "inbox_item",
          entityId: item.id,
          newValue: item,
        });
        return sendJson(res, 201, { item });
      }

      const inboxItemMatch = pathname.match(/^\/api\/v1\/inbox\/([^/]+)$/);
      if (inboxItemMatch) {
        const session = requireAuth(req);
        const inboxId = inboxItemMatch[1];
        if (method === "PATCH") {
          requirePerm(session, PERMISSIONS.INBOX_WRITE);
          const before = await store.getInboxItemById(session.organizationId, inboxId);
          if (!before || (before.createdBy !== session.userId && !isPrivilegedRole(session.roleCode))) {
            return sendJson(res, 404, { error: "Elemento de Inbox no encontrado." });
          }
          const body = await readJsonBody(req);
          const status = String(body.status || "").trim();
          if (!["open", "archived"].includes(status)) {
            return sendJson(res, 400, { error: "Estado de Inbox no válido." });
          }
          const updated = await store.updateInboxItem(session.organizationId, inboxId, {
            status,
          });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: `inbox.${status}`,
            entityType: "inbox_item",
            entityId: updated.id,
            oldValue: { status: before.status },
            newValue: { status: updated.status },
          });
          return sendJson(res, 200, { item: updated });
        }
        if (method === "DELETE") {
          requirePerm(session, PERMISSIONS.INBOX_WRITE);
          const before = await store.getInboxItemById(session.organizationId, inboxId);
          if (!before || (before.createdBy !== session.userId && !isPrivilegedRole(session.roleCode))) {
            return sendJson(res, 404, { error: "Elemento de Inbox no encontrado." });
          }
          const deleted = await store.softDeleteInboxItem(session.organizationId, inboxId);
          if (!deleted) return sendJson(res, 404, { error: "Elemento de Inbox no encontrado." });
          await store.appendAuditEvent({
            id: generateId("aud"),
            organizationId: session.organizationId,
            actorUserId: session.userId,
            actorName: session.displayName,
            action: "inbox.soft_deleted",
            entityType: "inbox_item",
            entityId: inboxId,
            oldValue: { title: deleted.title },
          });
          return sendJson(res, 200, { ok: true, id: inboxId });
        }
      }

      const inboxConvertMatch = pathname.match(/^\/api\/v1\/inbox\/([^/]+)\/convert$/);
      if (method === "POST" && inboxConvertMatch) {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.INBOX_WRITE);
        const item = await store.getInboxItemById(
          session.organizationId,
          inboxConvertMatch[1]
        );
        if (!item) return sendJson(res, 404, { error: "Elemento de bandeja no encontrado." });
        if (!isPrivilegedRole(session.roleCode) && item.createdBy !== session.userId) {
          return sendJson(res, 403, { error: "No autorizado para modificar este elemento." });
        }
        const body = await readJsonBody(req);
        const targetType = body.targetType === "event" ? "event" : "task";

        let created;
        if (targetType === "event") {
          requirePerm(session, PERMISSIONS.EVENTS_WRITE);
          const eventDate = assertRequiredString(body.eventDate, "Fecha del evento", 4, 40);
          created = await store.createEvent({
            id: generateId("evt"),
            organizationId: session.organizationId,
            title: String(body.title || item.title).trim(),
            eventDate,
            notes: item.content,
            coordinatorName: session.displayName,
            createdBy: session.userId,
          });
        } else {
          requirePerm(session, PERMISSIONS.TASKS_WRITE);
          created = await store.createTask({
            id: generateId("tsk"),
            organizationId: session.organizationId,
            title: String(body.title || item.title).trim(),
            description: item.content,
            dueDate: String(body.dueDate || "").trim(),
            ownerName: session.displayName,
            createdBy: session.userId,
          });
        }

        const updatedInbox = await store.updateInboxItem(session.organizationId, item.id, {
          status: "processed",
          linkedEntityType: targetType,
          linkedEntityId: created.id,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: `inbox.converted_to_${targetType}`,
          entityType: "inbox_item",
          entityId: item.id,
          newValue: { linkedEntityType: targetType, linkedEntityId: created.id },
        });
        return sendJson(res, 200, { item: updatedInbox, entityType: targetType, entity: created });
      }

      // --- PRIVATE OBJECT STORAGE ---
      if (method === "POST" && pathname === "/api/v1/files") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.FILES_WRITE);
        const body = await readJsonBody(req, 15 * 1024 * 1024);
        const filename = assertRequiredString(body.filename, "Nombre de archivo", 1, 140);
        const contentBase64 = assertRequiredString(body.contentBase64, "Contenido del archivo", 1, 14 * 1024 * 1024);
        const buffer = Buffer.from(contentBase64, "base64");

        const stored = objectStorage.putObject({
          organizationId: session.organizationId,
          filename,
          mimeType: body.mimeType || "application/octet-stream",
          buffer,
        });
        const record = await store.createFileRecord({
          ...stored,
          organizationId: session.organizationId,
          sensitivity: String(body.sensitivity || "standard"),
          uploadedBy: session.userId,
        });
        const signedToken = objectStorage.createSignedUrlToken({
          fileId: record.id,
          organizationId: session.organizationId,
        });
        await store.appendAuditEvent({
          id: generateId("aud"),
          organizationId: session.organizationId,
          actorUserId: session.userId,
          actorName: session.displayName,
          action: "file.uploaded",
          entityType: "object_file",
          entityId: record.id,
          newValue: {
            filename: record.displayFilename,
            mimeType: record.mimeType,
            sizeBytes: record.sizeBytes,
            sha256Checksum: record.sha256Checksum,
          },
        });
        return sendJson(res, 201, {
          file: record,
          signedDownloadUrl: `/api/v1/files/${record.id}/download?token=${encodeURIComponent(signedToken)}`,
        });
      }

      const fileDownloadMatch = pathname.match(/^\/api\/v1\/files\/([^/]+)\/download$/);
      if (method === "GET" && fileDownloadMatch) {
        const fileId = fileDownloadMatch[1];
        const signedToken = url.searchParams.get("token");
        let orgId = null;

        if (signedToken) {
          const verified = objectStorage.verifySignedUrlToken(signedToken);
          if (!verified || verified.fileId !== fileId) {
            return sendJson(res, 403, { error: "Token de descarga inválido o expirado." });
          }
          orgId = verified.organizationId;
        } else {
          const session = requireAuth(req);
          requirePerm(session, PERMISSIONS.FILES_READ);
          orgId = session.organizationId;
        }

        const record = await store.getFileById(orgId, fileId);
        if (!record) return sendJson(res, 404, { error: "Archivo no encontrado." });
        const buffer = objectStorage.getObjectBuffer(record.storageKey);
        if (!buffer) return sendJson(res, 404, { error: "Objeto binario no encontrado." });

        res.writeHead(200, {
          "Content-Type": record.mimeType,
          "Content-Disposition": `attachment; filename="${record.displayFilename}"`,
          "X-Content-Type-Options": "nosniff",
          "X-Checksum-SHA256": record.sha256Checksum,
        });
        res.end(buffer);
        return;
      }

      // --- KALAHARI COACH & WORKFLOWS ---
      if (method === "POST" && pathname === "/api/v1/coach/message") {
        const session = requireAuth(req);
        const body = await readJsonBody(req);
        const message = assertRequiredString(body.message, "Mensaje", 1, 4000);
        const history = Array.isArray(body.history)
          ? body.history
              .slice(-8)
              .filter((item) => item && typeof item.text === "string" && item.text.trim())
              .map((item) => ({
                role: item.role === "model" ? "model" : "user",
                text: item.text.trim().slice(0, 1000),
              }))
          : [];
        const result = await workflowEngine.processCoachMessage({
          session,
          message,
          locale: body.locale,
          workflowId: body.workflowId || null,
          history,
        });
        return sendJson(res, 200, result);
      }

      const confirmMatch = pathname.match(/^\/api\/v1\/coach\/workflows\/([^/]+)\/confirm$/);
      if (method === "POST" && confirmMatch) {
        const session = requireAuth(req);
        const body = await readJsonBody(req);
        const result = await workflowEngine.confirmWorkflow({
          session,
          workflowId: confirmMatch[1],
          editedPayload: body.payload || {},
        });
        return sendJson(res, 200, result);
      }

      const cancelMatch = pathname.match(/^\/api\/v1\/coach\/workflows\/([^/]+)\/cancel$/);
      if (method === "POST" && cancelMatch) {
        const session = requireAuth(req);
        const result = await workflowEngine.cancelWorkflow({
          session,
          workflowId: cancelMatch[1],
        });
        return sendJson(res, 200, result);
      }

      // --- ACTION CENTER ---
      if (method === "GET" && pathname === "/api/v1/action-center") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.ACTION_CENTER_READ);
        const todayIso = new Date().toISOString().slice(0, 10);
        const tasks = hasPermission(session.roleCode, PERMISSIONS.TASKS_READ)
          ? filterTasksForSession(
              await store.listTasks(session.organizationId),
              session
            )
          : [];
        const events = hasPermission(session.roleCode, PERMISSIONS.EVENTS_READ)
          ? await store.listEvents(session.organizationId)
          : [];
        const inbox = hasPermission(session.roleCode, PERMISSIONS.INBOX_READ)
          ? filterInboxForSession(
              await store.listInboxItems(session.organizationId),
              session
            ).filter((item) => item.status === "open")
          : [];
        const pendingConfirmations = await store.listPendingWorkflows(
          session.organizationId,
          session.userId
        );

        const overdueTasks = tasks.filter(
          (t) => t.status !== "completed" && t.dueDate && t.dueDate < todayIso
        );
        const pendingTasks = tasks.filter((t) => t.status !== "completed");

        return sendJson(res, 200, {
          summary: {
            overdueTasks: overdueTasks.length,
            pendingTasks: pendingTasks.length,
            upcomingEvents: events.length,
            openInbox: inbox.length,
            pendingConfirmations: pendingConfirmations.length,
          },
          overdueTasks,
          pendingTasks: pendingTasks.slice(0, 10),
          upcomingEvents: events.slice(0, 10),
          openInbox: inbox.slice(0, 10),
          pendingConfirmations,
        });
      }

      // --- GLOBAL SEARCH (permission-scoped) ---
      if (method === "GET" && pathname === "/api/v1/search") {
        const session = requireAuth(req);
        requirePerm(session, PERMISSIONS.SEARCH_READ);
        const q = String(url.searchParams.get("q") || "").trim().toLowerCase();
        if (!q) return sendJson(res, 200, { query: "", results: [] });

        const orgId = session.organizationId;
        const results = [];

        if (hasPermission(session.roleCode, PERMISSIONS.PEOPLE_READ)) {
          (await store
            .listPeople(orgId))
            .map((p) => sanitizePersonForRole(p, session.roleCode))
            .filter((p) =>
              `${p.legalName} ${p.preferredName} ${p.category} ${p.phone}`
                .toLowerCase()
                .includes(q)
            )
            .forEach((p) =>
              results.push({ entityType: "person", id: p.id, title: p.legalName, detail: p.category })
            );
        }
        if (hasPermission(session.roleCode, PERMISSIONS.LOCATIONS_READ)) {
          (await store
            .listLocations(orgId))
            .filter((l) => `${l.name} ${l.description}`.toLowerCase().includes(q))
            .forEach((l) =>
              results.push({
                entityType: "location",
                id: l.id,
                title: l.name,
                detail: l.locationType,
              })
            );
        }
        if (hasPermission(session.roleCode, PERMISSIONS.DEPARTMENTS_READ)) {
          (await store
            .listDepartments(orgId))
            .filter((d) => `${d.name} ${d.leaderName}`.toLowerCase().includes(q))
            .forEach((d) =>
              results.push({
                entityType: "department",
                id: d.id,
                title: d.name,
                detail: d.leaderName,
              })
            );
        }
        if (hasPermission(session.roleCode, PERMISSIONS.TASKS_READ)) {
          filterTasksForSession(await store.listTasks(orgId), session)
            .filter((t) => `${t.title} ${t.description} ${t.ownerName}`.toLowerCase().includes(q))
            .forEach((t) =>
              results.push({ entityType: "task", id: t.id, title: t.title, detail: t.dueDate })
            );
        }
        if (hasPermission(session.roleCode, PERMISSIONS.EVENTS_READ)) {
          (await store
            .listEvents(orgId))
            .filter((e) => `${e.title} ${e.locationName} ${e.notes}`.toLowerCase().includes(q))
            .forEach((e) =>
              results.push({ entityType: "event", id: e.id, title: e.title, detail: e.eventDate })
            );
        }
        if (hasPermission(session.roleCode, PERMISSIONS.INBOX_READ)) {
          filterInboxForSession(await store.listInboxItems(orgId), session)
            .filter((item) => `${item.title} ${item.content}`.toLowerCase().includes(q))
            .forEach((item) =>
              results.push({
                entityType: "inbox_item",
                id: item.id,
                title: item.title,
                detail: item.content,
              })
            );
        }

        return sendJson(res, 200, { query: q, results: results.slice(0, 25) });
      }

      // --- AUDIT LOG (append-only, privileged only) ---
      if (pathname.startsWith("/api/v1/audit")) {
        const session = requireAuth(req);
        if (method !== "GET") {
          return sendJson(res, 405, {
            error: "El registro de auditoría es de solo anexado y no permite modificaciones.",
          });
        }
        requirePerm(session, PERMISSIONS.AUDIT_READ);
        const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 50));
        return sendJson(res, 200, {
          events: await store.listAuditEvents(session.organizationId, limit),
        });
      }

      return sendJson(res, 404, { error: "Ruta de API no encontrada." });
    } catch (error) {
      const status = error?.statusCode || 500;
      return sendJson(res, status, {
        error: status === 500 ? "Error interno del servidor." : error.message,
      });
    }
  };

  const server = http.createServer(requestHandler);

  return {
    server,
    handler: requestHandler,
    store,
    objectStorage,
    aiService,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          Promise.resolve().then(() => store.close()).then(resolve, reject);
        });
      }),
  };
}
