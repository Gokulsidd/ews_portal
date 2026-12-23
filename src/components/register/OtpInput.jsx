"use client";

import { useRef } from "react";

/**
 * Accessible six-digit segmented entry. Supports typing, backspace/arrow
 * navigation, paste of the full code and OS one-time-code autofill.
 */
export default function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
  invalid = false,
  label,
  describedBy,
  idPrefix,
}) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  const focusAt = (i) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const commit = (next) => {
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  const handleInput = (i, e) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) return;
    if (raw.length > 1) {
      // Autofill or multi-character input — spread across the boxes.
      const next = (value.slice(0, i) + raw).slice(0, length);
      commit(next);
      focusAt(Math.min(next.length, length - 1));
      return;
    }
    const arr = digits.slice();
    arr[i] = raw;
    const next = arr.join("").slice(0, length);
    commit(next);
    if (i < length - 1) focusAt(i + 1);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[i]) {
        onChange(digits.map((d, idx) => (idx === i ? "" : d)).join("").replace(/\s/g, ""));
      } else if (i > 0) {
        onChange(value.slice(0, i - 1));
        focusAt(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(i + 1);
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    commit(pasted);
    focusAt(Math.min(pasted.length, length - 1));
  };

  return (
    <div role="group" aria-label={label} aria-describedby={describedBy} className="flex items-center gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          id={`${idPrefix}-${i}`}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={i === 0 ? length : 1}
          value={d}
          disabled={disabled}
          aria-label={`${label} digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          onChange={(e) => handleInput(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`h-12 w-full min-w-0 max-w-[3.15rem] rounded-xl border bg-[var(--rg-field)] text-center font-mono text-lg font-bold text-fg tabular-nums transition-all duration-150 outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-60 sm:h-13 ${
            invalid
              ? "border-[var(--rg-err)] focus:border-[var(--rg-err)] focus:ring-danger/15"
              : "border-line-strong hover:border-fg-subtle focus:border-[var(--rg-accent)]"
          }`}
        />
      ))}
    </div>
  );
}
