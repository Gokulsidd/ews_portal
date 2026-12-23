"use client";

import { ArrowLeftRight, Check, FileSearch, Lock, Pencil } from "lucide-react";
import { useRegistration } from "./RegistrationContext";

/**
 * Optimized Left Context Panel (41% width, exact height match with right canvas).
 * Combines a calm Plan Anchor with a live interactive Progress Ledger so users
 * always see their entered details at a glance without cluttering Step 4.
 */
export default function RegistrationBrandPanel({ isOnStatusPage = false }) {
  const { summary } = useRegistration();

  if (isOnStatusPage || !summary?.plan) {
    return (
      <aside className="relative hidden flex-col justify-between border-r border-white/10 bg-[var(--exec-bg)] p-8 text-white lg:flex">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6ea4f9]">
            <FileSearch className="size-3.5" aria-hidden="true" />
            Live Status Lookup
          </span>
          <h2 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-white">
            Check your workspace approval status.
          </h2>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
            Verify your registered email with a 6-digit code to view live provisioning progress and team notes.
          </p>

          <ul className="mt-8 space-y-3 border-t border-white/10 pt-6 text-xs text-slate-300">
            {[
              "OTP-protected status verification",
              "Real-time review & approval updates",
              "Direct access once activated",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="size-3.5 shrink-0 text-[#2dd4bf]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-400">
          <Lock className="size-3.5 shrink-0 text-[#2dd4bf]" aria-hidden="true" />
          <span>256-bit TLS encrypted lookup</span>
        </div>
      </aside>
    );
  }

  const {
    plan,
    accountTypeName,
    priceLabel,
    priceSubLabel,
    billingNote,
    ledger = [],
    currentStep = 0,
    onJumpToStep,
    onOpenPlanSwitcher,
    disabled,
  } = summary;

  return (
    <aside className="relative hidden flex-col justify-between border-r border-white/10 bg-[var(--exec-bg)] p-8 text-white lg:flex">
      {/* Top: Calm Plan Anchor */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            Selected Plan
          </span>
          <button
            type="button"
            disabled={disabled}
            onClick={onOpenPlanSwitcher}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#6ea4f9] transition-colors hover:bg-white/[0.08] disabled:opacity-50"
          >
            <ArrowLeftRight className="size-3" aria-hidden="true" />
            <span>Change</span>
          </button>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            {plan.name}
          </h2>
          <div className="text-right tabular-nums">
            <span className="text-xl font-extrabold text-white">{priceLabel}</span>
            {priceSubLabel && (
              <span className="ml-1 text-[11px] text-slate-400">{priceSubLabel}</span>
            )}
          </div>
        </div>

        <p className="mt-1.5 text-xs text-slate-400">
          {accountTypeName} · {billingNote}
        </p>

        {/* Middle: Live Interactive Progress Ledger */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            Your Progress
          </p>

          <ol className="space-y-3">
            {ledger.map((item, idx) => {
              const isActive = idx === currentStep;
              const isDone = item.done;
              const canJump = item.reachable && !isActive && !disabled;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && onJumpToStep?.(idx)}
                    className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                      isActive
                        ? "bg-white/[0.08] ring-1 ring-[#4c8df6]/45"
                        : canJump
                          ? "hover:bg-white/[0.05] cursor-pointer"
                          : "cursor-default opacity-65"
                    }`}
                  >
                    {/* Step Status Dot */}
                    <span
                      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold transition-colors ${
                        isDone
                          ? "bg-[#2dd4bf] text-[#05201e]"
                          : isActive
                            ? "bg-[#4c8df6] text-white"
                            : "border border-white/20 text-slate-400"
                      }`}
                    >
                      {isDone ? <Check className="size-3 stroke-[3]" aria-hidden="true" /> : idx + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            isActive || isDone ? "text-white" : "text-slate-400"
                          }`}
                        >
                          {item.label}
                        </span>
                        {canJump && isDone && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#6ea4f9] opacity-0 transition-opacity group-hover:opacity-100">
                            <Pencil className="size-2.5" aria-hidden="true" />
                            Edit
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-0.5 truncate text-[11px] ${
                          item.value ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {item.value || item.placeholder}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Bottom: Single Quiet Trust Line */}
      <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-400">
        <Lock className="size-3.5 shrink-0 text-[#2dd4bf]" aria-hidden="true" />
        <span>Microsoft Entra ID ready · 256-bit TLS encrypted</span>
      </div>
    </aside>
  );
}
