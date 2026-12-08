// Cliente HTTP para la API segura de Fase 1 (/api/v1/*).

let identityTokenProvider = async () => "";

export function configurePhase1IdentityTokenProvider(provider) {
  if (typeof provider !== "function") {
    throw new TypeError("El proveedor de tokens de identidad debe ser una función.");
  }
  identityTokenProvider = provider;
}

async function apiRequest(path, { method = "GET", body, token } = {}) {
  const effectiveToken = token ?? (await identityTokenProvider());
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (effectiveToken) headers.Authorization = `Bearer ${effectiveToken}`;

  const response = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (!response.ok) {
    const rawError = data?.error;
    const message =
      (typeof rawError === "string" && rawError.trim()) ||
      (typeof rawError?.message === "string" && rawError.message.trim()) ||
      (typeof data?.message === "string" && data.message.trim()) ||
      `Error de API (${response.status})`;
    const error = new Error(message);
    error.statusCode = response.status;
    throw error;
  }
  return data;
}

export const phase1Api = {
  health: () => apiRequest("/api/v1/health"),
  bootstrap: (payload) =>
    apiRequest("/api/v1/auth/bootstrap", { method: "POST", body: payload }),
  me: () => apiRequest("/api/v1/auth/me"),
  login: (payload) => apiRequest("/api/v1/auth/login", { method: "POST", body: payload }),
  register: (payload) => apiRequest("/api/v1/auth/register", { method: "POST", body: payload }),
  logout: () => apiRequest("/api/v1/auth/logout", { method: "POST" }),
  updateOrganization: (payload) =>
    apiRequest("/api/v1/organization", { method: "PATCH", body: payload }),
  listPeople: () => apiRequest("/api/v1/people"),
  createPerson: (payload) => apiRequest("/api/v1/people", { method: "POST", body: payload }),
  updatePerson: (id, payload) =>
    apiRequest(`/api/v1/people/${encodeURIComponent(id)}`, { method: "PATCH", body: payload }),
  deletePerson: (id) =>
    apiRequest(`/api/v1/people/${encodeURIComponent(id)}`, { method: "DELETE" }),
  listLocations: () => apiRequest("/api/v1/locations"),
  createLocation: (payload) => apiRequest("/api/v1/locations", { method: "POST", body: payload }),
  updateLocation: (id, payload) =>
    apiRequest(`/api/v1/locations/${encodeURIComponent(id)}`, { method: "PATCH", body: payload }),
  deleteLocation: (id) =>
    apiRequest(`/api/v1/locations/${encodeURIComponent(id)}`, { method: "DELETE" }),
  listDepartments: () => apiRequest("/api/v1/departments"),
  createDepartment: (payload) =>
    apiRequest("/api/v1/departments", { method: "POST", body: payload }),
  updateDepartment: (id, payload) =>
    apiRequest(`/api/v1/departments/${encodeURIComponent(id)}`, { method: "PATCH", body: payload }),
  deleteDepartment: (id) =>
    apiRequest(`/api/v1/departments/${encodeURIComponent(id)}`, { method: "DELETE" }),
  listTasks: () => apiRequest("/api/v1/tasks"),
  createTask: (payload) => apiRequest("/api/v1/tasks", { method: "POST", body: payload }),
  updateTask: (id, payload) =>
    apiRequest(`/api/v1/tasks/${encodeURIComponent(id)}`, { method: "PATCH", body: payload }),
  deleteTask: (id) =>
    apiRequest(`/api/v1/tasks/${encodeURIComponent(id)}`, { method: "DELETE" }),
  listEvents: () => apiRequest("/api/v1/events"),
  createEvent: (payload) => apiRequest("/api/v1/events", { method: "POST", body: payload }),
  updateEvent: (id, payload) =>
    apiRequest(`/api/v1/events/${encodeURIComponent(id)}`, { method: "PATCH", body: payload }),
  deleteEvent: (id) =>
    apiRequest(`/api/v1/events/${encodeURIComponent(id)}`, { method: "DELETE" }),
  listInbox: () => apiRequest("/api/v1/inbox"),
  createInboxItem: (payload) => apiRequest("/api/v1/inbox", { method: "POST", body: payload }),
  archiveInboxItem: (id) =>
    apiRequest(`/api/v1/inbox/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { status: "archived" },
    }),
  deleteInboxItem: (id) =>
    apiRequest(`/api/v1/inbox/${encodeURIComponent(id)}`, { method: "DELETE" }),
  convertInboxItem: (id, payload) =>
    apiRequest(`/api/v1/inbox/${id}/convert`, { method: "POST", body: payload }),
  uploadFile: (payload) => apiRequest("/api/v1/files", { method: "POST", body: payload }),
  actionCenter: () => apiRequest("/api/v1/action-center"),
  search: (query) => apiRequest(`/api/v1/search?q=${encodeURIComponent(query)}`),
  sendCoachMessage: (payload) =>
    apiRequest("/api/v1/coach/message", { method: "POST", body: payload }),
  confirmCoachWorkflow: (workflowId, payload) =>
    apiRequest(`/api/v1/coach/workflows/${workflowId}/confirm`, {
      method: "POST",
      body: { payload },
    }),
  cancelCoachWorkflow: (workflowId) =>
    apiRequest(`/api/v1/coach/workflows/${workflowId}/cancel`, { method: "POST" }),
};
