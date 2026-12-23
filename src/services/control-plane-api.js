/**
 * Clean, OpenAPI-aligned REST client for ews-control-plane (/api/v1).
 * Zero legacy XT.OneDriveServices or EWS.RegistrationAPI coupling.
 */

const SESSION_STORAGE_KEY = "ews_cp_customer_session";

let cachedBaseUrl = null;

export async function getControlPlaneBaseUrl() {
  if (cachedBaseUrl) return cachedBaseUrl;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH_URL || "";
  try {
    const res = await fetch(`${basePath}/config.json`, { cache: "no-store" });
    if (res.ok) {
      const cfg = await res.json();
      const configured = cfg?.API_CONFIG?.BASE_URLS?.CONTROL_PLANE_API;
      if (configured) {
        cachedBaseUrl = configured.replace(/\/+$/, "");
        return cachedBaseUrl;
      }
    }
  } catch {
    // Fallback to default local Control Plane URL
  }
  cachedBaseUrl =
    process.env.NEXT_PUBLIC_CONTROL_PLANE_API_URL || "http://localhost:8000/api/v1";
  return cachedBaseUrl;
}

export function loadCustomerSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCustomerSession(session) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearCustomerSession() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

export function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function request(path, { method = "GET", body, token, idempotencyKey } = {}) {
  const baseUrl = await getControlPlaneBaseUrl();
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const isJson = (res.headers.get("content-type") || "").includes("json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    // Parse RFC 9457 ProblemDetails envelope cleanly
    const err = new Error(data?.detail || data?.title || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code || `HTTP_${res.status}`;
    err.traceId = data?.traceId || null;
    err.errors = data?.errors || [];
    throw err;
  }
  return data;
}

export const controlPlaneApi = {
  // Public Catalog & Authoritative Pricing
  listPlans: (currency) =>
    request(`/catalog/plans${currency ? `?currency=${encodeURIComponent(currency)}` : ""}`),
  listRegionCells: () => request("/catalog/region-cells"),
  estimatePrice: (payload) => request("/catalog/estimate", { method: "POST", body: payload }),

  // Identity, Home-Realm Discovery & OTP
  discoverHomeRealm: (email) =>
    request(`/auth/home-realm?email=${encodeURIComponent(email)}`),
  sendOtp: (payload) => request("/auth/otp/send", { method: "POST", body: payload }),
  verifyOtp: (payload) => request("/auth/otp/verify", { method: "POST", body: payload }),

  // PLG Self-Serve & Enterprise Quote-to-Cash Intake
  plgSignup: (payload, { token, idempotencyKey }) =>
    request("/plg/signup", {
      method: "POST",
      body: payload,
      token,
      idempotencyKey: idempotencyKey || createIdempotencyKey(),
    }),
  submitEnterpriseIntake: (payload, { token, idempotencyKey }) =>
    request("/enterprise/intake", {
      method: "POST",
      body: payload,
      token,
      idempotencyKey: idempotencyKey || createIdempotencyKey(),
    }),

  // Customer Console — Workspaces, Quotes, Entitlements, Members, Domains & SSO
  listOrgQuotes: (orgId, { token }) => request(`/console/orgs/${orgId}/quotes`, { token }),
  acceptOrgQuote: (orgId, quoteId, payload, { token }) =>
    request(`/console/orgs/${orgId}/quotes/${quoteId}/accept`, {
      method: "POST",
      body: payload,
      token,
    }),
  listOrgInvoices: (orgId, { token }) => request(`/console/orgs/${orgId}/invoices`, { token }),
  submitInvoiceWire: (invoiceId, payload, { token }) =>
    request(`/console/invoices/${invoiceId}/submit-wire`, {
      method: "POST",
      body: payload,
      token,
    }),
  listOrgWorkspaces: (orgId, { token }) =>
    request(`/console/orgs/${orgId}/workspaces`, { token }),
  getWorkspace: (workspaceId, { token }) =>
    request(`/console/workspaces/${workspaceId}`, { token }),
  getWorkspaceEntitlements: (workspaceId, { token }) =>
    request(`/console/workspaces/${workspaceId}/entitlements`, { token }),
  listWorkspaceMembers: (workspaceId, { token }) =>
    request(`/console/workspaces/${workspaceId}/members`, { token }),
  addWorkspaceMember: (workspaceId, payload, { token }) =>
    request(`/console/workspaces/${workspaceId}/members`, {
      method: "POST",
      body: payload,
      token,
    }),
  claimOrgDomain: (orgId, payload, { token }) =>
    request(`/console/orgs/${orgId}/domains`, { method: "POST", body: payload, token }),
  verifyOrgDomain: (orgId, domainId, payload, { token }) =>
    request(`/console/orgs/${orgId}/domains/${domainId}/verify`, {
      method: "POST",
      body: payload,
      token,
    }),
  listOrgSsoProviders: (orgId, { token }) =>
    request(`/console/orgs/${orgId}/sso-providers`, { token }),
  createOrgSsoProvider: (orgId, payload, { token }) =>
    request(`/console/orgs/${orgId}/sso-providers`, { method: "POST", body: payload, token }),
  listScimTokens: (workspaceId, { token }) =>
    request(`/console/workspaces/${workspaceId}/scim-tokens`, { token }),
  createScimToken: (workspaceId, { token }) =>
    request(`/console/workspaces/${workspaceId}/scim-tokens`, { method: "POST", token }),

  // AI Portal Hybrid-RAG Chatbot
  portalChat: (payload) => request("/ai/portal/chat", { method: "POST", body: payload }),
  portalEscalate: (payload) => request("/ai/portal/escalate", { method: "POST", body: payload }),
  portalFeedback: (payload) => request("/ai/portal/feedback", { method: "POST", body: payload }),
};

export function formatMinorCurrency(minor, currencyCode = "USD") {
  const major = Number(minor || 0) / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${currencyCode} ${major.toFixed(2)}`;
  }
}
