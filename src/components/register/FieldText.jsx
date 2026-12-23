"use client";

import { AlertCircle } from "lucide-react";
import { fieldClass } from "./fieldStyles";

/** Labelled text input with leading icon and inline error. */
export default function FieldText({ id, label, icon: Icon, value, onChange, onBlur, error, readOnly, required = true, ...rest }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-fg">
        {label}{" "}
        {required && (
          <span className="text-[var(--rg-err)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative mt-1.5">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
        <input
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          readOnly={readOnly}
          required={required}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={fieldClass({ error }, `pl-9 pr-3 ${readOnly ? "cursor-not-allowed bg-surface-subtle! text-fg-muted" : ""}`)}
          {...rest}
        />
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--rg-err)]">
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}
