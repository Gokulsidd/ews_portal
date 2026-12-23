"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Minus } from "lucide-react";
import Reveal from "../ui/Reveal";
import { comparison, supportCurrencyNote } from "@/config/pricing";
import { routes } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";
import useStore from "@/store/useStore";

const COLLAPSED_GROUPS = 3;
const COLUMN_IDS = ["free", "bronze", "silver", "gold"];

function Cell({ value }) {
  if (value === true) {
    return (
      <span className="mx-auto grid size-5 place-items-center rounded-md bg-accent-soft text-accent">
        <Check className="size-3 stroke-[3]" aria-label="Included" />
      </span>
    );
  }
  if (value === false) {
    return <Minus className="mx-auto size-4 text-fg-subtle/40" aria-label="Not included" />;
  }
  return <span className="text-xs font-semibold leading-snug text-fg">{value}</span>;
}

export default function ComparisonTable() {
  const { t } = useI18n();
  const billingPeriod = useStore((state) => state.billingPeriod);
  const [expanded, setExpanded] = useState(false);
  const { columns, highlightColumn, groups } = comparison;
  const visible = expanded ? groups : groups.slice(0, COLLAPSED_GROUPS);
  const colTint = (i) => (i === highlightColumn ? "bg-accent/[0.04]" : "");

  return (
    <Reveal>
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface-card shadow-xs">
        <table className="w-full min-w-[740px] table-fixed border-collapse text-xs">
          <caption className="sr-only">{comparison.title}</caption>
          <colgroup>
            <col className="w-[34%]" />
            {columns.map((c) => (
              <col key={c} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-line bg-surface">
              <th
                scope="col"
                className="sticky left-0 z-10 bg-surface px-5 py-4 text-left font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle"
              >
                {t("pricing.comparisonEyebrow", { defaultValue: "Capabilities" })}
              </th>
              {columns.map((c, i) => {
                const planId = COLUMN_IDS[i];
                const href =
                  planId === "free"
                    ? `${routes.register}?plan=free`
                    : `${routes.register}?plan=${planId}&billing=${billingPeriod}`;
                return (
                  <th key={c} scope="col" className={`px-3 py-4 text-center ${colTint(i)}`}>
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-fg">
                        {c}
                        {i === highlightColumn && (
                          <span className="rounded-md bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white dark:text-[#051428]">
                            Best
                          </span>
                        )}
                      </span>
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
                      >
                        <span>Select</span>
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((group) => {
              const Icon = group.icon;
              return (
                <Fragment key={group.id}>
                  <tr className="border-b border-line bg-surface/70">
                    <th
                      scope="colgroup"
                      colSpan={columns.length + 1}
                      className="sticky left-0 px-5 pb-2.5 pt-5 text-left"
                    >
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-accent">
                        <Icon className="size-3.5" strokeWidth={2} />
                        {group.name}
                      </span>
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr
                      key={row.label}
                      className="border-b border-line/70 transition-colors hover:bg-surface/40"
                    >
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-surface-card px-5 py-3 text-left font-normal"
                      >
                        <span className="block text-xs font-semibold text-fg">{row.label}</span>
                        {row.desc && (
                          <span className="mt-0.5 block text-[11px] text-fg-subtle">{row.desc}</span>
                        )}
                      </th>
                      {row.values.map((v, i) => (
                        <td
                          key={columns[i]}
                          className={`px-3 py-3 text-center align-middle ${colTint(i)}`}
                        >
                          <Cell value={v} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-xs text-fg-subtle">{supportCurrencyNote}</p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface-card px-4 py-2 text-xs font-semibold text-fg shadow-2xs transition-all hover:border-accent hover:text-accent"
        >
          {expanded ? "Show fewer features" : `Show all ${groups.length} feature groups`}
          <ChevronDown className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      </div>
    </Reveal>
  );
}
