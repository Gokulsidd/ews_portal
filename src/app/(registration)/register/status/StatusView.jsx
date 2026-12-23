"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Loader2,
  Mail,
  RotateCcw,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { validation } from "@/config/auth";
import { routes } from "@/config/site";
import useVerification from "@/hooks/useVerification";
import useStore from "@/store/useStore";
import RegistrationDetailedStatus from "@/components/register/RegistrationDetailedStatus";
import { useRegistration } from "@/components/register/RegistrationContext";
import VerificationField from "@/components/register/VerificationField";
import styles from "@/components/register/register.module.css";

const normalizeEmail = (v) => {
  const e = (v || "").trim().toLowerCase();
  return validation.emailPattern.test(e) ? e : null;
};

export default function StatusView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setIsCompleted } = useRegistration();

  const statusSession = useStore((state) => state.statusSession);
  const statusLoading = useStore((state) => state.statusLoading);
  const statusError = useStore((state) => state.statusError);
  const registrationPlans = useStore((state) => state.registrationPlans);
  const hydrateStatusSession = useStore((state) => state.hydrateStatusSession);
  const fetchAndSaveRegistrationStatus = useStore((state) => state.fetchAndSaveRegistrationStatus);
  const clearStatusSession = useStore((state) => state.clearStatusSession);
  const setPreverifiedEmail = useStore((state) => state.setPreverifiedEmail);

  const initialEmail = searchParams.get("email") || "";
  const [email, setEmail] = useState(initialEmail);
  const [lookupResultState, setLookupResultState] = useState("idle"); // idle | loading | not_found | error
  const emailV = useVerification("email");
  const lookupTriggeredForId = useRef(null);

  // Hydrate any saved verified status session on initial mount without clobbering active in-memory session
  useEffect(() => {
    const active = useStore.getState().statusSession || hydrateStatusSession();
    if (active?.statusData) {
      setIsCompleted(true);
    } else {
      setIsCompleted(false);
    }
    return () => {
      setIsCompleted(false);
    };
  }, [hydrateStatusSession, setIsCompleted]);

  // Keep layout mode synced with whether the full status dashboard is active
  useEffect(() => {
    setIsCompleted(Boolean(statusSession?.statusData));
  }, [statusSession, setIsCompleted]);

  // Step 2 -> Step 3: Automatically fetch registration status once email OTP is verified
  useEffect(() => {
    if (!emailV.verified || !emailV.boundValue || !emailV.verificationId) {
      return;
    }
    if (lookupTriggeredForId.current === emailV.verificationId) {
      return;
    }
    lookupTriggeredForId.current = emailV.verificationId;

    let live = true;
    (async () => {
      setLookupResultState("loading");
      const out = await fetchAndSaveRegistrationStatus({
        email: emailV.boundValue,
        verificationId: emailV.verificationId,
      });
      if (!live) return;
      if (out.found) {
        setLookupResultState("idle");
        setIsCompleted(true);
      } else if (out.isNotFound) {
        setLookupResultState("not_found");
      } else {
        setLookupResultState("error");
      }
    })();

    return () => {
      live = false;
    };
  }, [emailV.verified, emailV.boundValue, emailV.verificationId, fetchAndSaveRegistrationStatus, setIsCompleted]);

  const handleResetLookup = () => {
    lookupTriggeredForId.current = null;
    setLookupResultState("idle");
    clearStatusSession();
    emailV.reset();
    setIsCompleted(false);
  };

  const handleStartRegistrationWithVerifiedEmail = () => {
    if (emailV.verified && emailV.boundValue && emailV.verificationId) {
      setPreverifiedEmail({
        email: emailV.boundValue,
        verificationId: emailV.verificationId,
      });
    }
    router.push(routes.register);
  };

  // Match plan metadata from store using licenseType returned by API
  const resolvedPlan = useMemo(() => {
    if (statusSession?.plan?.name) return statusSession.plan;
    const licenseKey = String(statusSession?.statusData?.licenseType || "").toLowerCase();
    const matched = (registrationPlans || []).find((p) => String(p.id).toLowerCase() === licenseKey);
    if (matched) return matched;
    if (licenseKey) {
      return {
        id: licenseKey,
        name: licenseKey.charAt(0).toUpperCase() + licenseKey.slice(1),
      };
    }
    return { id: "standard", name: "Standard" };
  }, [statusSession, registrationPlans]);

  /* ───── STAGE 2: Verified & Status Found -> Render Dedicated Status Dashboard ───── */
  if (statusSession?.statusData) {
    return (
      <RegistrationDetailedStatus
        result={statusSession.statusData}
        details={statusSession.details || { email: statusSession.email }}
        emailV={{
          verified: true,
          boundValue: statusSession.email,
          verificationId: statusSession.verificationId,
          secretId: statusSession.verificationId,
        }}
        phoneV={
          statusSession.details?.phone
            ? {
                verified: Boolean(statusSession.details?.phoneVerified),
                boundValue: statusSession.details.phone,
              }
            : {}
        }
        accountType={statusSession.accountType || { id: "individual", name: "Individual" }}
        plan={resolvedPlan}
        onCheckAnotherEmail={handleResetLookup}
      />
    );
  }

  /* ───── STAGE 1: Email -> OTP -> Status Lookup Gate ───── */
  const shell =
    "h-full p-6 sm:p-8 lg:p-9 flex flex-col justify-between";

  const isOtpStep = emailV.status === "sent" || emailV.status === "verifying";

  return (
    <div className={`${shell} ${styles.stepIn}`}>
      {/* Top Header Strip */}
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-line/60">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--rg-accent)]">
            <FileSearch className="size-3.5" aria-hidden="true" />
            <span>Registration Status</span>
          </span>
          <span className="text-[11px] text-fg-subtle">
            {emailV.verified ? "Step 2 of 2 · Verified" : isOtpStep ? "Step 2 of 2 · Enter OTP" : "Step 1 of 2 · Verify Email"}
          </span>
        </div>

        {/* Step Progress Pills */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              !isOtpStep && !emailV.verified
                ? "border-[var(--rg-accent)] bg-[var(--rg-accent-soft)] text-[var(--rg-accent)]"
                : "border-[var(--rg-ok)]/30 bg-[var(--rg-ok)]/[0.06] text-[var(--rg-ok)]"
            }`}
          >
            {isOtpStep || emailV.verified ? (
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <span className="grid size-4 place-items-center rounded-full bg-[var(--rg-accent)] text-[10px] font-bold text-white">
                1
              </span>
            )}
            <span>1. Enter Email</span>
          </div>

          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              emailV.verified
                ? "border-[var(--rg-ok)]/30 bg-[var(--rg-ok)]/[0.06] text-[var(--rg-ok)]"
                : isOtpStep
                  ? "border-[var(--rg-accent)] bg-[var(--rg-accent-soft)] text-[var(--rg-accent)]"
                  : "border-line bg-surface-subtle/50 text-fg-subtle"
            }`}
          >
            {emailV.verified ? (
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <span
                className={`grid size-4 place-items-center rounded-full text-[10px] font-bold ${
                  isOtpStep ? "bg-[var(--rg-accent)] text-white" : "border border-line-strong text-fg-subtle"
                }`}
              >
                2
              </span>
            )}
            <span>2. Verify OTP & View Status</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="my-auto py-4">
        <div className="mb-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-fg">
            Check Your Registration Status
          </h1>
          <p className="mt-1 text-xs text-fg-muted leading-relaxed">
            Enter the email address you used during registration. We’ll send a 6-digit verification code to securely show your live account status.
          </p>
        </div>

        {/* Email & OTP Verification Field */}
        <VerificationField
          kind="email"
          label="Registered Email Address"
          icon={Mail}
          inputType="email"
          autoComplete="email"
          placeholder="you@organization.com"
          value={email}
          onValueChange={(v) => {
            setEmail(v);
            if (lookupResultState !== "idle") {
              setLookupResultState("idle");
              lookupTriggeredForId.current = null;
            }
          }}
          normalize={normalizeEmail}
          requiredMessage="Enter your registered email address."
          invalidMessage={validation.messages.email}
          verification={emailV}
          actionLabel="Send OTP"
        />

        {/* Loading status after OTP verification */}
        {(statusLoading || lookupResultState === "loading") && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2.5 rounded-xl border border-line bg-surface-subtle/70 p-3.5 text-xs text-fg"
          >
            <Loader2 className="size-4 animate-spin text-[var(--rg-accent)] shrink-0" aria-hidden="true" />
            <span>Retrieving your registration status…</span>
          </div>
        )}

        {/* Case: REGISTRATION_NOT_FOUND */}
        {lookupResultState === "not_found" && !statusLoading && (
          <div
            role="alert"
            className={`${styles.stepIn} mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] p-4 text-xs`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-bold text-fg text-sm">No Registration Found</p>
                <p className="mt-1 text-fg-muted leading-relaxed">
                  {statusError?.message || `No registration was found for ${emailV.boundValue}.`}{" "}
                  You can start a new registration using this verified email or check a different email address.
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleStartRegistrationWithVerifiedEmail}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--rg-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--rg-accent-strong)] transition-colors dark:text-[#06223d]"
                  >
                    <UserPlus className="size-3.5" aria-hidden="true" />
                    <span>Create New Account</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetLookup}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 text-xs font-semibold text-fg hover:bg-fg/[0.04] transition-colors"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>Try Another Email</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Case: Other network/server error */}
        {lookupResultState === "error" && !statusLoading && (
          <div
            role="alert"
            className={`${styles.shake} mt-4 rounded-2xl border border-[var(--rg-err)]/30 bg-[var(--rg-err)]/[0.07] p-3.5 text-xs`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="size-4 text-[var(--rg-err)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--rg-err)]">Could not load status</p>
                  <p className="mt-0.5 text-fg-muted">
                    {statusError?.message || "Unable to retrieve registration status right now."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  lookupTriggeredForId.current = null;
                  setLookupResultState("loading");
                  fetchAndSaveRegistrationStatus({
                    email: emailV.boundValue,
                    verificationId: emailV.verificationId,
                  }).then((out) => {
                    if (out.found) setLookupResultState("idle");
                    else if (out.isNotFound) setLookupResultState("not_found");
                    else setLookupResultState("error");
                  });
                }}
                className="shrink-0 font-semibold text-[var(--rg-accent)] hover:underline"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Footer */}
      <div className="pt-3 border-t border-line/60 flex items-center justify-between gap-3 text-xs">
        <Link
          href={routes.register}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line-strong px-4 font-semibold text-fg transition-colors hover:bg-fg/[0.04]"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to Registration</span>
        </Link>

        <div className="flex items-center gap-1.5 text-[11px] text-fg-subtle">
          <ShieldCheck className="size-3.5 text-[var(--rg-ok)]" aria-hidden="true" />
          <span>OTP Protected Lookup</span>
        </div>
      </div>
    </div>
  );
}
