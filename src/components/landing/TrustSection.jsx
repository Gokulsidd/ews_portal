"use client";

import { Building2, FileSearch, Lock, ShieldCheck } from "lucide-react";
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import { trust } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

const METRICS = [
  {
    icon: ShieldCheck,
    value: "99.9%",
    label: "Enterprise Uptime SLA",
    detail: "Cloud or dedicated private tenancy",
  },
  {
    icon: Lock,
    value: "100%",
    label: "Tenant Data Isolation",
    detail: "Zero training on customer documents",
  },
  {
    icon: Building2,
    value: "Entra ID",
    label: "Microsoft 365 SSO",
    detail: "Native work & school federation",
  },
  {
    icon: FileSearch,
    value: "99.4%",
    label: "Bilingual OCR Search",
    detail: "Full-text indexing across scanned files",
  },
];

export default function TrustSection() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="trust-heading" className="border-y border-line bg-surface py-14 sm:py-16">
      <Container>
        <Reveal className="mb-10 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p
              id="trust-heading"
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent"
            >
              {t("trust.eyebrow", { defaultValue: trust.eyebrow })}
            </p>
            <p className="mt-2 text-lg font-bold tracking-tight text-fg sm:text-xl">
              {t("trust.lead", { defaultValue: trust.lead })}{" "}
              <span className="text-accent">
                {t("trust.highlight", { defaultValue: trust.highlight })}
              </span>
            </p>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-fg-muted sm:text-sm">
            Engineered for regulated enterprises, corporate operations, and educational institutions that demand strict folder governance and instant searchability.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {METRICS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="bg-surface-card p-6">
                  <div className="flex items-center justify-between">
                    <dt className="font-mono text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
                      {item.label}
                    </dt>
                    <Icon className="size-4 text-accent" />
                  </div>
                  <dd className="mt-3 text-2xl font-extrabold tracking-tight text-fg tabular-nums sm:text-3xl">
                    {item.value}
                  </dd>
                  <p className="mt-1 text-xs text-fg-muted">{item.detail}</p>
                </div>
              );
            })}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
