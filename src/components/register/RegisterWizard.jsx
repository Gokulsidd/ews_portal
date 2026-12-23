"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
} from "lucide-react";
import { validation } from "@/config/auth";
import { detectUserCountry, getCountryName } from "@/config/countries";
import { PERSONAL_ACCOUNT_TYPE, PERSONAL_COMPANY_NAME, buildSteps } from "@/config/registration";
import { routes } from "@/config/site";
import { getBasePath } from "@/lib/basePath";
import useStore from "@/store/useStore";
import useVerification from "@/hooks/useVerification";
import {
  checkMicrosoftAccount,
  formatPrice,
  getPlans,
  getRegistrationStatus,
  getTerms,
  newIdempotencyKey,
  normalizePhone,
  registerAccount,
} from "@/services/api";
import DetailsStep, { validateDetails } from "./DetailsStep";
import PhoneInput, { dial } from "./PhoneInput";
import PlanSwitcherModal from "./PlanSwitcherModal";
import RegistrationDetailedStatus from "./RegistrationDetailedStatus";
import { useRegistration } from "./RegistrationContext";
import StepIndicator from "./StepIndicator";
import TermsAcceptance from "./TermsAcceptance";
import VerificationField from "./VerificationField";
import styles from "./register.module.css";

const TYPE_PATTERN = /^[a-z0-9_-]{1,40}$/i;
const DEFAULT_PLAN_ID = "bronze";

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
const normalizeEmail = (v) => {
  const e = (v || "").trim().toLowerCase();
  return validation.emailPattern.test(e) ? e : null;
};

function resolveInitialAccountType(typeParam, planParam, accountTypes = []) {
  const cleanedType = typeParam && TYPE_PATTERN.test(typeParam) ? typeParam.toLowerCase() : null;
  const targetId = cleanedType || (planParam === "free" ? "individual" : "enterprise");
  const matched = accountTypes.find((t) => t.id === targetId && t.enabled !== false);
  if (matched) return { id: matched.id, name: matched.name };
  const firstEnabled = accountTypes.find((t) => t.enabled !== false);
  if (firstEnabled) return { id: firstEnabled.id, name: firstEnabled.name };
  return { id: targetId, name: capitalize(targetId) };
}

function resolvePlanFromCatalog(planId, plans = []) {
  if (!plans.length) return null;
  if (planId) {
    const exact = plans.find((p) => p.id === planId && p.available !== false);
    if (exact) return exact;
  }
  return (
    plans.find((p) => p.id === DEFAULT_PLAN_ID && p.available !== false) ||
    plans.find((p) => p.available !== false) ||
    plans[0]
  );
}

function RegisterWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setIsCompleted, setSummary } = useRegistration();

  const storeAccountTypes = useStore((state) => state.accountTypes);
  const storeRegPlans = useStore((state) => state.registrationPlans);
  const paidPlansMeta = useStore((state) => state.paidPlans);
  const billingPeriod = useStore((state) => state.billingPeriod);
  const setBillingPeriod = useStore((state) => state.setBillingPeriod);
  const settings = useStore((state) => state.verificationSettings);
  const preverifiedEmail = useStore((state) => state.preverifiedEmail);
  const setPreverifiedEmail = useStore((state) => state.setPreverifiedEmail);
  const setStatusSession = useStore((state) => state.setStatusSession);
  const storeTerms = useStore((state) => state.terms);

  const initialPlanParam = useMemo(() => {
    const p = searchParams.get("plan");
    return p && TYPE_PATTERN.test(p) ? p.toLowerCase() : null;
  }, [searchParams]);
  const initialTypeParam = searchParams.get("type");
  const initialBillingParam = searchParams.get("billing");

  useEffect(() => {
    if (initialBillingParam === "monthly" || initialBillingParam === "annual") {
      setBillingPeriod(initialBillingParam);
    }
  }, [initialBillingParam, setBillingPeriod]);

  const [accountType, setAccountType] = useState(() =>
    resolveInitialAccountType(initialTypeParam, initialPlanParam, storeAccountTypes)
  );
  const [availablePlans, setAvailablePlans] = useState(() => storeRegPlans || []);
  const [plan, setPlan] = useState(() =>
    resolvePlanFromCatalog(initialPlanParam, storeRegPlans || [])
  );
  const [planNotice, setPlanNotice] = useState("");
  const [planModalOpen, setPlanModalOpen] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const res = await getPlans(accountType?.id || "enterprise");
      if (!live) return;
      const list = res.ok && Array.isArray(res.data?.data) ? res.data.data : storeRegPlans || [];
      setAvailablePlans(list);
      setPlan((current) => {
        if (current && list.some((p) => p.id === current.id && p.available !== false)) {
          return list.find((p) => p.id === current.id) || current;
        }
        if (initialPlanParam && !list.some((p) => p.id === initialPlanParam && p.available !== false)) {
          setPlanNotice("Your requested plan is unavailable. We've selected our recommended plan instead.");
        }
        return resolvePlanFromCatalog(initialPlanParam, list);
      });
    })();
    return () => {
      live = false;
    };
  }, [accountType?.id, initialPlanParam, storeRegPlans]);

  /* ───── Form State ───── */
  // Memoized so `steps` keeps a stable reference and never causes effect loops
  const steps = useMemo(() => buildSteps(settings), [settings]);
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState(() => ({
    name: "",
    companyName: "",
    country: detectUserCountry("IN"),
    email: preverifiedEmail?.email || "",
    phone: "",
  }));
  const [touched, setTouched] = useState({});
  const [accepted, setAccepted] = useState(false);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const emailV = useVerification("email", preverifiedEmail);
  const phoneV = useVerification("phone");

  useEffect(() => {
    if (preverifiedEmail) {
      setPreverifiedEmail(null);
    }
  }, [preverifiedEmail, setPreverifiedEmail]);

  /* ───── Microsoft Account Check ───── */
  const [msState, setMsState] = useState("idle");
  const [msMessage, setMsMessage] = useState("");

  /* ───── Terms ───── */
  const [terms, setTerms] = useState(() =>
    storeTerms?.version
      ? { status: "ready", data: storeTerms, error: "" }
      : { status: "loading", data: null, error: "" }
  );
  const [termsAttempt, setTermsAttempt] = useState(0);

  /* ───── Submission ───── */
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState(null);
  const [existingRegStatus, setExistingRegStatus] = useState(null);
  const submitLock = useRef(false);
  const idempotencyKey = useRef(null);
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (!emailV.verified || !emailV.boundValue || !emailV.verificationId) {
      return undefined;
    }
    let live = true;
    (async () => {
      const statusRes = await getRegistrationStatus(emailV.boundValue, emailV.verificationId);
      if (!live) return;
      if (statusRes.ok && statusRes.data?.success === true && statusRes.data?.data) {
        setExistingRegStatus(statusRes.data.data);
      } else {
        setExistingRegStatus(null);
      }
    })();
    return () => {
      live = false;
    };
  }, [emailV.verified, emailV.boundValue, emailV.verificationId]);

  const activeExistingRegStatus = emailV.verified ? existingRegStatus : null;

  const accountTypeId = accountType?.id;
  useEffect(() => {
    if (!accountTypeId) return undefined;
    let live = true;
    (async () => {
      const res = await getTerms(accountTypeId);
      if (!live) return;
      if (res.ok && res.data?.data?.version) {
        setTerms({ status: "ready", data: res.data.data, error: "" });
      } else if (storeTerms?.version) {
        setTerms({ status: "ready", data: storeTerms, error: "" });
      } else {
        setTerms({
          status: "error",
          data: null,
          error: res.error?.message || "Terms could not be loaded.",
        });
      }
    })();
    return () => {
      live = false;
    };
  }, [accountTypeId, termsAttempt, storeTerms]);

  const emailForMs = normalizeEmail(details.email);
  useEffect(() => {
    if (!emailForMs) return undefined;
    let live = true;
    const timer = setTimeout(async () => {
      setMsState("checking");
      const data = await checkMicrosoftAccount(emailForMs);
      if (!live) return;
      setMsState(
        data.isMicrosoft === true ? "valid" : data.isMicrosoft === false ? "invalid" : "unverified"
      );
      setMsMessage(data.message || "");
    }, 550);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [emailForMs]);

  // Focus heading on step change WITHOUT hijacking or jerking scroll position
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Update URL quietly via History API (avoids Next.js router scroll jump on inline toggles)
  const syncUrl = useCallback((type, pid, billing) => {
    if (typeof window === "undefined") return;
    const qs = new URLSearchParams();
    if (pid) qs.set("plan", pid);
    if (type) qs.set("type", type);
    if (billing && pid !== "free") qs.set("billing", billing);
    const base = getBasePath();
    const nextUrl = `${base}${routes.register}${qs.toString() ? `?${qs}` : ""}`;
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch {
      // ignore history errors
    }
  }, []);

  const handleSelectAccountType = useCallback(
    (t) => {
      if (accountType?.id === t.id) return;
      setAccountType({ id: t.id, name: t.name });
      setAccepted(false);
      setHasScrolledToBottom(false);
      syncUrl(t.id, plan?.id, billingPeriod);
    },
    [accountType?.id, plan?.id, billingPeriod, syncUrl]
  );

  const handleSelectPlan = useCallback(
    (p) => {
      setPlan(p);
      setPlanNotice("");
      syncUrl(accountType?.id, p.id, billingPeriod);
    },
    [accountType?.id, billingPeriod, syncUrl]
  );

  const handleBillingChange = useCallback(
    (nextPeriod) => {
      setBillingPeriod(nextPeriod);
      syncUrl(accountType?.id, plan?.id, nextPeriod);
    },
    [accountType?.id, plan?.id, setBillingPeriod, syncUrl]
  );

  const openPlanSwitcher = useCallback(() => setPlanModalOpen(true), []);
  const jumpToStep = useCallback(
    (idx) => {
      if (!submitting) setStep(idx);
    },
    [submitting]
  );

  /* ───── Validation & Step Gating ───── */
  const setDetail = (name, value) => {
    setDetails((d) => ({ ...d, [name]: value }));
    if (name === "country") {
      phoneV.reset();
    }
  };
  const touch = (name) => setTouched((t) => (t[name] ? t : { ...t, [name]: true }));

  const msBlocked = msState === "invalid";
  const isPersonal = accountType?.id === PERSONAL_ACCOUNT_TYPE;
  const detailsOk = Object.keys(validateDetails(details, accountType?.id)).length === 0;

  const normalizePhoneForCountry = (v) => normalizePhone(v, details.country);
  const normalizedPhone = normalizePhoneForCountry(details.phone);
  const phoneValid = Boolean(normalizedPhone);
  const selectedCountryName = getCountryName(details.country);
  const selectedDialCode = dial(details.country);
  const phoneInvalidMessage = selectedDialCode
    ? `Enter a valid ${selectedCountryName} (+${selectedDialCode}) number.`
    : "Enter a valid phone number.";

  const completed = useMemo(
    () => ({
      details: detailsOk,
      email: emailV.verified && !msBlocked,
      phone: phoneV.verified || (!settings.phoneRequired && phoneValid),
      terms: hasScrolledToBottom && accepted,
    }),
    [detailsOk, emailV.verified, msBlocked, phoneV.verified, settings.phoneRequired, phoneValid, hasScrolledToBottom, accepted]
  );

  const reachable = useMemo(
    () => steps.map((_, i) => steps.slice(0, i).every((s) => completed[s.id])),
    [steps, completed]
  );

  const planPricingDisplay = useMemo(() => {
    if (!plan) return { priceLabel: "—", priceSubLabel: "", billingNote: "" };
    const isFree = plan.id === "free" || plan.price?.amount === 0;
    const meta = (paidPlansMeta || []).find((m) => m.id === plan.id);
    if (isFree) {
      return {
        priceLabel: "Free",
        priceSubLabel: "",
        billingNote: "Up to 2 users · 100 GB",
      };
    }
    if (meta?.pricing) {
      return {
        priceLabel: billingPeriod === "annual" ? meta.pricing.annual : meta.pricing.monthly,
        priceSubLabel: "/ seat / mo",
        billingNote:
          plan.id === "bronze"
            ? "30-day free trial · No card needed"
            : billingPeriod === "annual"
              ? "Annual billing · Save 20%"
              : "Monthly billing",
      };
    }
    return {
      priceLabel: formatPrice(plan.price) || "Custom",
      priceSubLabel: plan.price?.billingPeriod ? `/ ${plan.price.billingPeriod}` : "",
      billingNote: billingPeriod === "annual" ? "Annual billing" : "Monthly billing",
    };
  }, [plan, paidPlansMeta, billingPeriod]);

  /* Feed the Left Panel Live Progress Ledger */
  const ledger = useMemo(() => {
    const profileValue = detailsOk
      ? isPersonal
        ? `${details.name.trim()} · Personal`
        : `${details.name.trim()} · ${details.companyName.trim()}`
      : "";
    const emailValue = emailV.verified ? emailV.boundValue || details.email : "";
    const phoneValue =
      phoneV.verified || (!settings.phoneRequired && phoneValid)
        ? phoneV.boundValue || normalizedPhone || details.phone
        : "";
    const termsValue =
      hasScrolledToBottom && accepted
        ? "Reviewed & accepted"
        : hasScrolledToBottom
          ? "Terms reviewed"
          : "";

    return [
      {
        id: "details",
        label: "Workspace",
        value: profileValue,
        placeholder: "Name & workspace details",
        done: completed.details,
        reachable: reachable[0],
      },
      {
        id: "email",
        label: "Work Email",
        value: emailValue,
        placeholder: "Microsoft account OTP",
        done: completed.email,
        reachable: reachable[1],
      },
      {
        id: "phone",
        label: "Phone",
        value: phoneValue,
        placeholder: settings.phoneRequired ? "SMS verification" : "Contact number",
        done: completed.phone,
        reachable: reachable[2],
      },
      {
        id: "terms",
        label: "Terms & Conditions",
        value: termsValue,
        placeholder: "Scroll & agree to finish",
        done: completed.terms,
        reachable: reachable[3],
      },
    ];
  }, [
    detailsOk,
    isPersonal,
    details.name,
    details.companyName,
    details.email,
    details.phone,
    emailV.verified,
    emailV.boundValue,
    phoneV.verified,
    phoneV.boundValue,
    settings.phoneRequired,
    phoneValid,
    normalizedPhone,
    hasScrolledToBottom,
    accepted,
    completed,
    reachable,
  ]);

  /* Sync Left Panel summary cleanly (NO cleanup setSummary(null) inside this effect!) */
  useEffect(() => {
    setSummary({
      plan,
      accountTypeName: accountType?.name || "Enterprise",
      billingPeriod,
      priceLabel: planPricingDisplay.priceLabel,
      priceSubLabel: planPricingDisplay.priceSubLabel,
      billingNote: planPricingDisplay.billingNote,
      ledger,
      currentStep: step,
      onJumpToStep: jumpToStep,
      onOpenPlanSwitcher: openPlanSwitcher,
      disabled: submitting,
    });
  }, [
    plan,
    accountType?.name,
    billingPeriod,
    planPricingDisplay,
    ledger,
    step,
    submitting,
    jumpToStep,
    openPlanSwitcher,
    setSummary,
  ]);

  /* Clear Left Panel summary ONLY on unmount */
  useEffect(() => {
    return () => {
      setSummary(null);
    };
  }, [setSummary]);

  const stepId = steps[step]?.id;
  const canRegister =
    !!plan &&
    steps.slice(0, -1).every((s) => completed[s.id]) &&
    hasScrolledToBottom &&
    accepted &&
    terms.status === "ready" &&
    !submitting;

  const goNext = () => {
    if (stepId === "details") {
      setTouched((t) => ({ ...t, name: true, companyName: true, country: true }));
    }
    if (stepId === "phone") {
      setTouched((t) => ({ ...t, phone: true }));
    }
    if (completed[stepId]) {
      setStep((s) => Math.min(steps.length - 1, s + 1));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!canRegister || submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    setSubmitError("");
    if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey();

    const rawPhone = phoneV.boundValue || normalizedPhone || details.phone.trim() || "";
    const emailVerificationId = emailV.verificationId || emailV.secretId;
    const phoneVerificationId = phoneV.verified ? (phoneV.verificationId || phoneV.secretId) : null;

    const payload = {
      company: isPersonal ? PERSONAL_COMPANY_NAME : details.companyName.trim(),
      name: details.name.trim(),
      countryCode: details.country,
      email: emailV.boundValue || details.email.trim().toLowerCase(),
      phone: rawPhone,
      emailVerificationId,
      phoneVerificationId,
      licenseType: plan.licenseType || plan.id,
    };

    const res = await registerAccount(payload, idempotencyKey.current);
    submitLock.current = false;
    setSubmitting(false);

    if (res.ok) {
      const statusPayload = res.data?.data || {
        licenseType: payload.licenseType,
        status: "Pending",
        createdUtc: new Date().toISOString().replace("Z", ""),
      };
      setStatusSession({
        email: payload.email,
        verificationId: emailVerificationId,
        statusData: statusPayload,
        details: {
          name: payload.name,
          companyName: payload.company,
          country: payload.countryCode,
          email: payload.email,
          phone: payload.phone,
          phoneVerified: phoneV.verified,
        },
        accountType,
        plan,
        verifiedAt: new Date().toISOString(),
      });
      setResult(statusPayload);
      setIsCompleted(true);
      router.push(routes.registerStatus);
      return;
    }

    if (res.status !== 0) idempotencyKey.current = null;

    const code = res.data?.code || "";
    if (res.status === 410 || /VERIFICATION_EXPIRED/i.test(code)) {
      emailV.reset();
      phoneV.reset();
      setStep(Math.max(0, steps.findIndex((s) => s.id === "email")));
      setSubmitError(res.error.message || "Verification expired. Please verify again.");
    } else if (res.status === 422 && /VERIFICATION/i.test(code)) {
      setSubmitError(res.error.message);
    } else if (res.status === 409 || /ALREADY_EXISTS|DUPLICATE/i.test(code)) {
      const statusRes = await getRegistrationStatus(payload.email, emailVerificationId);
      if (statusRes.ok && statusRes.data?.data) {
        setStatusSession({
          email: payload.email,
          verificationId: emailVerificationId,
          statusData: statusRes.data.data,
          details: {
            name: payload.name,
            companyName: payload.company,
            country: payload.countryCode,
            email: payload.email,
            phone: payload.phone,
            phoneVerified: phoneV.verified,
          },
          accountType,
          plan,
          verifiedAt: new Date().toISOString(),
        });
        setResult(statusRes.data.data);
        setIsCompleted(true);
        router.push(routes.registerStatus);
        return;
      }
      setSubmitError(
        res.error.message || "An account with these details already exists, or the plan is unavailable."
      );
    } else {
      setSubmitError(res.error.message);
    }
  };

  /* ───────────────────────── Render ───────────────────────── */
  if (result) {
    return (
      <RegistrationDetailedStatus
        result={result}
        details={details}
        emailV={emailV}
        phoneV={phoneV}
        accountType={accountType}
        plan={plan}
        terms={terms}
        headingRef={headingRef}
      />
    );
  }

  const copy = steps[step];
  const isLast = step === steps.length - 1;
  const btnPrimary =
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--rg-accent)] px-6 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[var(--rg-accent-strong)] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 dark:text-[#051428]";
  const btnGhost =
    "inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-surface-card px-4 text-xs font-semibold text-fg transition-colors hover:bg-surface disabled:opacity-50";

  return (
    <>
      <div className="flex h-full flex-col justify-between p-6 sm:p-8 lg:p-9">
        {/* Top Progress Strip */}
        <div>
          {/* Mobile-only compact plan bar */}
          {plan && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 lg:hidden">
              <div className="min-w-0 text-xs">
                <span className="font-bold text-fg">{plan.name}</span>
                <span className="mx-1.5 text-fg-subtle">·</span>
                <span className="font-semibold text-fg tabular-nums">{planPricingDisplay.priceLabel}</span>
                {planPricingDisplay.priceSubLabel && (
                  <span className="ml-0.5 text-fg-subtle">{planPricingDisplay.priceSubLabel}</span>
                )}
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={openPlanSwitcher}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                <ArrowLeftRight className="size-3" />
                <span>Change</span>
              </button>
            </div>
          )}

          <StepIndicator
            steps={steps}
            current={step}
            completed={steps.map((s) => completed[s.id])}
            reachable={reachable}
            onSelect={jumpToStep}
          />

          {planNotice && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-accent/25 bg-accent-soft px-3.5 py-2 text-xs text-fg"
            >
              {planNotice}
            </p>
          )}
        </div>

        {/* Focused Single-Task Step Area */}
        <form onSubmit={handleRegister} noValidate className="mt-6 flex flex-1 flex-col justify-between">
          <div key={step} className={`${styles.stepIn} flex-1`}>
            <div className="mb-5">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-extrabold tracking-tight text-fg focus:outline-none sm:text-2xl"
              >
                {copy.title}
              </h1>
              <p className="mt-1 text-xs text-fg-muted sm:text-[13px]">{copy.text}</p>
            </div>

            {/* STEP 1: Workspace & Profile */}
            {stepId === "details" && (
              <DetailsStep
                details={details}
                onChange={setDetail}
                touched={touched}
                onTouch={touch}
                accountTypes={storeAccountTypes}
                accountTypeId={accountType?.id}
                onAccountTypeChange={handleSelectAccountType}
              />
            )}

            {/* STEP 2: Verify Work Email */}
            {stepId === "email" && (
              <VerificationField
                kind="email"
                label="Microsoft work or school email"
                icon={Mail}
                inputType="email"
                autoComplete="email"
                placeholder="you@organization.com"
                value={details.email}
                onValueChange={(v) => {
                  setDetails((d) => ({ ...d, email: v }));
                  setMsState("idle");
                }}
                normalize={normalizeEmail}
                invalidMessage={validation.messages.email}
                verification={emailV}
                actionLabel="Send code"
              >
                {msState === "checking" && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-fg-muted" role="status">
                    <Loader2 className="size-3.5 animate-spin text-accent" aria-hidden="true" />
                    Checking Microsoft account…
                  </p>
                )}
                {msState === "valid" && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[var(--rg-ok)]" role="status">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    {msMessage || "Microsoft account recognized."}
                  </p>
                )}
                {msState === "invalid" && (
                  <div
                    role="alert"
                    className="mt-2.5 flex items-start gap-2 rounded-xl border border-[var(--rg-err)]/30 bg-[var(--danger-soft)] p-3 text-xs"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-[var(--rg-err)]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[var(--rg-err)]">Microsoft account required</p>
                      <p className="mt-0.5 text-fg-muted">
                        Use an active Microsoft email.{" "}
                        {settings?.msCreateAccountUrl && (
                          <a
                            href={settings.msCreateAccountUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[var(--rg-accent)] underline"
                          >
                            Create one free
                          </a>
                        )}
                      </p>
                    </div>
                  </div>
                )}
                {activeExistingRegStatus && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/25 bg-accent-soft p-3 text-xs">
                    <span className="font-medium text-fg">
                      An account is already registered with this email.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusSession({
                          email: emailV.boundValue || details.email,
                          verificationId: emailV.verificationId || emailV.secretId,
                          statusData: activeExistingRegStatus,
                          details: {
                            ...details,
                            email: emailV.boundValue || details.email,
                          },
                          accountType,
                          plan,
                          verifiedAt: new Date().toISOString(),
                        });
                        setResult(activeExistingRegStatus);
                        setIsCompleted(true);
                        router.push(routes.registerStatus);
                      }}
                      className="shrink-0 font-semibold text-accent underline"
                    >
                      View status →
                    </button>
                  </div>
                )}
              </VerificationField>
            )}

            {/* STEP 3: Contact Phone */}
            {stepId === "phone" && (
              <VerificationField
                kind="phone"
                label="Phone number"
                required={true}
                showVerifyAction={Boolean(settings.phoneRequired)}
                externalTouched={Boolean(touched.phone)}
                countryCode={details.country}
                onCountryChange={(iso) => setDetail("country", iso)}
                icon={Phone}
                customInput={PhoneInput}
                value={details.phone}
                onValueChange={(v) => setDetails((d) => ({ ...d, phone: v }))}
                normalize={normalizePhoneForCountry}
                requiredMessage="Enter your phone number."
                invalidMessage={phoneInvalidMessage}
                verification={phoneV}
                actionLabel="Send code"
              />
            )}

            {/* STEP 4: Dedicated Full-Scroll Terms & Conditions */}
            {stepId === "terms" && (
              <TermsAcceptance
                terms={terms.data}
                status={terms.status}
                error={terms.error}
                onRetry={() => {
                  setTerms({ status: "loading", data: null, error: "" });
                  setHasScrolledToBottom(false);
                  setAccepted(false);
                  setTermsAttempt((a) => a + 1);
                }}
                accepted={accepted}
                onAcceptedChange={setAccepted}
                hasScrolledToBottom={hasScrolledToBottom}
                onScrollComplete={setHasScrolledToBottom}
              />
            )}
          </div>

          {submitError && (
            <div
              role="alert"
              className={`${styles.shake} mt-4 flex items-start gap-2 rounded-xl border border-[var(--rg-err)]/30 bg-[var(--danger-soft)] p-3 text-xs`}
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-[var(--rg-err)]" aria-hidden="true" />
              <span className="text-fg">{submitError}</span>
            </div>
          )}

          {/* Clean Pinned Action Footer */}
          <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                disabled={submitting}
                className={btnGhost}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            ) : (
              <span />
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={goNext}
                disabled={
                  stepId === "email"
                    ? !completed.email
                    : stepId === "phone" && settings.phoneRequired
                      ? !completed.phone
                      : false
                }
                className={btnPrimary}
              >
                <span>Continue</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canRegister}
                aria-busy={submitting}
                title={
                  !hasScrolledToBottom
                    ? "Scroll through the complete Terms & Conditions to enable registration"
                    : !accepted
                      ? "Check the Terms & Conditions agreement box to enable registration"
                      : undefined
                }
                className={btnPrimary}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>Creating account…</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Instant Plan Switcher Modal */}
      <PlanSwitcherModal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        plans={availablePlans}
        paidPlansMeta={paidPlansMeta}
        selectedPlanId={plan?.id}
        billingPeriod={billingPeriod}
        onBillingChange={handleBillingChange}
        onSelectPlan={handleSelectPlan}
      />
    </>
  );
}

export default function RegisterWizard() {
  return (
    <Suspense fallback={<div className="h-[580px] animate-pulse bg-surface-card" />}>
      <RegisterWizardContent />
    </Suspense>
  );
}
