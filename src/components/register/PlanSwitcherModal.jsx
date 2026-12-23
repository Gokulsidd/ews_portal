"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check, Headphones, Sparkles, X } from "lucide-react";
import { formatPrice } from "@/services/api";
import { routes } from "@/config/site";

/**
 * Instant Plan Switcher Modal — lets users switch between Free, Bronze, Silver, Gold
 * and Monthly/Annual billing from anywhere inside Registration without losing form data.
 */
export default function PlanSwitcherModal({
  open,
  onClose,
  plans = [],
  paidPlansMeta = [],
  selectedPlanId,
  billingPeriod,
  onBillingChange,
  onSelectPlan,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isAnnual = billingPeriod === "annual";

  const getDisplayPrice = (p) => {
    const isFree = p.id === "free" || p.price?.amount === 0;
    if (isFree) return { price: "Free", sub: "Up to 2 users · 100 GB" };
    const meta = paidPlansMeta.find((m) => m.id === p.id);
    if (meta?.pricing) {
      return {
        price: isAnnual ? meta.pricing.annual : meta.pricing.monthly,
        sub: `${meta.pricing.unit || "/ seat / mo"} · ${isAnnual ? "billed annually" : "billed monthly"}`,
      };
    }
    return {
      price: formatPrice(p.price) || "Custom",
      sub: p.price?.billingPeriod ? `/ ${p.price.billingPeriod}` : "",
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-switcher-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-line-strong bg-surface-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-5 py-4 sm:px-6">
          <div>
            <h2 id="plan-switcher-title" className="text-base font-extrabold tracking-tight text-fg sm:text-lg">
              Choose your XecTec plan
            </h2>
            <p className="mt-0.5 text-xs text-fg-muted">
              Switch anytime — your entered details and verifications stay intact.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Monthly / Annual toggle */}
            <div className="inline-flex items-center rounded-xl border border-line-strong bg-surface-card p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => onBillingChange("monthly")}
                className={`h-7 rounded-lg px-2.5 font-semibold transition-colors ${
                  !isAnnual ? "bg-fg text-canvas" : "text-fg-muted hover:text-fg"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => onBillingChange("annual")}
                className={`inline-flex h-7 items-center gap-1 rounded-lg px-2.5 font-semibold transition-colors ${
                  isAnnual ? "bg-fg text-canvas" : "text-fg-muted hover:text-fg"
                }`}
              >
                <span>Annual</span>
                <span className="rounded bg-success/20 px-1 py-0.5 text-[9px] font-bold text-success">
                  -20%
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close plan switcher"
              className="grid size-8 place-items-center rounded-lg border border-line text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* 4-Plan Grid */}
        <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-6 enterprise-scroll">
          <div className="grid gap-3.5 sm:grid-cols-2">
            {plans.map((p) => {
              const selected = p.id === selectedPlanId;
              const unavailable = p.available === false;
              const { price, sub } = getDisplayPrice(p);
              const isRecommended = p.id === "silver";

              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={unavailable}
                  onClick={() => {
                    onSelectPlan(p);
                    onClose();
                  }}
                  className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    unavailable
                      ? "cursor-not-allowed border-line bg-surface-subtle opacity-50"
                      : selected
                        ? "border-accent bg-accent-soft/60 ring-1 ring-accent"
                        : "border-line bg-surface-card hover:border-accent/60 hover:shadow-sm"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-fg">{p.name}</span>
                      <div className="flex items-center gap-1.5">
                        {p.badge && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              isRecommended
                                ? "bg-accent text-white dark:text-[#051428]"
                                : "border border-line bg-surface text-fg-muted"
                            }`}
                          >
                            {isRecommended && <Sparkles className="size-2.5" />}
                            {p.badge}
                          </span>
                        )}
                        {selected && (
                          <span className="grid size-5 place-items-center rounded-full bg-accent text-white dark:text-[#051428]">
                            <Check className="size-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-1 text-xs text-fg-muted">{p.description}</p>

                    <div className="mt-3 flex items-baseline gap-1.5 border-y border-line py-2.5 tabular-nums">
                      <span className="text-2xl font-extrabold text-fg">{price}</span>
                      {sub && <span className="text-[11px] text-fg-subtle">{sub}</span>}
                    </div>

                    {Array.isArray(p.features) && p.features.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-xs text-fg-muted">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-1.5">
                            <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3 text-xs text-fg-muted sm:px-6">
          <span>30-day free trial included on Bronze · No credit card required</span>
          <Link
            href={`${routes.enterprise}#contact-sales`}
            className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
          >
            <Headphones className="size-3.5" />
            <span>Need custom licensing? Talk to sales</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
