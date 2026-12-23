import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslations from "../../public/EWS.labels.en.json";
import thTranslations from "../../public/EWS.labels.th.json";
import { fetchLanguageLabels } from "@/services/api";

export const defaultNS = "translation";

// Preloaded default resources for instant SSR and zero-latency first paint
export const resources = {
  en: {
    [defaultNS]: enTranslations,
  },
  th: {
    [defaultNS]: thTranslations,
  },
};

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: "en",
    fallbackLng: "en",
    defaultNS,
    keySeparator: ".",
    interpolation: {
      escapeValue: false, // React already safeguards against XSS
    },
    react: {
      useSuspense: false, // Prevents SSR/CSR hydration suspension in Next.js
    },
  });
}

/**
 * Dynamically fetches and registers a language resource file at runtime via Axios.
 * Allows adding or editing languages (e.g. public/EWS.labels.en.json) at runtime without rebuilding.
 */
export async function loadLanguageResource(langCode, appName = "EWS") {
  if (!langCode) return null;

  const bundle = await fetchLanguageLabels(appName, langCode);
  if (bundle) {
    i18n.addResourceBundle(langCode, defaultNS, bundle, true, true);
    return bundle;
  }

  if (i18n.hasResourceBundle(langCode, defaultNS)) {
    return i18n.getResourceBundle(langCode, defaultNS);
  }

  return null;
}

/**
 * Switch active language across i18n and DOM attributes.
 */
export async function changeAppLanguage(langCode, appName = "EWS") {
  if (!langCode) return null;

  const bundle = await loadLanguageResource(langCode, appName);
  await i18n.changeLanguage(langCode);

  if (typeof document !== "undefined") {
    document.documentElement.lang = langCode;
  }

  return bundle;
}

export default i18n;
