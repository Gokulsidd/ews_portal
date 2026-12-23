"use client";

import { Building2, UserRound } from "lucide-react";
import { PERSONAL_ACCOUNT_TYPE } from "@/config/registration";
import CountrySelect from "./CountrySelect";
import FieldText from "./FieldText";

/** Validation for Step 1 (Workspace & Profile). */
export function validateDetails(details, accountTypeId) {
  const isPersonal = accountTypeId === PERSONAL_ACCOUNT_TYPE;
  const errors = {};
  if (details.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!isPersonal && details.companyName.trim().length < 2) {
    errors.companyName = "Enter your organization or company name.";
  }
  if (!details.country) errors.country = "Select your country.";
  return errors;
}

/**
 * Step 1 — Distraction-free Workspace & Profile setup.
 * Sleek segmented switch for Enterprise / Individual, hiding Organization Name cleanly for personal use.
 */
export default function DetailsStep({
  details,
  onChange,
  touched,
  onTouch,
  accountTypes = [],
  accountTypeId,
  onAccountTypeChange,
}) {
  const isPersonal = accountTypeId === PERSONAL_ACCOUNT_TYPE;
  const errors = validateDetails(details, accountTypeId);
  const show = (k) => (touched[k] ? errors[k] : "");

  const typesToShow =
    accountTypes.length > 0
      ? accountTypes
      : [
          { id: "enterprise", name: "Enterprise" },
          { id: "individual", name: "Individual" },
        ];

  return (
    <div className="space-y-4">
      {/* Compact Segmented Pill Switch */}
      <div>
        <span className="block text-xs font-semibold text-fg">
          Account type
        </span>
        <div
          role="radiogroup"
          aria-label="Account type"
          className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-line-strong bg-surface p-1"
        >
          {typesToShow.map((t) => {
            const selected = accountTypeId === t.id;
            const disabled = t.enabled === false;
            const Icon = t.id === "individual" ? UserRound : Building2;

            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onAccountTypeChange(t)}
                className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all ${
                  disabled
                    ? "cursor-not-allowed opacity-45"
                    : selected
                      ? "bg-surface-card text-fg shadow-xs ring-1 ring-line"
                      : "text-fg-muted hover:text-fg"
                }`}
              >
                <Icon
                  className={`size-3.5 ${selected ? "text-[var(--rg-accent)]" : "text-fg-subtle"}`}
                  aria-hidden="true"
                />
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Name */}
      <FieldText
        id="reg-name"
        label="Full name"
        icon={UserRound}
        autoComplete="name"
        placeholder="Jane Doe"
        value={details.name}
        onChange={(e) => onChange("name", e.target.value)}
        onBlur={() => onTouch("name")}
        error={show("name")}
      />

      {/* Organization Name (shown only for Enterprise) */}
      {!isPersonal && (
        <FieldText
          id="reg-company"
          label="Organization name"
          icon={Building2}
          autoComplete="organization"
          placeholder="Acme Corporation"
          value={details.companyName}
          onChange={(e) => onChange("companyName", e.target.value)}
          onBlur={() => onTouch("companyName")}
          error={show("companyName")}
        />
      )}

      {/* Country */}
      <CountrySelect
        value={details.country}
        onChange={(code) => {
          onChange("country", code);
          onTouch("country");
        }}
        onBlur={() => onTouch("country")}
        error={show("country")}
      />
    </div>
  );
}
