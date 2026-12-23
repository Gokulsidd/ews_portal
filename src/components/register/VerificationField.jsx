"use client";

import { useId, useState } from "react";
import { AlertCircle, BadgeCheck, CheckCircle2, Clock, Loader2, RotateCw, Send, RefreshCw } from "lucide-react";
import OtpInput from "./OtpInput";
import styles from "./register.module.css";
import { fieldClass } from "./fieldStyles";

const ERROR_TITLES = {
  invalid: "Incorrect code",
  expired: "Code expired",
  attempts: "Too many attempts",
  rate: "Slow down",
  delivery: "Delivery problem",
  network: "Connection problem",
  conflict: "Unavailable",
  unavailable: "Unavailable",
  disabled: "Service disabled",
  unknown: "Something went wrong",
};

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Shared email/phone verification block: input → send → OTP → verified.
 */
export default function VerificationField({
  kind,
  label,
  icon: Icon,
  value,
  onValueChange,
  normalize,
  invalidMessage,
  requiredMessage,
  inputType = "text",
  autoComplete,
  placeholder,
  helper,
  verification: v,
  actionLabel,
  showVerifyAction = true,
  secondaryAction = false,
  required = true,
  externalTouched = false,
  countryCode,
  onCountryChange,
  customInput: CustomInput,
  children,
}) {
  const uid = useId();
  const inputId = `${uid}-input`;
  const statusId = `${uid}-status`;
  const [code, setCode] = useState("");
  const [touched, setTouched] = useState(false);

  const normalized = normalize(value);
  const showErr = touched || externalTouched;
  const valueError = showErr
    ? !value.trim()
      ? requiredMessage || invalidMessage
      : !normalized
        ? invalidMessage
        : ""
    : "";
  const sentOnce = v.status === "sent" || v.status === "verifying" || v.verified;
  const locked = v.verified;
  const otpDisabled = v.busy || v.expired || v.error?.kind === "attempts";

  const handleValue = (next) => {
    onValueChange(next);
    if (v.status !== "idle" || v.error) {
      v.reset();
      setCode("");
    }
  };
  const handleChange = (e) => handleValue(e.target.value);

  const handleSend = () => {
    setTouched(true);
    if (!normalized) return;
    setCode("");
    v.send(normalized);
  };

  const handleVerify = (c = code) => {
    if (c.length === 6 && !otpDisabled) v.verify(c);
  };

  const handleResend = () => {
    setCode("");
    v.resend(normalized);
  };

  const handleResetVerification = () => {
    v.reset();
    setCode("");
  };

  const sending = v.status === "sending" && !v.secretId;
  const resending = v.status === "sending" && !!v.secretId;
  const errorKind = v.error?.kind;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-xs font-semibold text-fg">
          {label} {required && <span className="text-[var(--rg-err)]" aria-hidden="true">*</span>}
        </label>
        {helper && <span className="text-[11px] font-medium text-fg-subtle">{helper}</span>}
      </div>

      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          {CustomInput ? (
            <CustomInput
              id={inputId}
              value={value}
              onChange={handleValue}
              onBlur={() => setTouched(true)}
              countryCode={countryCode}
              onCountryChange={onCountryChange}
              invalid={!!valueError}
              locked={locked}
              disabled={sentOnce}
            />
          ) : (
            <>
              <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
              <input
                id={inputId}
                type={inputType}
                inputMode={kind === "phone" ? "tel" : "email"}
                autoComplete={autoComplete}
                value={value}
                onChange={handleChange}
                onBlur={() => setTouched(true)}
                required={required}
                placeholder={placeholder}
                aria-invalid={!!valueError || undefined}
                aria-describedby={`${statusId}${valueError ? ` ${uid}-err` : ""}`}
                className={fieldClass({ error: valueError, locked }, "pl-10 pr-9")}
              />
              {locked && (
                <CheckCircle2
                  className={`${styles.pop} absolute right-3 top-1/2 size-4.5 -translate-y-1/2 text-[var(--rg-ok)]`}
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </div>

        {showVerifyAction && !locked && !sentOnce && (
          <button
            type="button"
            onClick={handleSend}
            disabled={v.busy || !value.trim()}
            className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              secondaryAction
                ? "border border-line-strong bg-surface text-fg hover:border-accent hover:text-accent"
                : "bg-[var(--rg-accent)] text-white shadow-xs hover:bg-[var(--rg-accent-strong)] dark:text-[#051428]"
            }`}
          >
            {sending ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Send className="size-3.5" aria-hidden="true" />}
            {sending ? "Sending…" : actionLabel}
          </button>
        )}
      </div>

      {valueError && (
        <p id={`${uid}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--rg-err)]">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {valueError}
        </p>
      )}

      {/* Extra slot — e.g. Microsoft account status */}
      {children}

      {/* Screen-reader status */}
      <div id={statusId} className="sr-only" role="status" aria-live="polite">
        {v.verified
          ? `${label} verified.`
          : sentOnce
            ? "Verification code sent. Enter the six digit code."
            : ""}
      </div>

      {/* Send-time errors */}
      {!sentOnce && v.error && (
        <div role="alert" className={`${styles.shake} mt-2.5 flex items-start gap-2 rounded-xl border border-[var(--rg-err)]/30 bg-[var(--danger-soft)] p-3 text-xs`}>
          <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-[var(--rg-err)]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[var(--rg-err)]">{ERROR_TITLES[errorKind] || ERROR_TITLES.unknown}</p>
            <p className="mt-0.5 text-fg-muted">{v.error.message}</p>
          </div>
        </div>
      )}

      {/* Verified Banner */}
      {v.verified && (
        <div className={`${styles.stepIn} mt-3 flex items-center justify-between rounded-xl border border-[var(--rg-ok)]/30 bg-[var(--success-soft)] px-3.5 py-2.5 text-xs`}>
          <div className="flex items-center gap-2">
            <BadgeCheck className="size-4 shrink-0 text-[var(--rg-ok)]" aria-hidden="true" />
            <span className="font-semibold text-fg">
              {kind === "email" ? "Email address verified" : "Phone number verified"}
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetVerification}
            className="inline-flex items-center gap-1 font-semibold text-[var(--rg-accent)] hover:underline"
            title="Edit and re-verify"
          >
            <RefreshCw className="size-3" />
            <span>Change</span>
          </button>
        </div>
      )}

      {/* OTP Entry Panel */}
      {sentOnce && !v.verified && (
        <div className={`${styles.stepIn} mt-3.5 rounded-xl border border-line-strong bg-surface p-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-fg" id={`${uid}-otp-help`}>
              Enter the 6-digit code sent to <strong className="text-fg">{v.boundValue}</strong>
            </p>
            <button
              type="button"
              onClick={handleResetVerification}
              className="text-[11px] font-semibold text-[var(--rg-accent)] hover:underline"
            >
              Edit {kind === "email" ? "email" : "number"}
            </button>
          </div>

          <div className="mt-3">
            <OtpInput
              idPrefix={`${uid}-otp`}
              label={kind === "email" ? "Email verification code" : "Phone verification code"}
              describedBy={`${uid}-otp-help`}
              value={code}
              onChange={(c) => setCode(c)}
              onComplete={handleVerify}
              disabled={otpDisabled}
              invalid={!!v.error && errorKind !== "rate" && errorKind !== "network"}
            />
          </div>

          {v.error && (
            <p role="alert" className={`${styles.shake} mt-2.5 flex items-start gap-1.5 text-xs font-medium text-[var(--rg-err)]`}>
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                <strong>{ERROR_TITLES[errorKind] || ERROR_TITLES.unknown}.</strong> {v.error.message}
              </span>
            </p>
          )}
          {v.expired && !v.error && (
            <p role="alert" className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[var(--rg-err)]">
              <Clock className="size-3.5" aria-hidden="true" /> Code expired. Please request a new one.
            </p>
          )}

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleVerify()}
              disabled={code.length !== 6 || otpDisabled}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--rg-accent)] px-4 text-xs font-semibold text-white transition-all hover:bg-[var(--rg-accent-strong)] disabled:opacity-50 dark:text-[#051428]"
            >
              {v.status === "verifying" ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="size-3.5" aria-hidden="true" />}
              {v.status === "verifying" ? "Verifying…" : "Verify code"}
            </button>

            <div className="text-xs text-fg-muted">
              {v.resendSeconds > 0 && !v.expired ? (
                <span>
                  Resend in <strong className="tabular-nums text-fg">{formatClock(v.resendSeconds)}</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={v.busy}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--rg-accent)] hover:underline disabled:opacity-50"
                >
                  {resending ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : <RotateCw className="size-3" aria-hidden="true" />}
                  <span>{resending ? "Resending…" : "Resend code"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
