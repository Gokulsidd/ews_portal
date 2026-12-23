"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Building2, Headphones, RotateCw, UserRound, ShieldCheck, ExternalLink } from "lucide-react";
import { getAccountTypes } from "@/services/api";
import useStore from "@/store/useStore";
import { routes } from "@/config/site";
import styles from "./register.module.css";

const ICONS = { individual: UserRound, enterprise: Building2 };

/** Step 1 — Account Type Selection with clear navigation to Pricing and Home. */
export default function AccountTypeStep({ selectedId, onSelect }) {
  const storeAccountTypes = useStore((state) => state.accountTypes);
  const [state, setState] = useState(() =>
    storeAccountTypes?.length > 0
      ? { status: "ready", items: storeAccountTypes, error: "" }
      : { status: "loading", items: [], error: "" }
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (storeAccountTypes?.length > 0 && attempt === 0) {
      setState({ status: "ready", items: storeAccountTypes, error: "" });
      return undefined;
    }
    let live = true;
    (async () => {
      const res = await getAccountTypes();
      if (!live) return;
      if (res.ok && Array.isArray(res.data?.data)) {
        setState({ status: "ready", items: res.data.data, error: "" });
      } else {
        setState({ status: "error", items: [], error: res.error?.message || "Account types are unavailable." });
      }
    })();
    return () => {
      live = false;
    };
  }, [attempt, storeAccountTypes]);

  const retry = () => {
    setState({ status: "loading", items: [], error: "" });
    setAttempt((a) => a + 1);
  };

  return (
    <div className={`${styles.stepIn} h-full flex flex-col justify-between min-h-0`}>
      {/* Top Navigation Row: Always lets user navigate back or view pricing */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-2.5 pb-2 border-b border-line/60">
          <Link
            href={routes.pricing}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-[var(--rg-accent)]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Pricing</span>
          </Link>

          <Link
            href={routes.pricing}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--rg-accent)] hover:underline"
          >
            <span>Compare plans</span>
            <ExternalLink className="size-3" />
          </Link>
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">Create your account</h1>
          <p className="mt-1 text-xs text-fg-muted">
            Who will be using XecTec?
          </p>
        </div>
      </div>

      {/* Cards in the middle, evenly filling height */}
      <div className="my-auto py-4 flex-1 flex flex-col justify-center min-h-0" aria-busy={state.status === "loading"}>
        {state.status === "loading" && (
          <div className="grid gap-4 sm:grid-cols-2 h-full" role="status" aria-label="Loading account types">
            {[0, 1].map((i) => (
              <div key={i} className="h-full min-h-[260px] animate-pulse rounded-2xl border border-line bg-surface-subtle" />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-[var(--rg-err)]/30 bg-[var(--rg-err)]/[0.06] p-4">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-[var(--rg-err)]" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-fg">Unable to load account types</p>
              <p className="mt-0.5 text-xs text-fg-muted">{state.error}</p>
              <button type="button" onClick={retry} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rg-accent)] hover:underline">
                <RotateCw className="size-3.5" aria-hidden="true" /> Try again
              </button>
            </div>
          </div>
        )}

        {state.status === "ready" && state.items.length === 0 && (
          <p className="rounded-2xl border border-line bg-surface-subtle p-4 text-xs text-fg-muted text-center">
            Registration is not currently open. Please check back soon.
          </p>
        )}

        {state.status === "ready" && state.items.length > 0 && (
          <div role="radiogroup" aria-label="Account type" className="grid gap-4 sm:grid-cols-2 items-stretch h-full">
            {state.items.map((t) => {
              const Icon = ICONS[t.id] || Building2;
              const disabled = t.enabled === false;
              const selected = selectedId === t.id;
              const isEnterprise = t.id === "enterprise";

              return (
                <div
                  key={t.id}
                  role="radio"
                  aria-checked={selected}
                  tabIndex={disabled ? -1 : 0}
                  onClick={() => !disabled && onSelect(t)}
                  onKeyDown={(e) => {
                    if (!disabled && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onSelect(t);
                    }
                  }}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200 h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rg-accent)] ${
                    disabled
                      ? "cursor-not-allowed border-line bg-surface-subtle opacity-60"
                      : selected
                        ? "cursor-pointer border-[var(--rg-accent)] bg-[var(--rg-accent-soft)] shadow-[0_0_0_2px_var(--rg-accent)]"
                        : "cursor-pointer border-line bg-[var(--rg-panel)] hover:border-[var(--rg-accent)] hover:shadow-lg"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-2xl bg-[var(--rg-accent-soft)] text-[var(--rg-accent)]">
                        <Icon className="size-6" aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center rounded-full bg-[var(--rg-accent-soft)] border border-[var(--rg-accent)]/30 px-2.5 py-1 text-[11px] font-semibold text-[var(--rg-accent)]">
                        {isEnterprise ? "Organization" : "Personal"}
                      </span>
                    </div>

                    <h2 className="mt-5 text-lg font-bold text-fg">{t.name}</h2>
                    <p className="mt-2 text-xs text-fg-muted leading-relaxed">
                      {isEnterprise
                        ? "Register your company or institution and manage team workspaces."
                        : t.description || "Start in minutes with a personal workspace that scales."}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-[var(--rg-accent)] group-hover:underline">
                      <span>Continue as {t.name}</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>

                    {isEnterprise && (
                      <Link
                        href={routes.enterprise}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-fg-muted hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] transition-colors"
                      >
                        <Headphones className="size-3" />
                        <span>Talk to sales</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Footer Note with clear navigation back to Home */}
      <div className="pt-3 border-t border-line/60 flex items-center justify-between text-xs text-fg-subtle">
        <Link
          href={routes.home}
          className="inline-flex items-center gap-1.5 font-medium hover:text-fg transition-colors"
        >
          <ArrowLeft className="size-3" />
          <span>Home</span>
        </Link>
        <span className="flex items-center gap-1 text-[11px]">
          <ShieldCheck className="size-3 text-[var(--rg-ok)]" />
          Encrypted and secure
        </span>
      </div>
    </div>
  );
}
