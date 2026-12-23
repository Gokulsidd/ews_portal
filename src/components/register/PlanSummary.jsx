"use client";

import { Layers, Pencil } from "lucide-react";
import { formatPrice } from "@/services/api";

/** Compact selected account type + plan summary. Price is shown only if the API supplied it. */
export default function PlanSummary({ accountTypeName, plan, onChangePlan, onChangeType, disabled }) {
  const isFree = plan.id === "free" || plan.price?.amount === 0;
  const price = isFree ? "Free" : formatPrice(plan.price);
  const period = !isFree ? plan.price?.billingPeriod : null;

  return (
    <section
      aria-label="Selected plan"
      className="flex items-center gap-3 rounded-2xl border border-line bg-[var(--rg-accent-soft)] p-3 sm:p-3.5"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--rg-panel)] text-[var(--rg-accent)] ring-1 ring-line">
        <Layers className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-fg">
          {plan.name}
          <span className="ml-2 rounded-full bg-[var(--rg-panel)] px-2 py-0.5 text-[11px] font-medium text-fg-muted ring-1 ring-line">
            {accountTypeName}
          </span>
        </p>
        {price && (
          <p className="text-xs text-fg-muted">
            <span className="font-semibold text-fg">{price}</span>
            {period ? ` / ${period}` : ""}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-0.5 text-xs sm:flex-row sm:gap-3">
        <button
          type="button"
          onClick={onChangePlan}
          disabled={disabled}
          className="inline-flex min-h-8 items-center gap-1 font-semibold text-[var(--rg-accent)] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--rg-accent)] disabled:opacity-50"
        >
          <Pencil className="size-3" aria-hidden="true" />
          Change plan
        </button>
        <button
          type="button"
          onClick={onChangeType}
          disabled={disabled}
          className="min-h-8 font-medium text-fg-muted hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-[var(--rg-accent)] disabled:opacity-50"
        >
          Change type
        </button>
      </div>
    </section>
  );
}
