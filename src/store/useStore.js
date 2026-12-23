import { create } from "zustand";
import i18n, { changeAppLanguage } from "@/i18n";
import {
  fetchAppConfig,
  getAccountTypes,
  getPlans,
  getRegistrationStatus,
  getTerms,
} from "@/services/api";
import defaultConfig from "../../public/config.json";
import { freePlan as defaultFreePlan, paidPlans as defaultPaidPlans } from "@/config/pricing";
import { DEFAULT_REGISTRATION_SETTINGS } from "@/config/registration";

const initialVerificationCfg = defaultConfig?.REGISTRATION?.VERIFICATION || {};
const STATUS_SESSION_KEY = "ews_registration_status_session";

function readStoredStatusSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STATUS_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.email && parsed.verificationId) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeStoredStatusSession(session) {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      sessionStorage.removeItem(STATUS_SESSION_KEY);
    } else {
      sessionStorage.setItem(STATUS_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * ============================================================================
 * EWS PORTAL — DEDICATED GLOBAL STORE (Zustand)
 * ============================================================================
 * Data Flow:
 *  1. Pre-initialized with public/config.json for instant zero-latency rendering
 *  2. AppInitializer mounts -> calls useStore.getState().initializeApp()
 *  3. initializeApp() fetches live public/config.json via Axios
 *  4. Configures all Axios instances with BASE_URLS from config.json
 *  5. Fetches active language JSON (public/EWS.labels.{lang}.json)
 *  6. Loads initial required data (Account Types, Pricing Plans, Terms, Verification Settings)
 *  7. Components consume state and actions directly from useStore
 * ============================================================================
 */
const useStore = create((set, get) => ({
  // 1. Theme State
  theme: "light",
  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("ews_theme", theme);
        if (theme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      } catch {
        // ignore storage errors
      }
    }
  },
  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },

  // 2. Runtime Config & Localization State (Pre-seeded from public/config.json)
  configs: defaultConfig,
  labels: null,
  currentLanguage: defaultConfig?.LANGUAGE_CODE || "en",
  isReady: false,
  isLoading: false,

  // 3. Catalogue & Business Data State (Pre-seeded from public/config.json)
  accountTypes: defaultConfig?.REGISTRATION?.ACCOUNT_TYPES || [],
  registrationPlans: defaultConfig?.REGISTRATION?.PLANS || [],
  paidPlans: defaultConfig?.PRICING?.PAID_PLANS || defaultPaidPlans,
  freePlan: defaultConfig?.PRICING?.FREE_PLAN || defaultFreePlan,
  terms: defaultConfig?.REGISTRATION?.TERMS || null,
  verificationSettings: {
    ...DEFAULT_REGISTRATION_SETTINGS,
    phoneRequired: initialVerificationCfg.phoneRequired === true,
    resendCooldownSeconds: initialVerificationCfg.resendCooldownSeconds || 60,
    otpLength: initialVerificationCfg.otpLength || 6,
    msCreateAccountUrl: initialVerificationCfg.msCreateAccountUrl || "",
  },

  // 4. Master App Bootstrap Action (Called once on initial mount)
  initializeApp: async () => {
    if (get().isLoading) return;
    set({ isLoading: true });

    try {
      // Step A: Fetch live public/config.json (also binds all Axios instances in services/api.js)
      const configs = (await fetchAppConfig()) || defaultConfig;

      // Step B: Resolve active language preference & theme
      const storageKey = configs?.STORAGE_KEY || "ews_preferred_language";
      const appName = configs?.APPLICATION_NAME_FOR_LANGUAGE_FILE || "EWS";
      const supported = configs?.SUPPORTED_LANGUAGES || [
        { code: "en", name: "English" },
        { code: "th", name: "ไทย" },
      ];
      const validCodes = supported.map((l) => l.code);
      const sanitizeLang = (code) => {
        if (!code) return "en";
        if (validCodes.includes(code)) return code;
        const match = validCodes.find((c) => c.startsWith(code) || code.startsWith(c));
        return match || validCodes[0] || "en";
      };

      const configDefault = sanitizeLang(configs?.LANGUAGE_CODE || "en");
      const configDefaultKey = `${storageKey}_config_default`;
      const userManualKey = `${storageKey}_user_selected`;
      let langToUse = configDefault;

      if (typeof window !== "undefined") {
        try {
          const lastConfigDefault = localStorage.getItem(configDefaultKey);
          const userSelected = localStorage.getItem(userManualKey);
          const savedLang = sanitizeLang(localStorage.getItem(storageKey));

          if (lastConfigDefault !== configDefault) {
            langToUse = configDefault;
            localStorage.setItem(storageKey, configDefault);
            localStorage.setItem(configDefaultKey, configDefault);
            localStorage.removeItem(userManualKey);
          } else if (userSelected && savedLang) {
            langToUse = savedLang;
          } else {
            langToUse = configDefault;
            localStorage.setItem(storageKey, configDefault);
            localStorage.setItem(configDefaultKey, configDefault);
          }

          const savedTheme = localStorage.getItem("ews_theme") || "light";
          get().setTheme(savedTheme);
        } catch {
          langToUse = configDefault;
        }
      }

      // Step C: Fetch language dictionary JSON & update i18n
      const labelsData = await changeAppLanguage(langToUse, appName);

      // Step D: Fetch / populate initial required data (Account Types, Plans, Terms, Settings)
      const [acctRes, plansRes, termsRes] = await Promise.all([
        getAccountTypes(),
        getPlans("individual"),
        getTerms("individual"),
      ]);

      const verificationCfg = configs?.REGISTRATION?.VERIFICATION || {};
      const verificationSettings = {
        ...DEFAULT_REGISTRATION_SETTINGS,
        phoneRequired: verificationCfg.phoneRequired === true,
        resendCooldownSeconds: verificationCfg.resendCooldownSeconds || 60,
        otpLength: verificationCfg.otpLength || 6,
        msCreateAccountUrl: verificationCfg.msCreateAccountUrl || "",
      };

      const configPaidPlans = configs?.PRICING?.PAID_PLANS || defaultPaidPlans;
      const configFreePlan = configs?.PRICING?.FREE_PLAN || defaultFreePlan;

      set({
        configs,
        labels: labelsData,
        currentLanguage: langToUse,
        accountTypes: acctRes.ok ? acctRes.data?.data || [] : configs?.REGISTRATION?.ACCOUNT_TYPES || [],
        registrationPlans: plansRes.ok ? plansRes.data?.data || [] : configs?.REGISTRATION?.PLANS || [],
        paidPlans: configPaidPlans,
        freePlan: configFreePlan,
        terms: termsRes.ok ? termsRes.data?.data : configs?.REGISTRATION?.TERMS || null,
        verificationSettings,
        isReady: true,
        isLoading: false,
      });
    } catch (error) {
      console.warn("[useStore] Initialization error:", error);
      set({ isReady: true, isLoading: false });
    }
  },

  setConfigs: (configs) =>
    set({
      configs,
      currentLanguage: configs?.LANGUAGE_CODE || "en",
    }),

  setLabels: (labels) => {
    set({ labels, isReady: true });
    const currentLang = get().currentLanguage;
    if (labels && i18n) {
      i18n.addResourceBundle(currentLang, "translation", labels, true, true);
    }
  },

  // 5. Switch Active Language at Runtime
  setLanguage: async (langCode) => {
    if (!langCode) return;
    const { configs } = get();
    const appName = configs?.APPLICATION_NAME_FOR_LANGUAGE_FILE || "EWS";

    try {
      const labelsData = await changeAppLanguage(langCode, appName);
      set({
        labels: labelsData || get().labels,
        currentLanguage: langCode,
        isReady: true,
      });
    } catch (error) {
      console.warn("[useStore] Failed to load language dictionary:", error);
      set({
        currentLanguage: langCode,
        isReady: true,
      });
    }
  },

  // 6. Pricing & Billing Toggle State
  billingPeriod: "annual", // 'annual' | 'monthly'
  setBillingPeriod: (period) => set({ billingPeriod: period }),

  // 7. Interactive Sandbox State for Landing Hero
  selectedSources: ["s1", "s2", "s3", "s4"],
  toggleSource: (id) =>
    set((state) => ({
      selectedSources: state.selectedSources.includes(id)
        ? state.selectedSources.filter((s) => s !== id)
        : [...state.selectedSources, id],
    })),

  activeStudioTool: "briefing",
  setActiveStudioTool: (tool) => set({ activeStudioTool: tool }),

  // 8. Dedicated Registration Status Session & Lookup Slice
  statusSession: null, // { email, verificationId, statusData, details, accountType, plan, verifiedAt }
  statusLoading: false,
  statusError: null,
  preverifiedEmail: null, // { email, verificationId } carried over if REGISTRATION_NOT_FOUND -> user clicks "Create Account"

  hydrateStatusSession: () => {
    const saved = readStoredStatusSession();
    if (saved) {
      set({ statusSession: saved, registrationStatus: saved.statusData || null });
    }
    return saved;
  },

  setStatusSession: (session) => {
    writeStoredStatusSession(session);
    set({
      statusSession: session,
      registrationStatus: session?.statusData || null,
      statusError: null,
    });
  },

  clearStatusSession: () => {
    writeStoredStatusSession(null);
    set({
      statusSession: null,
      registrationStatus: null,
      statusError: null,
      statusLoading: false,
    });
  },

  setPreverifiedEmail: (payload) => set({ preverifiedEmail: payload }),

  fetchAndSaveRegistrationStatus: async ({ email, verificationId, details = null, accountType = null, plan = null }) => {
    set({ statusLoading: true, statusError: null });
    const res = await getRegistrationStatus(email, verificationId);

    if (res.ok && res.data?.data) {
      const existing = get().statusSession || readStoredStatusSession() || {};
      const nextSession = {
        email: email || existing.email,
        verificationId: verificationId || existing.verificationId,
        statusData: res.data.data,
        details: details || existing.details || { email },
        accountType: accountType || existing.accountType || null,
        plan: plan || existing.plan || null,
        verifiedAt: new Date().toISOString(),
      };
      writeStoredStatusSession(nextSession);
      set({
        statusSession: nextSession,
        registrationStatus: res.data.data,
        statusLoading: false,
        statusError: null,
      });
      return { ok: true, found: true, session: nextSession, res };
    }

    const isNotFound = res.data?.code === "REGISTRATION_NOT_FOUND" || res.error?.code === "REGISTRATION_NOT_FOUND";
    set({
      statusLoading: false,
      statusError: res.error || {
        kind: isNotFound ? "unavailable" : "unknown",
        code: res.data?.code || "REGISTRATION_NOT_FOUND",
        message: res.data?.message || res.error?.message || "No registration was found for this email.",
      },
    });
    return { ok: false, found: false, isNotFound, res };
  },

  registrationStatus: null,
  checkRegistrationStatus: async (email, verificationId) => {
    const res = await getRegistrationStatus(email, verificationId);
    if (res.ok && res.data?.data) {
      const existing = get().statusSession || readStoredStatusSession();
      if (existing && existing.email === email) {
        const updated = { ...existing, statusData: res.data.data };
        writeStoredStatusSession(updated);
        set({ statusSession: updated, registrationStatus: res.data.data });
      } else {
        set({ registrationStatus: res.data.data });
      }
    } else {
      set({ registrationStatus: null });
    }
    return res;
  },
}));

export default useStore;
