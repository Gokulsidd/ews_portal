"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  RotateCw,
} from "lucide-react";
import { TERMS_DOCUMENT } from "@/config/termsContent";

const BOTTOM_THRESHOLD_PX = 16;

/**
 * Step 4 — Focused, Full-Scroll Terms & Conditions Gate.
 * Uses `overscroll-contain` to eliminate scroll chaining and strictly gates
 * the agreement checkbox + Create Account button until the user reaches the end.
 */
export default function TermsAcceptance({
  terms,
  status,
  error,
  onRetry,
  accepted,
  onAcceptedChange,
  hasScrolledToBottom,
  onScrollComplete,
}) {
  const scrollRef = useRef(null);
  const termsKey = terms?.version || TERMS_DOCUMENT.version;
  const lastTermsKeyRef = useRef(termsKey);
  const completedRef = useRef(hasScrolledToBottom);

  useEffect(() => {
    completedRef.current = hasScrolledToBottom;
  }, [hasScrolledToBottom]);

  const [progressState, setProgressState] = useState({ key: termsKey, pct: 0 });
  const scrollProgress = hasScrolledToBottom
    ? 100
    : progressState.key === termsKey
      ? progressState.pct
      : 0;

  const rawContent = terms?.content?.trim() || "";
  const isUrlOnly = Boolean(rawContent && /^(https?:\/\/|\/)\S+$/i.test(rawContent));
  const useStructuredDoc = !rawContent || isUrlOnly;
  const externalHref = isUrlOnly ? rawContent : "/terms";

  const evaluateScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;

    // Auto-unlock only if content genuinely fits with no vertical overflow
    if (maxScroll <= 4) {
      setProgressState((prev) =>
        prev.key === termsKey && prev.pct === 100 ? prev : { key: termsKey, pct: 100 }
      );
      if (!completedRef.current) {
        completedRef.current = true;
        onScrollComplete(true);
      }
      return;
    }

    const ratio = Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100)));
    const reachedBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - BOTTOM_THRESHOLD_PX;

    setProgressState((prev) => {
      const basePct = prev.key === termsKey ? prev.pct : 0;
      const nextPct = completedRef.current || reachedBottom ? 100 : Math.max(basePct, ratio);
      if (prev.key === termsKey && prev.pct === nextPct) return prev;
      return { key: termsKey, pct: nextPct };
    });

    if (reachedBottom && !completedRef.current) {
      completedRef.current = true;
      onScrollComplete(true);
    }
  }, [onScrollComplete, termsKey]);

  // Reset scroll viewport ONLY when the terms document version genuinely changes
  useEffect(() => {
    if (lastTermsKeyRef.current !== termsKey) {
      lastTermsKeyRef.current = termsKey;
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    }
  }, [termsKey]);

  // Run a single layout check when terms become ready (handles non-overflowing screens)
  useEffect(() => {
    if (status !== "ready") return undefined;
    const rafId = requestAnimationFrame(() => evaluateScroll());
    return () => cancelAnimationFrame(rafId);
  }, [status, termsKey, evaluateScroll]);

  const checkboxDisabled = status !== "ready" || !hasScrolledToBottom;

  return (
    <div className="space-y-3.5">
      {/* Legal Reader Frame */}
      <div className="overflow-hidden rounded-xl border border-line-strong bg-[var(--rg-field)]">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate text-xs font-bold text-fg">
              {terms?.title || "Terms & Conditions"}
            </h3>
            <span className="shrink-0 rounded border border-line bg-surface-card px-1.5 py-0.5 font-mono text-[10px] font-medium text-fg-subtle">
              v{termsKey}
            </span>
          </div>

          <Link
            href={externalHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[var(--rg-accent)] hover:underline"
          >
            <span>Full page</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Live Reading Progress Hairline */}
        <div className="h-[3px] w-full bg-line" aria-hidden="true">
          <div
            className={`h-full transition-all duration-150 ${
              hasScrolledToBottom ? "bg-[var(--rg-ok)]" : "bg-[var(--rg-accent)]"
            }`}
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {/* Loading */}
        {status === "loading" && (
          <div className="flex h-64 items-center justify-center gap-2 text-xs text-fg-muted" role="status">
            <Loader2 className="size-4 animate-spin text-[var(--rg-accent)]" aria-hidden="true" />
            Loading terms…
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div role="alert" className="flex flex-col items-start gap-2 p-5 text-xs">
            <p className="flex items-center gap-1.5 font-semibold text-[var(--rg-err)]">
              <AlertCircle className="size-4" aria-hidden="true" /> Terms unavailable
            </p>
            <p className="text-fg-muted">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--rg-accent)] hover:underline"
            >
              <RotateCw className="size-3.5" aria-hidden="true" /> Try again
            </button>
          </div>
        )}

        {/* Dedicated Generous Scrollable Reader (overscroll-contain prevents outer page bounce) */}
        {status === "ready" && (
          <div className="relative">
            <div
              ref={scrollRef}
              onScroll={evaluateScroll}
              tabIndex={0}
              role="region"
              aria-label="Terms and Conditions document. Scroll to the bottom to enable agreement."
              className="enterprise-scroll overscroll-contain h-[268px] overflow-y-auto px-4 py-4 text-xs leading-relaxed text-fg-muted focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent sm:h-[296px] sm:px-5"
            >
              {useStructuredDoc ? (
                <div className="space-y-4 pb-2">
                  <p className="text-xs leading-relaxed text-fg-muted">
                    {TERMS_DOCUMENT.intro}
                  </p>

                  {TERMS_DOCUMENT.sections.map((sec) => (
                    <section key={sec.number} className="space-y-1">
                      <h4 className="text-xs font-bold text-fg">
                        {sec.number}. {sec.heading}
                      </h4>
                      <p className="text-xs leading-relaxed text-fg-muted">{sec.body}</p>
                    </section>
                  ))}

                  <p className="border-t border-line pt-3 font-mono text-[10px] text-fg-subtle">
                    End of Terms &amp; Conditions · Effective {TERMS_DOCUMENT.effectiveDate}
                  </p>
                </div>
              ) : (
                <div className="whitespace-pre-wrap pb-2">{rawContent}</div>
              )}
            </div>

            {!hasScrolledToBottom && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[var(--rg-field)] to-transparent"
              />
            )}
          </div>
        )}

        {/* Crisp Reading Status Footer */}
        {status === "ready" && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center justify-between gap-2 border-t px-4 py-2 text-[11px] font-semibold transition-colors ${
              hasScrolledToBottom
                ? "border-[var(--rg-ok)]/25 bg-[var(--success-soft)] text-[var(--rg-ok)]"
                : "border-line bg-surface text-fg-muted"
            }`}
          >
            {hasScrolledToBottom ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Terms reviewed</span>
              </span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <ArrowDown className="size-3.5 shrink-0 text-[var(--rg-accent)]" aria-hidden="true" />
                  <span>Scroll to the bottom to unlock agreement</span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-[var(--rg-accent)]">
                  {scrollProgress}%
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Compact Scroll-Gated Agreement Checkbox */}
      <label
        htmlFor="terms-agree"
        className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 transition-all ${
          checkboxDisabled
            ? "cursor-not-allowed border-line bg-surface/60 opacity-70"
            : accepted
              ? "cursor-pointer border-[var(--rg-ok)]/45 bg-[var(--success-soft)]/50"
              : "cursor-pointer border-[var(--rg-accent)]/40 bg-[var(--rg-accent-soft)]/35"
        }`}
      >
        <input
          id="terms-agree"
          type="checkbox"
          checked={accepted}
          onChange={(e) => onAcceptedChange(e.target.checked)}
          disabled={checkboxDisabled}
          aria-describedby="terms-gate-hint"
          className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-line-strong accent-[var(--rg-accent)] disabled:cursor-not-allowed disabled:opacity-50"
        />
        <span className="text-xs leading-snug text-fg">
          <span className="font-semibold">
            I agree to the{" "}
            <Link
              href="/terms"
              target="_blank"
              onClick={(e) => e.stopPropagation()}
              className="text-[var(--rg-accent)] hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              target="_blank"
              onClick={(e) => e.stopPropagation()}
              className="text-[var(--rg-accent)] hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </span>
          {!hasScrolledToBottom && (
            <span id="terms-gate-hint" className="mt-1 flex items-center gap-1 text-[11px] text-fg-subtle">
              <Lock className="size-3 shrink-0" aria-hidden="true" />
              Scroll through the full terms above to enable registration.
            </span>
          )}
        </span>
      </label>
    </div>
  );
}
