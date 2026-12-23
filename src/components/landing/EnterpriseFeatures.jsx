"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import { enterpriseFeatures as copy } from "@/config/landing";
import { routes } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";

const itemKeys = [
  "unifiedWorkspace",
  "secureAccess",
  "modularEcosystem",
  "consistentExperience",
  "scalableArchitecture",
  "enterpriseReady",
];

export default function EnterpriseFeatures() {
  const { t } = useI18n();

  const items = copy.items.map((item, idx) => {
    const k = itemKeys[idx];
    return {
      ...item,
      title: t(`enterpriseFeatures.items.${k}.title`, { defaultValue: item.title }),
      text: t(`enterpriseFeatures.items.${k}.text`, { defaultValue: item.text }),
    };
  });

  return (
    <section
      id="security"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[var(--exec-bg)] py-20 text-[var(--exec-fg)] sm:py-28"
    >
      {/* Subtle architectural dark grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.55fr] lg:gap-16">
          <div className="flex flex-col justify-between lg:sticky lg:top-28 lg:self-start">
            <div>
              <SectionHeader
                align="left"
                dark
                eyebrow={t("enterpriseFeatures.eyebrow", { defaultValue: copy.eyebrow })}
                title={t("enterpriseFeatures.title", { defaultValue: copy.title })}
                description={t("enterpriseFeatures.description", { defaultValue: copy.description })}
              />

              <ul className="mt-7 space-y-2.5 text-xs text-slate-300">
                {[
                  "Microsoft Entra ID & SAML / OIDC Single Sign-On",
                  "Dedicated cloud, private cloud, or on-premise deployment",
                  "Zero public AI model training on tenant documents",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-4 shrink-0 text-[#2dd4bf]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Button
                  href={routes.enterprise}
                  className="bg-white text-[#0b1220] hover:bg-slate-100"
                >
                  Explore Enterprise Architecture
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </div>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map(({ icon: Icon, title, text }, i) => (
              <Reveal
                as="li"
                key={title}
                delay={(i % 2) * 70}
                className="group rounded-2xl border border-white/10 bg-[var(--exec-surface)] p-6 transition-all hover:border-[#4c8df6]/50"
              >
                <div className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[#6ea4f9] transition-colors group-hover:bg-[#4c8df6]/20">
                  <Icon className="size-4.5" strokeWidth={1.85} />
                </div>
                <h3 className="mt-5 text-base font-bold tracking-tight text-white">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {text}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
