"use client";

import { ArrowRight, CheckCircle2, PlayCircle, ShieldCheck } from "lucide-react";
import Container from "../ui/Container";
import Button from "../ui/Button";
import HeroProductPreview from "./HeroProductPreview";
import { hero } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

export default function Hero() {
  const { t } = useI18n();

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      {/* Crisp Architectural Grid & Subtle Top Horizon */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-arch-grid mask-radial absolute inset-0 opacity-80" />
        <div className="absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_top,rgba(11,87,208,0.12)_0%,rgba(13,148,136,0.06)_45%,transparent_72%)] blur-2xl dark:bg-[radial-gradient(ellipse_at_top,rgba(76,141,246,0.18)_0%,rgba(45,212,191,0.08)_45%,transparent_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-canvas" />
      </div>

      <Container className="flex flex-col items-center text-center">
        {/* Enterprise Eyebrow Pill */}
        <div className="hero-in mb-7 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-card/90 py-1 pl-2 pr-3.5 text-xs font-medium text-fg-muted shadow-2xs backdrop-blur-sm">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
            <ShieldCheck className="size-3" />
            XecTec Suite
          </span>
          <span>
            {t("hero.badgeText", { defaultValue: "Source-Grounded Enterprise Document Workspace" })}
          </span>
        </div>

        {/* Authoritative Headline */}
        <h1
          className="hero-in text-balance-safe max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-6xl lg:text-[68px]"
          style={{ "--d": "70ms" }}
        >
          {t("hero.titleLine1", { defaultValue: "Turn enterprise complexity" })}
          <br />
          <span className="text-gradient-gemini">
            {t("hero.titleAccent", { defaultValue: "into absolute clarity." })}
          </span>
        </h1>

        {/* Sub-headline */}
        <p
          className="hero-in text-balance-safe mt-6 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg"
          style={{ "--d": "140ms" }}
        >
          {t("hero.description", {
            defaultValue:
              "Unify your enterprise documents, spreadsheets, emails, and metadata in one governed workspace—with instant cited AI answers and live reporting.",
          })}
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="hero-in mt-9 flex flex-col items-center gap-5" style={{ "--d": "200ms" }}>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button href={hero.primaryCta.href} variant="google" size="lg">
              {t("hero.primaryCta", { defaultValue: "Start Free 30-Day Trial" })}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
            <Button href="#demo" variant="secondary" size="lg">
              <PlayCircle className="size-4 text-accent" />
              {t("hero.secondaryCta", { defaultValue: "Explore Live Workspace Demo" })}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-fg-muted">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-success" />
              {t("trial.badge", { defaultValue: "Free for 30 days · No credit card required" })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-success" />
              Zero AI training on your data
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-success" />
              Microsoft 365 SSO ready
            </span>
          </div>
        </div>
      </Container>

      {/* Interactive Enterprise Workspace Sandbox */}
      <Container id="demo" className="hero-in relative mt-14 sm:mt-18 scroll-mt-24" style={{ "--d": "280ms" }}>
        <HeroProductPreview />
      </Container>
    </section>
  );
}
