"use client";

import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import useStore from "@/store/useStore";
import i18n from "@/i18n";

/**
 * AppInitializer bootstraps the application on initial mount:
 *  1. Reads app base path from .env
 *  2. Fetches public/config.json & initializes all Axios instances
 *  3. Fetches active language JSON dictionary (public/EWS.labels.{lang}.json)
 *  4. Fetches initial required data (Account Types, Plans, Terms, Settings) into useStore
 */
export default function AppInitializer({ children }) {
  const initializeApp = useStore((state) => state.initializeApp);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
