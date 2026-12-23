import axios from "axios";
import { getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js/min";
import { getBasePath } from "@/lib/basePath";
import defaultConfig from "../../public/config.json";

/**
 * ============================================================================
 * EWS PORTAL — CENTRALIZED API SERVICE LAYER
 * ============================================================================
 * Flow:
 *  1. Pre-initializes with public/config.json for instant zero-latency access
 *  2. On mount, staticApiClient fetches live /config.json from public folder
 *     using NEXT_PUBLIC_BASE_PATH_URL from .env so runtime edits on IIS take effect
 *  3. configureApiClients(config) binds Axios instances for every Base URL
 *     defined in config.json (API_CONFIG.BASE_URLS)
 *  4. All API methods use these Axios instances and endpoint paths strictly from
 *     config.json (API_CONFIG.ENDPOINTS)
 * ============================================================================
 */

let runtimeConfig = defaultConfig;
let configLoadedFromNetwork = false;
let configPromise = null;

// 1. Dedicated Axios instance for Next.js static public assets (config.json, language JSONs)
export const staticApiClient = axios.create({
  baseURL: getBasePath(),
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

// 2. Dedicated Axios instances for Backend Services (dynamically bound from config.json)
export const registrationApiClient = axios.create({
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export const authApiClient = axios.create({
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export const portalBffClient = axios.create({
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

// Registry of all named Axios instances (scalable for future microservices in config.json)
export const apiClients = {
  STATIC: staticApiClient,
  REGISTRATION_API: registrationApiClient,
  AUTH_API: authApiClient,
  PORTAL_BFF: portalBffClient,
};

/**
 * Retrieve any Axios client by its BASE_URLS key in config.json.
 */
export function getApiClient(serviceKey = "REGISTRATION_API") {
  return apiClients[serviceKey] || registrationApiClient;
}

/**
 * Dynamically configures all Axios instances from public/config.json's API_CONFIG block.
 */
export function configureApiClients(config) {
  if (!config) return;
  runtimeConfig = config;

  const apiConfig = config.API_CONFIG || {};
  const timeout = apiConfig.TIMEOUT_MS || 15000;
  const baseUrls = apiConfig.BASE_URLS || {};

  if (baseUrls.REGISTRATION_API) {
    registrationApiClient.defaults.baseURL = baseUrls.REGISTRATION_API.replace(/\/+$/, "");
    registrationApiClient.defaults.timeout = timeout;
  }

  if (baseUrls.AUTH_API) {
    authApiClient.defaults.baseURL = baseUrls.AUTH_API.replace(/\/+$/, "");
    authApiClient.defaults.timeout = timeout;
  }

  if (baseUrls.PORTAL_BFF) {
    portalBffClient.defaults.baseURL = baseUrls.PORTAL_BFF.replace(/\/+$/, "");
    portalBffClient.defaults.timeout = timeout;
  }

  // Automatically create Axios instances for any additional BASE_URLS added by future developers
  Object.entries(baseUrls).forEach(([key, url]) => {
    if (!apiClients[key] && typeof url === "string") {
      apiClients[key] = axios.create({
        baseURL: url.replace(/\/+$/, ""),
        timeout,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
    }
  });
}

// Pre-bind Axios clients immediately with defaultConfig so no call ever runs unconfigured
configureApiClients(defaultConfig);

/**
 * Resolves an endpoint path strictly from config.json's API_CONFIG.ENDPOINTS.
 */
export function getEndpoint(key, replacements = {}) {
  const activeCfg = runtimeConfig || defaultConfig;
  let path = activeCfg?.API_CONFIG?.ENDPOINTS?.[key] || "";
  Object.entries(replacements).forEach(([k, v]) => {
    path = path.replace(`{${k}}`, encodeURIComponent(v ?? ""));
  });
  return path;
}

/* ============================================================================
 * STEP 1 & 2 BOOTSTRAP FETCHERS: config.json & Language JSONs
 * ============================================================================ */

function normalizeJsonResponse(data) {
  if (!data) return null;
  if (typeof data === "object") return data;
  if (typeof data === "string") {
    const cleaned = data.replace(/^\uFEFF/, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      try {
        return JSON.parse(cleaned.replace(/,\s*([}\]])/g, "$1"));
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Fetches live public/config.json at runtime using the app base path from .env,
 * updates all Axios instances, and falls back to defaultConfig if offline.
 */
export async function fetchAppConfig(forceRefresh = false) {
  if (configLoadedFromNetwork && !forceRefresh && runtimeConfig) {
    return runtimeConfig;
  }
  if (configPromise) {
    return configPromise;
  }

  configPromise = (async () => {
    try {
      const response = await staticApiClient.get("/config.json");
      const parsed = normalizeJsonResponse(response?.data);
      if (parsed && typeof parsed === "object" && (parsed.API_CONFIG || parsed.REGISTRATION || parsed.PRICING)) {
        configLoadedFromNetwork = true;
        configureApiClients(parsed);
        return parsed;
      }
    } catch {
      // Fallback: if running without basePath in local dev, try root /config.json
      try {
        const rootRes = await axios.get("/config.json", { timeout: 5000 });
        const parsedRoot = normalizeJsonResponse(rootRes?.data);
        if (parsedRoot && typeof parsedRoot === "object" && (parsedRoot.API_CONFIG || parsedRoot.REGISTRATION || parsedRoot.PRICING)) {
          configLoadedFromNetwork = true;
          configureApiClients(parsedRoot);
          return parsedRoot;
        }
      } catch {
        // Use preloaded defaultConfig from public/config.json
      }
    } finally {
      configPromise = null;
    }

    configureApiClients(runtimeConfig || defaultConfig);
    return runtimeConfig || defaultConfig;
  })();

  return configPromise;
}

/**
 * Fetches localized dictionary JSON from public/${appName}.labels.${langCode}.json
 */
export async function fetchLanguageLabels(appName = "EWS", langCode = "en") {
  try {
    const response = await staticApiClient.get(`/${appName}.labels.${langCode}.json`);
    return normalizeJsonResponse(response?.data);
  } catch {
    try {
      const rootRes = await axios.get(`/${appName}.labels.${langCode}.json`, { timeout: 5000 });
      return normalizeJsonResponse(rootRes?.data);
    } catch {
      return null;
    }
  }
}

/* ============================================================================
 * ERROR CLASSIFIER & RESPONSE NORMALIZER
 * ============================================================================ */

function classifyError(status, data, fallback) {
  const code = data?.code || "";
  const message = data?.message;

  // 1. Handle ASP.NET Core RFC 9110 ProblemDetails validation errors:
  // { type, title, status: 400, errors: { Code: ["The field Code must match..."] } }
  if (data?.errors && typeof data.errors === "object") {
    const firstFieldErrors = Object.values(data.errors).find((arr) => Array.isArray(arr) && arr.length > 0);
    const validationMsg = firstFieldErrors?.[0] || data?.title || message || fallback;
    return {
      kind: "invalid",
      code: code || "VALIDATION_ERROR",
      message: validationMsg || "One or more validation errors occurred.",
    };
  }

  // 2. Handle explicit backend business error codes (whether HTTP 200 with success:false or HTTP 4xx/5xx)
  if (code === "SMS_DISABLED") {
    return {
      kind: "disabled",
      code,
      message: message || "Phone verification is disabled.",
    };
  }
  if (code === "INVALID_OTP" || code === "INVALID_CODE") {
    return {
      kind: "invalid",
      code,
      message: message || "Incorrect verification code.",
    };
  }
  if (code === "REGISTRATION_NOT_FOUND") {
    return {
      kind: "unavailable",
      code,
      message: message || "No registration was found for this email.",
    };
  }
  if (status === 410 || (/EXPIRED/i.test(code) && !/INVALID/i.test(code))) {
    return {
      kind: "expired",
      code,
      message: message || "This code has expired. Request a new one.",
    };
  }
  if (status === 429 || /ATTEMPT/i.test(code) || /RATE/i.test(code)) {
    const attempts = /ATTEMPT/i.test(code);
    return {
      kind: attempts ? "attempts" : "rate",
      code,
      message:
        message ||
        (attempts
          ? "Too many incorrect attempts. Request a new code."
          : "Too many requests. Please wait a moment and try again."),
    };
  }

  // 3. Handle transport & HTTP status errors
  if (!status || status === 0) {
    return { kind: "network", code, message: "Network error. Check your connection and try again." };
  }
  if (status === 502 || status === 503) {
    return { kind: "delivery", code, message: message || "We couldn't deliver the code. Please try again." };
  }
  if (status === 409 || /ALREADY_EXISTS|DUPLICATE/i.test(code)) {
    return { kind: "conflict", code, message: message || "This request conflicts with an existing record." };
  }
  if (status === 404) {
    return { kind: "unavailable", code, message: message || fallback || "The requested item was not found." };
  }
  if (status === 400 || status === 422) {
    return { kind: "invalid", code, message: message || data?.title || fallback || "The information provided is not valid." };
  }
  if (data?.success === false && message) {
    return { kind: "invalid", code, message };
  }
  return { kind: "unknown", code, message: message || data?.title || fallback || "Something went wrong. Please try again." };
}

/* ============================================================================
 * OPTIONAL BUILT-IN MOCK HANDLER (Active when API_CONFIG.USE_MOCK_API === true)
 * ============================================================================ */

const mockChallenges = new Map();

async function handleMockRequest(endpointKey, payload) {
  await new Promise((r) => setTimeout(r, 200));

  if (endpointKey === "EMAIL_SEND" || endpointKey === "EMAIL_RESEND") {
    const target = payload?.email || "user@example.com";
    if (String(target).toLowerCase() === "fail@example.com") {
      return {
        ok: false,
        status: 502,
        data: null,
        error: classifyError(502, { code: "DELIVERY_FAILED", message: "Unable to send verification code." }),
      };
    }
    const verificationId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `0e3f6a3e-e3a4-42e1-9447-${Math.random().toString(16).slice(2, 14).padEnd(12, "0")}`;
    mockChallenges.set(verificationId, { verified: false, target });
    return {
      ok: true,
      status: 200,
      data: {
        success: true,
        message: "Verification code sent to your email.",
        data: {
          verificationId,
        },
        code: "OTP_SENT",
      },
      error: null,
    };
  }

  if (endpointKey === "PHONE_SEND" || endpointKey === "PHONE_RESEND") {
    const resData = {
      success: false,
      message: "Phone verification is disabled.",
      data: null,
      code: "SMS_DISABLED",
    };
    return {
      ok: false,
      status: 200,
      data: resData,
      error: classifyError(200, resData),
    };
  }

  if (endpointKey === "EMAIL_VERIFY" || endpointKey === "PHONE_VERIFY") {
    const { verificationId, code } = payload || {};
    if (!/^\d{6}$/.test(String(code || ""))) {
      const valErr = {
        type: "https://tools.ietf.org/html/rfc9110#section-15.5.1",
        title: "One or more validation errors occurred.",
        status: 400,
        errors: {
          Code: ["The field Code must match the regular expression '^\\d{6}$'."],
        },
      };
      return { ok: false, status: 400, data: valErr, error: classifyError(400, valErr) };
    }
    if (code === "000000") {
      const invalidData = {
        success: false,
        message: "Incorrect verification code.",
        data: null,
        code: "INVALID_OTP",
      };
      return { ok: false, status: 200, data: invalidData, error: classifyError(200, invalidData) };
    }
    const existing = mockChallenges.get(verificationId);
    if (existing?.verified) {
      return {
        ok: true,
        status: 200,
        data: {
          success: true,
          message: "Already verified.",
          data: null,
          code: "ALREADY_VERIFIED",
        },
        error: null,
      };
    }
    mockChallenges.set(verificationId, { verified: true });
    return {
      ok: true,
      status: 200,
      data: {
        success: true,
        message: "Verification successful.",
        data: null,
        code: "OTP_VERIFIED",
      },
      error: null,
    };
  }

  if (endpointKey === "REGISTER_ACCOUNT") {
    if (String(payload?.email).toLowerCase() === "taken@example.com") {
      return {
        ok: false,
        status: 409,
        data: null,
        error: classifyError(409, { code: "DUPLICATE_EMAIL", message: "An account with this email already exists." }),
      };
    }
    return {
      ok: true,
      status: 200,
      data: {
        success: true,
        message: "Registration submitted successfully.",
        data: {
          registrationId: `reg_${Math.random().toString(36).slice(2, 10)}`,
          status: "Pending",
          submittedAt: new Date().toISOString(),
        },
        code: "REGISTRATION_SUBMITTED",
      },
      error: null,
    };
  }

  if (endpointKey === "REGISTRATION_STATUS") {
    return {
      ok: true,
      status: 200,
      data: {
        success: true,
        message: "Registration status retrieved.",
        data: {
          registrationId: "af76ed8f-572e-4dfe-8edd-07a615b77102",
          licenseType: "silver",
          status: "Pending",
          managerComment: null,
          createdUtc: new Date().toISOString().replace("Z", ""),
        },
        code: "STATUS_FOUND",
      },
      error: null,
    };
  }

  return { ok: false, status: 404, data: null, error: classifyError(404, null, "Mock endpoint not implemented.") };
}

/**
 * Executes an Axios request against the specified service client using endpoint keys from config.json.
 */
async function executeApiCall(endpointKey, { clientKey = "REGISTRATION_API", method = "GET", params, data, headers, replacements, fallbackMessage } = {}) {
  const cfg = (await fetchAppConfig()) || defaultConfig;

  if (cfg?.API_CONFIG?.USE_MOCK_API === true) {
    return handleMockRequest(endpointKey, data || params);
  }

  const client = getApiClient(clientKey);
  const url = getEndpoint(endpointKey, replacements);

  if (!url) {
    return {
      ok: false,
      status: 500,
      data: null,
      error: classifyError(500, null, `Endpoint "${endpointKey}" is not defined in public/config.json.`),
    };
  }

  try {
    const response = await client.request({
      url,
      method,
      params,
      data,
      headers,
    });

    const resData = response.data;
    if (resData && resData.success !== false && !resData.errors) {
      return { ok: true, status: response.status, data: resData, error: null };
    }
    return {
      ok: false,
      status: response.status,
      data: resData,
      error: classifyError(response.status, resData, fallbackMessage),
    };
  } catch (err) {
    const status = err?.response?.status || 0;
    const resData = err?.response?.data || null;
    return {
      ok: false,
      status,
      data: resData,
      error: classifyError(status, resData, fallbackMessage),
    };
  }
}

/* ============================================================================
 * CATALOGUE & INITIAL DATA RESOLVERS (Config.json Primary + Optional API)
 * ============================================================================ */

const toApiPlan = (p, accountType) => {
  const { accountTypes, ...rest } = p;
  return { ...rest, accountType: accountType || accountTypes?.[0] };
};

async function resolveFromConfig(selector, notFoundMsg) {
  const cfg = (await fetchAppConfig()) || defaultConfig;
  const reg = cfg?.REGISTRATION || defaultConfig?.REGISTRATION;
  const data = reg ? selector(reg, cfg) : null;
  if (data === null || data === undefined) {
    return {
      ok: false,
      status: reg ? 404 : 500,
      data: null,
      error: { kind: "unavailable", code: "", message: notFoundMsg },
    };
  }
  return { ok: true, status: 200, data: { success: true, data }, error: null };
}

/**
 * 1. Get Account Types (from config.json by default, or API if FETCH_CATALOG_FROM_API is true)
 */
export async function getAccountTypes() {
  const cfg = (await fetchAppConfig()) || defaultConfig;
  if (cfg?.API_CONFIG?.FETCH_CATALOG_FROM_API === true) {
    const res = await executeApiCall("GET_ACCOUNT_TYPES", {
      fallbackMessage: "Account types are unavailable right now.",
    });
    if (res.ok) return res;
  }
  return resolveFromConfig((r) => r.ACCOUNT_TYPES, "Account types are unavailable right now.");
}

/**
 * 2. Get Plans for an Account Type (from config.json by default, or API if FETCH_CATALOG_FROM_API is true)
 */
export async function getPlans(accountTypeId = "individual") {
  const cfg = (await fetchAppConfig()) || defaultConfig;
  if (cfg?.API_CONFIG?.FETCH_CATALOG_FROM_API === true) {
    const res = await executeApiCall("GET_PLANS", {
      params: { accountType: accountTypeId },
      fallbackMessage: "Plans are unavailable for this account type.",
    });
    if (res.ok) return res;
  }
  return resolveFromConfig(
    (r) =>
      (r.PLANS || [])
        .filter((p) => !accountTypeId || p.accountTypes?.includes(accountTypeId))
        .map((p) => toApiPlan(p, accountTypeId)),
    "Plans are unavailable for this account type."
  );
}

/**
 * 3. Get Single Plan by ID
 */
export async function getPlan(planId, accountTypeId) {
  const cfg = (await fetchAppConfig()) || defaultConfig;
  if (cfg?.API_CONFIG?.FETCH_CATALOG_FROM_API === true) {
    const res = await executeApiCall("GET_PLAN_BY_ID", {
      replacements: { planId },
      fallbackMessage: "This plan is no longer available.",
    });
    if (res.ok) return res;
  }
  return resolveFromConfig((r) => {
    const p = (r.PLANS || []).find((x) => x.id === planId);
    if (!p) return null;
    return toApiPlan(p, accountTypeId && p.accountTypes?.includes(accountTypeId) ? accountTypeId : undefined);
  }, "This plan is no longer available.");
}

/**
 * 4. Get Terms of Service
 */
export async function getTerms(accountTypeId = "individual") {
  const cfg = (await fetchAppConfig()) || defaultConfig;
  if (cfg?.API_CONFIG?.FETCH_CATALOG_FROM_API === true) {
    const res = await executeApiCall("GET_TERMS", {
      params: { type: "registration", accountType: accountTypeId },
      fallbackMessage: "The terms and conditions could not be loaded.",
    });
    if (res.ok) return res;
  }
  return resolveFromConfig((r) => r.TERMS || null, "The terms and conditions could not be loaded.");
}

/* ============================================================================
 * LIVE VERIFICATION & REGISTRATION API CALLS
 * ============================================================================ */

/**
 * 5. Check Microsoft Account Status (uses PORTAL_BFF client & CHECK_MS_ACCOUNT endpoint from config.json)
 */
export async function checkMicrosoftAccount(email) {
  await fetchAppConfig();
  const endpoint = getEndpoint("CHECK_MS_ACCOUNT");
  if (!endpoint) {
    return {
      isMicrosoft: null,
      type: "Unverified",
      message: "Microsoft verification endpoint not configured.",
    };
  }
  try {
    const response = await portalBffClient.get(endpoint, {
      params: { email },
    });
    return response.data;
  } catch {
    return {
      isMicrosoft: null,
      type: "Unverified",
      message: "Microsoft verification will complete during sign-in.",
    };
  }
}

/**
 * 6. Send Verification OTP (Email or Phone)
 *    - Email payload: { email: "user@example.com" }
 *    - Phone payload: { phone: "+918778189879" }
 */
export async function sendVerification(kind, value) {
  const endpointKey = kind === "email" ? "EMAIL_SEND" : "PHONE_SEND";

  return executeApiCall(endpointKey, {
    method: "POST",
    data: kind === "email" ? { email: value } : { phone: value },
    fallbackMessage: kind === "email" ? "Enter a valid email address." : "Enter a valid phone number.",
  });
}

/**
 * 7. Verify OTP Code (Email or Phone)
 *    - Payload: { verificationId: "uuid", code: "804049" }
 */
export async function verifyCode(kind, verificationId, code) {
  const endpointKey = kind === "email" ? "EMAIL_VERIFY" : "PHONE_VERIFY";

  return executeApiCall(endpointKey, {
    method: "POST",
    data: {
      verificationId,
      code: String(code || "").trim(),
    },
    fallbackMessage: "Incorrect verification code.",
  });
}

/**
 * 8. Resend Verification OTP (Email or Phone)
 *    - Re-triggers send endpoint to issue a fresh OTP & verificationId
 */
export async function resendVerification(kind, verificationId, value) {
  const endpointKey = kind === "email" ? "EMAIL_RESEND" : "PHONE_RESEND";

  const res = await executeApiCall(endpointKey, {
    method: "POST",
    data: kind === "email" ? { email: value } : { phone: value },
    fallbackMessage: "Unable to resend verification code.",
  });

  if (!res.ok && (res.status === 404 || res.status === 405)) {
    return sendVerification(kind, value);
  }
  return res;
}

/**
 * 9. Final Registration Submission (/api/registration/submit)
 *    - Payload: { company, name, countryCode, email, phone, emailVerificationId, phoneVerificationId, licenseType }
 */
export async function registerAccount(payload, idempotencyKey) {
  return executeApiCall("REGISTER_ACCOUNT", {
    method: "POST",
    data: payload,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    fallbackMessage: "Registration details are not valid.",
  });
}

/**
 * 10. Check Registration Status (/api/registration/status)
 *     - Payload: { email, verificationId }
 */
export async function getRegistrationStatus(email, verificationId) {
  return executeApiCall("REGISTRATION_STATUS", {
    method: "POST",
    data: {
      email,
      verificationId,
    },
    fallbackMessage: "Unable to retrieve registration status.",
  });
}

/* ============================================================================
 * SHARED FORMATTING & VALIDATION HELPERS
 * ============================================================================ */

export function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `reg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function normalizePhone(input, countryCode) {
  const raw = (input || "").trim();
  if (!raw) return null;
  const iso = countryCode ? String(countryCode).toUpperCase() : undefined;
  const phone = parsePhoneNumberFromString(raw, iso);
  if (!phone || !phone.isValid()) return null;

  if (iso) {
    try {
      const expectedDial = getCountryCallingCode(iso);
      if (phone.countryCallingCode !== expectedDial) return null;
      if (phone.country && phone.country !== iso) return null;
    } catch {
      // Ignore if country has no calling code
    }
  }
  return phone.number;
}

export function formatPrice(price) {
  if (!price || typeof price.amount !== "number") return null;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: price.currency || "USD",
      maximumFractionDigits: 2,
    }).format(price.amount);
  } catch {
    return `${price.amount} ${price.currency || ""}`.trim();
  }
}
