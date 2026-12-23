"use client";

import { ArrowRight, Building2, Check, CheckCircle2, Headphones, Sparkles } from "lucide-react";
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import { routes } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";
import useStore from "@/store/useStore";

function PlanCard({ plan, isAnnual, billingPeriod }) {
  const { t, get } = useI18n();
  const featured = plan.featured;

  const getPlanCtaLabel = () => {
    if (plan.id === "enterprise") return t("pricing.contactSales", { defaultValue: plan.cta?.label });
    if (plan.id === "bronze") return t("trial.ctaLabel", { defaultValue: plan.cta?.label });
    return plan.cta?.label || `Choose ${plan.name}`;
  };

  const pricingInfo = plan.pricing
    ? {
        monthly: plan.pricing.monthly,
        annual: plan.pricing.annual,
        unit: plan.pricing.unit || "/ seat / month",
        billingNote: isAnnual
          ? plan.pricing.annualBillingNote || "Billed annually"
          : plan.pricing.monthlyBillingNote || "Billed monthly",
      }
    : {
        bronze: {
          monthly: "$29",
          annual: "$24",
          unit: "/ seat / month",
          billingNote: isAnnual ? "Billed annually ($288/seat)" : "Billed monthly",
        },
        silver: {
          monthly: "$69",
          annual: "$55",
          unit: "/ seat / month",
          billingNote: isAnnual ? "Billed annually ($660/seat)" : "Billed monthly",
        },
        gold: {
          monthly: "$149",
          annual: "$119",
          unit: "/ seat / month",
          billingNote: isAnnual ? "Billed annually ($1,428/seat)" : "Billed monthly",
        },
      }[plan.id] || {
        monthly: "Custom",
        annual: "Custom",
        unit: "",
        billingNote: "",
      };

  const displayPrice = isAnnual ? pricingInfo.annual : pricingInfo.monthly;
  const directRegisterHref = `${routes.register}?plan=${plan.id}&billing=${billingPeriod}`;

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl border p-6 sm:p-7 transition-all duration-200 ${
        featured
          ? "border-accent/60 bg-surface-card shadow-[0_22px_56px_-22px_rgba(11,87,208,0.28)] ring-1 ring-accent/25"
          : "border-line bg-surface-card hover:border-line-strong hover:shadow-md"
      }`}
    >
      {featured && (
        <div className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent" aria-hidden="true" />
      )}

      <header>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-extrabold tracking-tight text-fg">{plan.name}</h3>
            {plan.id === "gold" && <Building2 className="size-4 text-fg-subtle" />}
          </div>
          {plan.badge && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                featured
                  ? "bg-accent text-white dark:text-[#051428]"
                  : "border border-line bg-surface text-fg-muted"
              }`}
            >
              {featured && <Sparkles className="size-3" />}
              {plan.badge}
            </span>
          )}
        </div>
        <p className="mt-2 min-h-[36px] text-xs leading-relaxed text-fg-muted">{plan.tagline}</p>
      </header>

      {/* Pricing Figure */}
      <div className="mt-5 border-b border-line pb-5 tabular-nums">
        <div className="flex items-baseline gap-1.5">
          <span className="text-4xl font-extrabold tracking-tight text-fg">{displayPrice}</span>
          {pricingInfo.unit && (
            <span className="text-xs font-medium text-fg-subtle">{pricingInfo.unit}</span>
          )}
        </div>
        <p className="mt-1 text-[11px] text-fg-subtle">{pricingInfo.billingNote}</p>
      </div>

      {/* CTA Button — Effortless handoff directly to Registration Step 1 */}
      <div className="mt-5">
        <Button
          href={directRegisterHref}
          variant={featured ? "google" : "dark"}
          size="lg"
          className="w-full"
        >
          {getPlanCtaLabel()}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
        {plan.ctaNote && (
          <p className="mt-2 text-center text-[11px] text-fg-subtle">{plan.ctaNote}</p>
        )}
      </div>

      {/* Capacity & Limits Specs */}
      <dl className="mt-5 divide-y divide-line rounded-xl border border-line bg-surface text-xs">
        {(plan.specs || []).map((s) => (
          <div key={s.label} className="flex items-baseline justify-between gap-4 px-3.5 py-2.5">
            <dt className="font-medium text-fg-subtle">{s.label}</dt>
            <dd className="text-right font-semibold text-fg">{s.value}</dd>
          </div>
        ))}
      </dl>

      {/* Highlights checklist */}
      <div className="mt-6 border-t border-line pt-5">
        <p className="mb-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
          {get("pricing.includesLabel", plan.includesLabel)}
        </p>
        <ul className="space-y-2.5">
          {(plan.highlights || []).map((h) => (
            <li key={h} className="flex items-start gap-2.5 text-xs leading-relaxed text-fg-muted">
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-md bg-accent-soft text-accent">
                <Check className="size-2.5 stroke-[3]" />
              </span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function PricingPlans() {
  const { t } = useI18n();
  const billingPeriod = useStore((state) => state.billingPeriod);
  const setBillingPeriod = useStore((state) => state.setBillingPeriod);
  const paidPlans = useStore((state) => state.paidPlans);
  const freePlan = useStore((state) => state.freePlan);
  const isAnnual = billingPeriod === "annual";

  return (
    <div>
      {/* Monthly / Annual Billing Switch + Effortless Guarantee */}
      <div className="mb-10 flex flex-col items-center justify-center gap-3">
        <div className="inline-flex items-center rounded-xl border border-line-strong bg-surface p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setBillingPeriod("monthly")}
            className={`h-9 rounded-lg px-5 text-xs font-semibold transition-all ${
              !isAnnual
                ? "bg-surface-card text-fg shadow-xs border border-line"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            {t("pricing.billedMonthly", { defaultValue: "Monthly billing" })}
          </button>
          <button
            type="button"
            onClick={() => setBillingPeriod("annual")}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-5 text-xs font-semibold transition-all ${
              isAnnual
                ? "bg-surface-card text-fg shadow-xs border border-line"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            <span>{t("pricing.billedAnnually", { defaultValue: "Annual billing" })}</span>
            <span className="rounded-md bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-success">
              {t("pricing.save20", { defaultValue: "Save 20%" })}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-success" />
            {t("pricing.trialNotice", { defaultValue: "30-day free trial on Bronze · No credit card required" })}
          </span>
          <span className="hidden text-line-strong sm:inline">|</span>
          <span>Selected plan carries directly into registration</span>
        </div>
      </div>

      {/* Main 3 Tier Cards */}
      <ul className="grid gap-6 lg:grid-cols-3">
        {(paidPlans || []).map((plan, i) => (
          <Reveal as="li" key={plan.id} delay={i * 70}>
            <PlanCard plan={plan} isAnnual={isAnnual} billingPeriod={billingPeriod} />
          </Reveal>
        ))}
      </ul>

      {/* Paired Free Starter & Custom Enterprise Strips */}
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {freePlan && (
          <Reveal delay={200}>
            <div className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md border border-line-strong bg-surface-card px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fg-muted">
                    {freePlan.name}
                  </span>
                  <h3 className="text-base font-bold tracking-tight text-fg">
                    {freePlan.title}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                  {freePlan.description}
                </p>
                <p className="mt-1 text-[11px] text-fg-subtle">{freePlan.limits}</p>
              </div>
              <Button
                href={`${routes.register}?plan=free`}
                variant="secondary"
                className="shrink-0"
              >
                {freePlan.cta?.label || "Get started free"}
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </Reveal>
        )}

        <Reveal delay={250}>
          <div className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-line bg-[var(--exec-bg)] p-6 text-white sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.08] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6ea4f9]">
                  <Headphones className="size-3" />
                  Enterprise
                </span>
                <h3 className="text-base font-bold tracking-tight text-white">
                  Custom deployment &amp; volume licensing
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Dedicated private cloud, on-premise hosting, custom SLA, and multi-campus institutional rollouts.
              </p>
            </div>
            <Button
              href={`${routes.enterprise}#contact-sales`}
              className="shrink-0 bg-white text-[#0b1220] hover:bg-slate-100"
            >
              Talk to sales
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
