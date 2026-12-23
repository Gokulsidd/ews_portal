"use client";

import { useId, useMemo } from "react";
import { AlertCircle, Globe } from "lucide-react";
import { getCountries } from "@/config/countries";
import Combobox from "./Combobox";

/** Country field. Value is the ISO alpha-2 code; type a name ("ind") or code ("IN"). */
export default function CountrySelect({ label = "Country", value, onChange, onBlur, error }) {
  const uid = useId();
  const options = useMemo(
    () =>
      getCountries(typeof navigator !== "undefined" ? navigator.language : "en").map((c) => ({
        value: c.code,
        label: c.name,
        hint: c.code,
      })),
    []
  );

  return (
    <div>
      <label htmlFor={`${uid}-input`} className="block text-xs font-semibold text-fg">
        {label} <span className="text-[var(--rg-err)]" aria-hidden="true">*</span>
      </label>
      <div className="mt-1.5">
        <Combobox
          inputId={`${uid}-input`}
          options={options}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          invalid={!!error}
          placeholder="Search country"
          displayValue={(o) => o?.label || ""}
          className="pl-9"
          leading={<Globe className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--rg-err)]">
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}
