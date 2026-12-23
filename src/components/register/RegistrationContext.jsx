"use client";

import { createContext, useContext, useMemo, useState } from "react";

const RegistrationContext = createContext({
  isCompleted: false,
  setIsCompleted: () => {},
  summary: null,
  setSummary: () => {},
});

export function RegistrationProvider({ children }) {
  const [isCompleted, setIsCompleted] = useState(false);
  const [summary, setSummary] = useState(null);

  const value = useMemo(
    () => ({
      isCompleted,
      setIsCompleted,
      summary,
      setSummary,
    }),
    [isCompleted, summary]
  );

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
}

export function useRegistration() {
  return useContext(RegistrationContext);
}
