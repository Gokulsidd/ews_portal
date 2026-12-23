"use client";

import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import useStore from "@/store/useStore";
import i18n, { changeAppLanguage } from "@/i18n";

/**
 * Universal i18n hook combining react-i18next and Zustand state.
 *
 * @returns {object} { t, i18n, language, changeLanguage, setLanguage, configs }
 */
export function useI18n() {
  const { t } = useTranslation();
  const currentLanguage = useStore((state) => state.currentLanguage);
  const setStoreLanguage = useStore((state) => state.setLanguage);
  const configs = useStore((state) => state.configs);

  const changeLanguage = useCallback(
    async (langCode) => {
      if (!langCode) return;
      const appName = configs?.APPLICATION_NAME_FOR_LANGUAGE_FILE || "EWS";
      await changeAppLanguage(langCode, appName);
      await setStoreLanguage(langCode);
    },
    [setStoreLanguage, configs]
  );

  const get = useCallback(
    (path, fallback = null) => {
      if (!path) return fallback ?? "";
      return t(path, { defaultValue: fallback ?? path });
    },
    [t]
  );

  const getWithReplacement = useCallback(
    (path, replacements = {}, fallback = null) => {
      if (!path) return fallback ?? "";
      return t(path, { ...replacements, defaultValue: fallback ?? path });
    },
    [t]
  );

  const getSection = useCallback(
    (path) => {
      const val = t(path, { returnObjects: true });
      return typeof val === "object" && val !== null ? val : {};
    },
    [t]
  );

  return {
    t,
    get,
    getWithReplacement,
    getSection,
    i18n,
    language: currentLanguage || i18n.language || "en",
    changeLanguage,
    setLanguage: changeLanguage,
    configs,
  };
}

export default useI18n;
