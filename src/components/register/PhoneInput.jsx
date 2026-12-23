"use client";

import { useEffect, useMemo, useState } from "react";
import { AsYouType, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js/min";
import { COUNTRY_CODES, detectUserCountry, getCountries } from "@/config/countries";
import Combobox from "./Combobox";
import { fieldClass } from "./fieldStyles";

export const dial = (iso) => {
  try {
    return iso ? getCountryCallingCode(iso.toUpperCase()) : null;
  } catch {
    return null;
  }
};

function resolveInitialCountry(countryCode, value) {
  if (countryCode && dial(countryCode)) return countryCode.toUpperCase();
  const parsed = parsePhoneNumberFromString(value || "");
  if (parsed?.country && dial(parsed.country)) return parsed.country;
  const detected = detectUserCountry("IN");
  return dial(detected) ? detected : "IN";
}

/**
 * Phone input: searchable country-code picker + national number.
 * Automatically defaults to the country selected in Step 1 (`countryCode`),
 * formats the national number, and emits a full E.164 string ("+919876543210").
 */
export default function PhoneInput({
  id,
  value,
  onChange,
  onBlur,
  countryCode,
  onCountryChange,
  invalid,
  disabled,
  locked,
}) {
  const [country, setCountry] = useState(() => resolveInitialCountry(countryCode, value));
  const [national, setNational] = useState(() => {
    const p = parsePhoneNumberFromString(value || "", resolveInitialCountry(countryCode, value));
    return p ? new AsYouType(p.country || resolveInitialCountry(countryCode, value)).input(p.nationalNumber) : "";
  });

  // Sync dial code whenever the user's country from Step 1 changes
  useEffect(() => {
    if (countryCode && dial(countryCode) && countryCode.toUpperCase() !== country) {
      const nextIso = countryCode.toUpperCase();
      setCountry(nextIso);
      const digits = national.replace(/\D/g, "");
      if (digits) {
        onChange(`+${dial(nextIso)}${digits}`);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countryCode]);

  const options = useMemo(
    () =>
      getCountries(typeof navigator !== "undefined" ? navigator.language : "en")
        .filter((c) => COUNTRY_CODES.includes(c.code) && dial(c.code))
        .map((c) => ({
          value: c.code,
          label: c.name,
          hint: `+${dial(c.code)}`,
          search: `${c.code} ${dial(c.code)} +${dial(c.code)}`,
        })),
    []
  );

  const emit = (iso, digits) => {
    const callingCode = dial(iso);
    onChange(digits && callingCode ? `+${callingCode}${digits}` : "");
  };

  const handleCountry = (iso) => {
    setCountry(iso);
    onCountryChange?.(iso);
    const digits = national.replace(/\D/g, "");
    setNational(digits ? new AsYouType(iso).input(digits) : "");
    emit(iso, digits);
  };

  const handleNumber = (e) => {
    const raw = e.target.value;
    const trimmed = raw.trim();

    if (trimmed.startsWith("+")) {
      const p = parsePhoneNumberFromString(trimmed);
      const currentDial = dial(country);
      // If pasted number matches the active country calling code, strip the prefix cleanly
      if (p && p.countryCallingCode === currentDial) {
        const formatted = new AsYouType(country).input(p.nationalNumber);
        setNational(formatted);
        emit(country, p.nationalNumber);
        return;
      }
      // If pasted number has a different country calling code, keep raw so validation flags the country mismatch
      setNational(trimmed);
      onChange(trimmed);
      return;
    }

    const digits = raw.replace(/\D/g, "").slice(0, 15);
    setNational(digits ? new AsYouType(country).input(digits) : "");
    emit(country, digits);
  };

  return (
    <div className="flex gap-2">
      <div className="w-[108px] shrink-0">
        <Combobox
          ariaLabel="Country code"
          options={options}
          value={country}
          onChange={handleCountry}
          invalid={invalid}
          disabled={disabled || locked}
          displayValue={(o) => (o ? `${o.value} ${o.hint}` : "")}
          placeholder="Code"
          listMinWidth={280}
          className="px-2.5"
        />
      </div>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="Enter phone number"
        value={national}
        onChange={handleNumber}
        onBlur={onBlur}
        disabled={disabled || locked}
        aria-invalid={invalid || undefined}
        className={fieldClass({ error: invalid, locked }, "min-w-0 flex-1 px-3")}
      />
    </div>
  );
}
