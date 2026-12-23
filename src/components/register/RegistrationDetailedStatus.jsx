"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Headphones,
  Loader2,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCw,
  Sparkles,
  UserRound,
  XCircle,
} from "lucide-react";
import { getCountries } from "@/config/countries";
import { routes } from "@/config/site";
import { formatPrice, getRegistrationStatus } from "@/services/api";
import useStore from "@/store/useStore";

function formatUtcDate(dateStr) {
  if (!dateStr) return null;
  try {
    // Ensure timestamps like "2026-10-29T07:12:14.917" without timezone offset are parsed as UTC
    const normalized =
      typeof dateStr === "string" && !/[Z+-]\d*$/i.test(dateStr.trim()) ? `${dateStr.trim()}Z` : dateStr;
    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return null;
  }
}

function formatPlanName(licenseType, fallbackName) {
  const raw = licenseType || fallbackName || "Standard";
  return String(raw).charAt(0).toUpperCase() + String(raw).slice(1);
}

function getStatusMeta(rawStatus) {
  const s = String(rawStatus || "Pending").trim().toLowerCase();

  if (s === "approved" || s === "active" || s === "completed") {
    return {
      key: "approved",
      badgeLabel: "Approved",
      title: "Your Account is Ready!",
      subtitle: "Your registration has been approved. You can now sign in to your account.",
      badgeClass: "bg-[var(--rg-ok)]/10 border-[var(--rg-ok)]/30 text-[var(--rg-ok)]",
      icon: CheckCircle2,
      step2Done: true,
      step3Done: true,
    };
  }

  if (s === "rejected" || s === "declined" || s === "cancelled") {
    return {
      key: "rejected",
      badgeLabel: String(rawStatus).charAt(0).toUpperCase() + String(rawStatus).slice(1),
      title: "Registration Update",
      subtitle: "We couldn't approve your registration request at this time. Please check the note below or contact support.",
      badgeClass: "bg-[var(--rg-err)]/10 border-[var(--rg-err)]/30 text-[var(--rg-err)]",
      icon: XCircle,
      step2Done: false,
      step3Done: false,
    };
  }

  return {
    key: "pending",
    badgeLabel: "Pending Review",
    title: "Registration Submitted",
    subtitle: "We’ve received your details. Our team is reviewing your request and will activate your account shortly.",
    badgeClass: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
    icon: Clock,
    step2Done: false,
    step3Done: false,
  };
}

/**
 * User-friendly Registration Status Screen.
 * Displays live status from `/api/registration/status`:
 * `{ registrationId, licenseType, status, managerComment, createdUtc }`
 */
