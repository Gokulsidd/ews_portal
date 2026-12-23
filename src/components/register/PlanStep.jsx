"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Headphones, RotateCw, Sparkles, ShieldCheck } from "lucide-react";
import { formatPrice, getPlans } from "@/services/api";
import { routes } from "@/config/site";
import useStore from "@/store/useStore";
import styles from "./register.module.css";

/** Step 2 — Pricing / Plan selection in balanced 2x2 grid layout (Free, Bronze, Silver, Gold). */
export default function PlanStep({ accountTypeId, accountTypeName, selectedPlanId, onSelect, onBack, notice }) {
  const storePlans = useStore((state) => state.registrationPlans);
  const filteredStorePlans = (storePlans || []).filter(
    (p) => !accountTypeId || p.accountType === accountTypeId || p.accountTypes?.includes(accountTypeId)
  );
  const [state, setState] = useState(() =>
    filteredStorePlans.length > 0
      ? { status: "ready", items: filteredStorePlans, error: "" }
      : { status: "loading", items: [], error: "" }
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      const res = await getPlans(accountTypeId);
      if (!live) return;
      if (res.ok && Array.isArray(res.data?.data)) {
        setState({ status: "ready", items: res.data.data, error: "" });
      } else if (filteredStorePlans.length > 0) {
        setState({ status: "ready", items: filteredStorePlans, error: "" });
      } else {
        setState({ status: "error", items: [], error: res.error?.message || "Plans are unavailable." });
      }
    })();
    return () => {
      live = false;
    };
  }, [accountTypeId, attempt]);

  const retry = () => {
    setState({ status: "loading", items: [], error: "" });
    setAttempt((a) => a + 1);
  };

  return (
    <div className={`${styles.stepIn} h-full flex flex-col justify-between min-h-0`}>
      {/* Top Header Row */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-[var(--rg-accent)]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
          <span className="text-[11px] font-medium text-fg-subtle">
            Account: <strong className="text-fg">{accountTypeName}</strong>
          </span>
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">Choose your plan</h1>
          <p className="mt-0.5 text-xs text-fg-muted">Switch or upgrade anytime.</p>
        </div>

        {notice && (
          <p role="status" className="mt-2 rounded-xl border border-[var(--rg-accent)]/30 bg-[var(--rg-accent-soft)] p-2 text-xs text-fg">
            {notice}
          </p>
        )}
      </div>

      {/* Center 4-Card Grid (2x2 on sm+) filling available height */}
      <div className="my-auto py-3 flex-1 flex flex-col justify-center min-h-0" aria-busy={state.status === "loading"}>
        {state.status === "loading" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 h-full" role="status" aria-label="Loading plans">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-full min-h-[220px] animate-pulse rounded-2xl border border-line bg-surface-subtle" />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-[var(--rg-err)]/30 bg-[var(--rg-err)]/[0.06] p-4">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-[var(--rg-err)]" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-fg">Unable to load plans</p>
              <p className="mt-0.5 text-xs text-fg-muted">{state.error}</p>
              <button type="button" onClick={retry} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rg-accent)] hover:underline">
                <RotateCw className="size-3.5" aria-hidden="true" /> Try again
              </button>
            </div>
          </div>
        )}

        {state.status === "ready" && state.items.length === 0 && (
          <p className="rounded-2xl border border-line bg-surface-subtle p-4 text-xs text-fg-muted text-center">
            No subscription plans are currently available.
          </p>
        )}

        {state.status === "ready" && state.items.length > 0 && (
          <div role="radiogroup" aria-label="Subscription plan" className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-stretch h-full">
            {state.items.map((p) => {
              const unavailable = p.available === false;
              const selected = selectedPlanId === p.id;
              const isFree = p.id === "free" || p.price?.amount === 0;
              const price = isFree ? "Free" : formatPrice(p.price);
              const isSilver = p.id === "silver";

              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={unavailable}
                  onClick={() => onSelect(p)}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-4.5 text-left transition-all duration-200 h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rg-accent)] ${
                    unavailable
                      ? "cursor-not-allowed border-line bg-surface-subtle opacity-60"
                      : selected
                        ? "border-[var(--rg-accent)] bg-[var(--rg-accent-soft)] shadow-[0_0_0_2px_var(--rg-accent)]"
                        : isSilver
                          ? "border-[var(--rg-accent)]/50 bg-[var(--rg-panel)] shadow-sm hover:border-[var(--rg-accent)] hover:shadow-md"
                          : "border-line bg-[var(--rg-panel)] hover:border-[var(--rg-accent)]/60 hover:shadow-md"
                  }`}
                >
                  {/* Card Header & Badge */}
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base font-bold text-fg tracking-tight">{p.name}</span>
                      {p.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rg-accent-soft)] border border-[var(--rg-accent)]/30 px-2 py-0.5 text-[10px] font-semibold text-[var(--rg-accent)]">
                          <Sparkles className="size-2.5" />
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-fg-muted min-h-[32px]">{p.description}</p>
                  </div>

                  {/* Price Section */}
                  <div className="my-3 border-y border-line/60 py-2.5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold tracking-tight text-fg">{price}</span>
                      {!isFree && p.price?.billingPeriod && (
                        <span className="text-xs text-fg-subtle">/{p.price.billingPeriod}</span>
                      )}
                    </div>
                  </div>

                  {/* Feature Highlights */}
                  {Array.isArray(p.features) && p.features.length > 0 && (
                    <ul className="space-y-2 text-xs text-fg-muted my-auto">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-1.5 leading-snug">
                          <Check className="size-3.5 shrink-0 text-[var(--rg-ok)] mt-0.5" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Action CTA Button pinned at card bottom */}
                  <div className="mt-4 pt-2.5 border-t border-line/50">
                    <div
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                        selected
                          ? "bg-[var(--rg-accent)] text-white shadow-xs"
                          : isSilver
                            ? "bg-[var(--rg-accent)] text-white shadow-xs group-hover:bg-[var(--rg-accent-strong)]"
                            : "bg-surface-subtle text-fg hover:bg-[var(--rg-accent)] hover:text-white"
                      }`}
                    >
                      <span>{selected ? "Selected" : "Choose " + p.name}</span>
                      <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Guarantee Strip matching brand panel footer */}
      <div className="pt-3 border-t border-line/60 flex flex-wrap items-center justify-between gap-2 text-xs text-fg-subtle">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-[var(--rg-ok)]" />
          30-day free trial on Bronze · Cancel anytime
        </span>
        <div className="flex items-center gap-3">
          {accountTypeId === "enterprise" && (
            <Link
              href={routes.enterprise}
              className="inline-flex items-center gap-1 font-semibold text-fg-muted hover:text-[var(--rg-accent)] transition-colors"
            >
              <Headphones className="size-3 text-[var(--rg-accent)]" />
              <span>Need custom licensing? Talk to sales</span>
            </Link>
          )}
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold text-[var(--rg-accent)] hover:underline"
          >
            Change account type
          </button>
        </div>
      </div>
    </div>
  );
}
