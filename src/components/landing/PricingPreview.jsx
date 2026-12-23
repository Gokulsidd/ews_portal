"use client";

import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import { pricingPreview as copy } from "@/config/landing";
import { routes } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";
import useStore from "@/store/useStore";

export default function PricingPreview() {
  const { t } = useI18n();
  const paidPlans = useStore((state) => state.paidPlans);
  const billingPeriod = useStore((state) => state.billingPeriod);
  const setBillingPeriod = useStore((state) => state.setBillingPeriod);
  const isAnnual = billingPeriod === "annual";

  return (
    <section className="border-t border-line bg-surface py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            align="left"
            eyebrow={t("pricingPreview.eyebrow", { defaultValue: copy.eyebrow })}
            title={t("pricingPreview.title", { defaultValue: copy.title })}
            description="Select a plan directly to launch registration—no redundant screens, switch tiers anytime."
          />

          <Reveal className="flex flex-wrap items-center gap-3">
            {/* Synchronized Monthly / Annual Toggle */}
            <div className="inline-flex items-center rounded-xl border border-line-strong bg-surface-card p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => setBillingPeriod("monthly")}
                className={`h-8 rounded-lg px-3.5 text-xs font-semibold transition-all ${
                  !isAnnual ? "bg-fg text-canvas shadow-2xs" : "text-fg-muted hover:text-fg"
                }`}
              >
                {t("pricing.billedMonthly", { defaultValue: "Monthly" })}
              </button>
              <button
                type="button"
                onClick={() => setBillingPeriod("annual")}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-all ${
                  isAnnual ? "bg-fg text-canvas shadow-2xs" : "text-fg-muted hover:text-fg"
                }`}
              >
                <span>{t("pricing.billedAnnually", { defaultValue: "Annual" })}</span>
                <span className="rounded-md bg-success/15 px-1.5 py-0.5 text-[10px] font-bold text-success">
                  -20%
                </span>
              </button>
            </div>

            <Button href={routes.pricing} variant="secondary" size="sm">
              {t("pricingPreview.cta", { defaultValue: copy.cta.label })}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Reveal>
        </div>

        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {(paidPlans || []).map((plan, i) => {
            const displayPrice = isAnnual
              ? plan.pricing?.annual || "$55"
              : plan.pricing?.monthly || "$69";
            const unit = plan.pricing?.unit || "/ seat / month";
            const directHref = `${routes.register}?plan=${plan.id}&billing=${billingPeriod}`;
            const featured = plan.featured;

            return (
              <Reveal as="li" key={plan.id} delay={i * 70}>
                <article
                  className={`relative flex h-full flex-col rounded-2xl border p-6 sm:p-7 transition-all ${
                    featured
                      ? "border-accent/55 bg-surface-card shadow-[0_18px_50px_-20px_rgba(11,87,208,0.28)] ring-1 ring-accent/20"
                      : "border-line bg-surface-card hover:border-line-strong"
                  }`}
                >
                  {featured && (
                    <div className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent" aria-hidden="true" />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold tracking-tight text-fg">{plan.name}</h3>
                    {plan.badge && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[10px] font-semibold ${
                          featured
                            ? "bg-accent text-white dark:text-[#051428]"
                            : "border border-line bg-surface text-fg-muted"
                        }`}
                      >
                        {featured && <Sparkles className="size-2.5" />}
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-xs text-fg-muted">{plan.tagline}</p>

                  <div className="mt-5 flex items-baseline gap-1.5 border-b border-line pb-5 tabular-nums">
                    <span className="text-3xl font-extrabold tracking-tight text-fg">{displayPrice}</span>
                    <span className="text-xs text-fg-subtle">{unit}</span>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5">
                    {(plan.highlights || []).slice(0, 3).map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs leading-relaxed text-fg-muted">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-accent" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-line">
                    <Button
                      href={directHref}
                      variant={featured ? "google" : "secondary"}
                      className="w-full"
                    >
                      {plan.cta?.label || `Choose ${plan.name}`}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-card px-5 py-3.5 text-xs text-fg-muted">
          <span>
            Looking to test XecTec individually? Start with our <strong className="text-fg">Free tier</strong> (up to 2 users, 100 GB storage).
          </span>
          <Link
            href={`${routes.register}?plan=free`}
            className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
          >
            <span>Get started free</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
