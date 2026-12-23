"use client";

import { ArrowUpRight, CheckCircle2, FolderLock, MailCheck, Sparkles } from "lucide-react";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Reveal from "../ui/Reveal";
import AppIcon from "../ui/AppIcon";
import { apps, availableApps, upcomingApps } from "@/config/apps";
import { applications as copy } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

function MiniPreview({ appKey }) {
  if (appKey === "documents") {
    return (
      <div className="mt-6 rounded-xl border border-line bg-surface p-3.5 text-[11px]">
        <div className="flex items-center justify-between border-b border-line pb-2 text-fg-subtle">
          <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
            <FolderLock className="size-3.5 text-accent" />
            Finance / Q3 Audits
          </span>
          <span className="font-mono text-[10px] text-success">RBAC Active</span>
        </div>
        <div className="mt-2 space-y-1.5 font-mono text-[10px] text-fg-muted">
          <div className="flex items-center justify-between">
            <span className="truncate">Annual_Filing_2026.pdf</span>
            <span className="text-accent">OCR</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="truncate">Board_Minutes_Q3.docx</span>
            <span className="text-fg-subtle">Verified</span>
          </div>
        </div>
      </div>
    );
  }

  if (appKey === "metadata") {
    return (
      <div className="mt-6 rounded-xl border border-line bg-surface p-3.5 text-[11px]">
        <div className="flex items-center gap-1.5 font-semibold text-fg">
          <Sparkles className="size-3.5 text-teal" />
          Auto-Classified Tags
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {["Type: Invoice", "Dept: Finance", "Retention: 7Y", "Confidence: 98%"].map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-line bg-surface-card px-2 py-0.5 font-mono text-[10px] text-fg-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-xl border border-line bg-surface p-3.5 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
          <MailCheck className="size-3.5 text-warn" />
          Linked Email Thread
        </span>
        <span className="font-mono text-[10px] text-fg-subtle">2 attachments</span>
      </div>
      <p className="mt-2 truncate text-xs text-fg-muted">
        Re: Q3 Compliance Sign-Off &amp; Contract Archive
      </p>
      <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-success">
        <CheckCircle2 className="size-3" /> Synced to folder record
      </div>
    </div>
  );
}

export default function ApplicationsSection() {
  const { t } = useI18n();

  return (
    <section id="applications" className="scroll-mt-20 border-t border-line bg-surface py-20 sm:py-28">
      <Container>
        <SectionHeader
          align="left"
          eyebrow={t("applications.eyebrow", { defaultValue: copy.eyebrow })}
          title={t("applications.title", { defaultValue: copy.title })}
          description={t("applications.description", { defaultValue: copy.description })}
        />

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {availableApps.map((key, i) => (
            <Reveal as="li" key={key} delay={i * 70}>
              <article className="studio-card group flex h-full flex-col rounded-2xl p-6 sm:p-7">
                <div className="flex items-start justify-between">
                  <AppIcon app={key} size="lg" />
                  <span className="rounded-md border border-accent/20 bg-accent-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    {t("applications.availableTag", { defaultValue: copy.availableTag })}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-fg group-hover:text-accent transition-colors">
                  {t(`applications.items.${key}.name`, { defaultValue: apps[key].name })}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-fg-muted sm:text-sm">
                  {t(`applications.items.${key}.description`, { defaultValue: apps[key].description })}
                </p>

                <div className="mt-auto">
                  <MiniPreview appKey={key} />
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                    {t("applications.availableCta", { defaultValue: copy.availableCta })}
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>

        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {upcomingApps.map((key, i) => (
            <Reveal as="li" key={key} delay={200 + i * 70}>
              <article className="flex h-full items-center gap-4 rounded-2xl border border-dashed border-line-strong bg-surface-card/60 p-5">
                <AppIcon app={key} size="md" className="opacity-80" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-fg">
                    {t(`applications.items.${key}.name`, {
                      defaultValue: copy.upcomingOverrides[key]?.name ?? apps[key].name,
                    })}
                  </h3>
                  <p className="mt-0.5 text-xs text-fg-muted">
                    {t(`applications.items.${key}.description`, { defaultValue: apps[key].description })}
                  </p>
                </div>
                <span className="shrink-0 rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                  {t("applications.soonLabel", { defaultValue: copy.soonLabel })}
                </span>
              </article>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