export default function RegistrationDetailedStatus({
  result = {},
  details = {},
  emailV = {},
  phoneV = {},
  accountType = {},
  plan = {},
  onCheckAnotherEmail,
  headingRef,
}) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [liveStatus, setLiveStatus] = useState(result);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const checkRegistrationStatus = useStore((state) => state.checkRegistrationStatus);

  const targetEmail = emailV?.boundValue || details?.email || result?.email || "";
  const targetVerificationId = emailV?.verificationId || emailV?.secretId || result?.verificationId || "";

  // Sync if parent updates result prop
  useEffect(() => {
    if (result && Object.keys(result).length > 0) {
      setLiveStatus((prev) => ({ ...prev, ...result }));
    }
  }, [result]);

  const handleRefreshStatus = useCallback(async () => {
    if (!targetEmail || !targetVerificationId) return;
    setCheckingStatus(true);
    const res = checkRegistrationStatus
      ? await checkRegistrationStatus(targetEmail, targetVerificationId)
      : await getRegistrationStatus(targetEmail, targetVerificationId);
    setCheckingStatus(false);
    if (res.ok && res.data?.data) {
      setLiveStatus((prev) => ({ ...prev, ...res.data.data }));
    }
  }, [targetEmail, targetVerificationId, checkRegistrationStatus]);

  useEffect(() => {
    if (targetEmail && targetVerificationId) {
      handleRefreshStatus();
    }
  }, [targetEmail, targetVerificationId, handleRefreshStatus]);

  const registrationId =
    liveStatus?.registrationId ||
    result?.registrationId ||
    liveStatus?.referenceId ||
    targetVerificationId ||
    "—";

  const createdDate = useMemo(() => {
    return (
      formatUtcDate(liveStatus?.createdUtc || result?.createdUtc || liveStatus?.submittedAt) ||
      new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }, [liveStatus?.createdUtc, result?.createdUtc, liveStatus?.submittedAt]);

  const planDisplayName = formatPlanName(liveStatus?.licenseType || result?.licenseType, plan?.name);
  const statusMeta = getStatusMeta(liveStatus?.status || result?.status || "Pending");
  const StatusIcon = statusMeta.icon;
  const managerComment = liveStatus?.managerComment ?? result?.managerComment ?? null;

  const country = details?.country;
  const countryName = useMemo(() => {
    if (!country) return "—";
    const list = getCountries("en");
    const match = list.find((c) => c.code === country);
    return match ? match.name : country;
  }, [country]);

  const priceFormatted = plan?.price ? formatPrice(plan.price) : null;
  const phoneValue = phoneV?.boundValue || details?.phone || "";
  const phoneWasVerified = Boolean(phoneV?.verified && phoneValue);

  const handleCopySummary = async () => {
    const lines = [
      "XecTec Registration Summary",
      "------------------------",
      `Registration ID: ${registrationId}`,
      `Status: ${statusMeta.badgeLabel}`,
      `Plan: ${planDisplayName}${priceFormatted ? ` (${priceFormatted}/${plan?.price?.billingPeriod || "month"})` : ""}`,
      `Name: ${details?.name || "—"}`,
      `Email: ${targetEmail || "—"}`,
      `Phone: ${phoneValue || "—"}`,
      `Company: ${details?.companyName || "Personal"}`,
      `Country: ${countryName}`,
      `Submitted On: ${createdDate}`,
      ...(managerComment ? [`Note: ${managerComment}`] : []),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyId = async () => {
    if (!registrationId || registrationId === "—") return;
    try {
      await navigator.clipboard.writeText(registrationId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="status"
      className="h-full flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-line bg-[var(--rg-panel)] p-4 sm:p-6 shadow-xs min-h-0 text-left overflow-y-auto"
    >
      <div>
        {/* Top Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-line">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              <StatusIcon className="size-3.5" aria-hidden="true" />
              <span>{statusMeta.badgeLabel}</span>
            </span>
            <span className="text-xs text-fg-subtle">· Submitted on {createdDate}</span>
          </div>

          <div className="flex items-center gap-2">
            {onCheckAnotherEmail && (
              <button
                type="button"
                onClick={onCheckAnotherEmail}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-fg-muted hover:border-line-strong hover:text-fg hover:bg-surface-subtle transition-colors"
              >
                <Mail className="size-3" aria-hidden="true" />
                <span>Check another email</span>
              </button>
            )}
            {targetEmail && targetVerificationId && (
              <button
                type="button"
                onClick={handleRefreshStatus}
                disabled={checkingStatus}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-fg hover:border-line-strong hover:bg-surface-subtle transition-colors disabled:opacity-50"
              >
                {checkingStatus ? (
                  <Loader2 className="size-3 animate-spin text-[var(--rg-accent)]" aria-hidden="true" />
                ) : (
                  <RefreshCw className="size-3 text-fg-subtle" aria-hidden="true" />
                )}
                <span>{checkingStatus ? "Checking…" : "Check status"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Heading */}
        <div className="mt-4">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-xl sm:text-2xl font-bold tracking-tight text-fg focus:outline-none"
          >
            {statusMeta.title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-fg-muted leading-relaxed">{statusMeta.subtitle}</p>
        </div>

        {/* Manager / Reviewer Comment Banner (shown whenever managerComment is provided by the API) */}
        {managerComment && (
          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[var(--rg-accent)]/30 bg-[var(--rg-accent-soft)] p-3 text-xs">
            <MessageSquareText className="size-4 text-[var(--rg-accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-fg">Message from our team</p>
              <p className="mt-0.5 text-fg-muted leading-relaxed">{managerComment}</p>
            </div>
          </div>
        )}

        {/* Two-column layout */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Left Column: Registration Summary & Contact Info */}
          <div className="flex flex-col gap-3.5">
            {/* Card 1: Plan & Registration ID */}
            <div className="rounded-xl border border-line bg-surface-subtle/40 p-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-line/60">
                <span className="text-xs font-bold text-fg flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[var(--rg-accent)]" />
                  Selected Plan & Reference
                </span>
                <span className="rounded-full bg-[var(--rg-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--rg-accent)]">
                  {planDisplayName} Plan
                </span>
              </div>

              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-fg-muted">Registration ID</span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy Registration ID"
                    className="group inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] text-fg hover:border-line-strong transition-colors max-w-[220px]"
                  >
                    <span className="truncate">{registrationId}</span>
                    {copiedId ? (
                      <Check className="size-3 shrink-0 text-[var(--rg-ok)]" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-2 rounded-lg bg-surface border border-line">
                    <p className="text-[10px] text-fg-subtle">Plan</p>
                    <p className="mt-0.5 font-semibold text-fg truncate text-[11px]">{planDisplayName}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-surface border border-line">
                    <p className="text-[10px] text-fg-subtle">Account</p>
                    <p className="mt-0.5 font-semibold text-fg truncate text-[11px]">
                      {accountType?.name || "Individual"}
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-surface border border-line">
                    <p className="text-[10px] text-fg-subtle">Country</p>
                    <p className="mt-0.5 font-semibold text-fg truncate text-[11px]" title={countryName}>
                      {countryName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Your Contact Details */}
            <div className="rounded-xl border border-line bg-surface-subtle/40 p-3.5">
              <div className="pb-2 border-b border-line/60">
                <span className="text-xs font-bold text-fg flex items-center gap-1.5">
                  <UserRound className="size-3.5 text-[var(--rg-accent)]" />
                  Your Details
                </span>
              </div>

              <div className="mt-2 divide-y divide-line/60 text-xs">
                {details?.name && (
                  <div className="py-1.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <UserRound className="size-3.5 text-fg-subtle shrink-0" />
                      <span className="text-fg-muted">Name</span>
                    </div>
                    <span className="font-medium text-fg truncate">{details.name}</span>
                  </div>
                )}

                {details?.companyName && (
                  <div className="py-1.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="size-3.5 text-fg-subtle shrink-0" />
                      <span className="text-fg-muted">Company</span>
                    </div>
                    <span className="font-medium text-fg truncate">{details.companyName}</span>
                  </div>
                )}

                <div className="py-1.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="size-3.5 text-fg-subtle shrink-0" />
                    <span className="text-fg-muted">Email</span>
                    <span className="text-fg truncate text-[11px]">{targetEmail || "—"}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded bg-[var(--rg-ok)]/10 text-[var(--rg-ok)] px-2 py-0.5 font-semibold text-[11px] shrink-0">
                    <Check className="size-3" /> Verified
                  </span>
                </div>

                {phoneValue && (
                  <div className="py-1.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Phone className="size-3.5 text-fg-subtle shrink-0" />
                      <span className="text-fg-muted">Phone</span>
                      <span className="text-fg truncate text-[11px]">{phoneValue}</span>
                    </div>
                    {phoneWasVerified ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[var(--rg-ok)]/10 text-[var(--rg-ok)] px-2 py-0.5 font-semibold text-[11px] shrink-0">
                        <Check className="size-3" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded bg-surface border border-line px-2 py-0.5 text-fg-subtle text-[11px] shrink-0">
                        Saved
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: What Happens Next */}
          <div className="flex flex-col gap-3.5">
            <div className="rounded-xl border border-line bg-surface-subtle/40 p-3.5 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-fg flex items-center gap-1.5 pb-2 border-b border-line/60">
                  <Clock className="size-3.5 text-[var(--rg-accent)]" />
                  What Happens Next
                </span>

                <ol className="mt-3 space-y-3 text-xs">
                  <li className="flex items-start gap-2.5">
                    <span className="grid size-5 place-items-center rounded-full bg-[var(--rg-ok)] text-white shrink-0 mt-0.5">
                      <Check className="size-3 stroke-[3]" />
                    </span>
                    <div>
                      <p className="font-semibold text-fg">1. Details Received</p>
                      <p className="text-[11px] text-fg-subtle">
                        Your email is verified and your registration request has been saved.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    {statusMeta.step2Done ? (
                      <span className="grid size-5 place-items-center rounded-full bg-[var(--rg-ok)] text-white shrink-0 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                    ) : statusMeta.key === "rejected" ? (
                      <span className="grid size-5 place-items-center rounded-full bg-[var(--rg-err)] text-white shrink-0 mt-0.5">
                        <XCircle className="size-3" />
                      </span>
                    ) : (
                      <span className="grid size-5 place-items-center rounded-full bg-amber-500 text-white shrink-0 mt-0.5">
                        <Clock className="size-3" />
                      </span>
                    )}
                    <div>
                      <p className="font-semibold text-fg">
                        2. {statusMeta.step2Done ? "Account Approved" : "Account Review"}
                      </p>
                      <p className="text-[11px] text-fg-subtle">
                        {statusMeta.step2Done
                          ? "Your subscription plan has been approved."
                          : statusMeta.key === "rejected"
                            ? "Your request could not be approved. Please contact support for help."
                            : "Our team is reviewing your registration and setting up your plan."}
                      </p>
                    </div>
                  </li>

                  <li className={`flex items-start gap-2.5 ${statusMeta.step3Done ? "" : "opacity-60"}`}>
                    {statusMeta.step3Done ? (
                      <span className="grid size-5 place-items-center rounded-full bg-[var(--rg-ok)] text-white shrink-0 mt-0.5">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="grid size-5 place-items-center rounded-full border border-line-strong bg-surface text-fg-subtle shrink-0 mt-0.5 text-[10px] font-bold">
                        3
                      </span>
                    )}
                    <div>
                      <p className="font-semibold text-fg">3. Ready to Use</p>
                      <p className="text-[11px] text-fg-subtle">
                        Once approved, you’ll receive an email confirmation and can sign in right away.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>

              {/* Simple Help Note */}
              <div className="mt-3 pt-2.5 border-t border-line/60 flex items-start gap-2 text-[11px] text-fg-muted leading-relaxed">
                <Headphones className="size-3.5 text-[var(--rg-accent)] shrink-0 mt-0.5" />
                <p>
                  Need help with your registration? Share your <strong>Registration ID</strong> with our support team for quick assistance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-line flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-line-strong px-4 text-xs font-semibold text-fg transition-colors hover:bg-fg/[0.04]"
        >
          {copiedSummary ? (
            <>
              <Check className="size-3.5 text-[var(--rg-ok)]" aria-hidden="true" />
              <span className="text-[var(--rg-ok)]">Copied Details</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5 text-fg-subtle" aria-hidden="true" />
              <span>Copy Registration Details</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Link
            href={routes.enterprise}
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-line-strong px-4 text-xs font-semibold text-fg transition-colors hover:bg-fg/[0.04]"
          >
            <Headphones className="size-3.5" aria-hidden="true" />
            <span>Contact Support</span>
          </Link>
          <Link
            href={routes.login}
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-[var(--rg-accent)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--rg-accent-strong)] shadow-xs dark:text-[#06223d]"
          >
            <span>Go to Sign In</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
