"use client";

import { Fragment } from "react";
import { Layers, Shield, Workflow } from "lucide-react";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Reveal from "../ui/Reveal";
import AppIcon from "../ui/AppIcon";
import Logo from "../ui/Logo";
import { apps } from "@/config/apps";
import { platform } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

export default function PlatformOverview() {
  const { t } = useI18n();

  const titleLines = [
    t("platform.titleLine1", { defaultValue: "One workspace." }),
    t("platform.titleLine2", { defaultValue: "Many applications." }),
    t("platform.titleLine3", { defaultValue: "One connected experience." }),
  ];

  return (
    <section id="platform" className="scroll-mt-20 py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeader
              align="left"
              eyebrow={t("platform.eyebrow", { defaultValue: platform.eyebrow })}
              title={titleLines.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && <br className="hidden sm:block" />}
                  {i > 0 && " "}
                  {line}
                </Fragment>
              ))}
              description={t("platform.description", { defaultValue: platform.description })}
            />

            <Reveal delay={100} className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface p-4">
                <Layers className="size-4 text-accent" />
                <p className="mt-2.5 text-sm font-bold text-fg">Single Context Layer</p>
                <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                  Move between documents, email threads, and metadata without switching tabs or re-authenticating.
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface p-4">
                <Shield className="size-4 text-teal" />
                <p className="mt-2.5 text-sm font-bold text-fg">Unified Governance</p>
                <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                  Folder permissions, audit logs, and retention rules follow every file across every XecTec module.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Architectural Hub Diagram */}
          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <div className="bg-arch-grid mask-radial pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

              {/* Central Workspace Hub */}
              <div className="relative flex justify-center">
                <div className="inline-flex items-center gap-3 rounded-xl border border-accent/35 bg-surface-card px-5 py-3 shadow-md">
                  <Logo />
                  <div className="h-4 w-px bg-line" />
                  <span className="font-mono text-[11px] font-semibold text-accent">
                    {t("platform.centralHub", { defaultValue: "Central Workspace Hub" })}
                  </span>
                </div>
              </div>

              {/* Clean orthogonal connectors */}
              <div aria-hidden="true" className="relative mx-auto hidden h-10 w-3/4 sm:block">
                <span className="absolute left-1/2 top-0 h-5 w-px bg-accent/40" />
                <span className="absolute inset-x-0 top-5 h-px bg-line-strong" />
                <span className="absolute left-0 top-5 h-5 w-px bg-line-strong" />
                <span className="absolute left-1/2 top-5 h-5 w-px bg-line-strong" />
                <span className="absolute right-0 top-5 h-5 w-px bg-line-strong" />
              </div>
              <div aria-hidden="true" className="mx-auto h-6 w-px bg-line-strong sm:hidden" />

              <ul className="relative grid gap-3 sm:grid-cols-3">
                {platform.branches.map((key) => (
                  <li key={key}>
                    <div className="studio-card flex items-center gap-2.5 rounded-xl px-3.5 py-3">
                      <AppIcon app={key} size="sm" />
                      <span className="text-xs font-semibold text-fg">
                        {t(`applications.items.${key}.name`, { defaultValue: apps[key].name })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="relative mt-4 flex items-center justify-between rounded-xl border border-dashed border-line-strong bg-surface-card/70 px-4 py-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <Workflow className="size-4 text-teal" />
                  <span className="font-medium text-fg">Modular Partner & Institutional Integrations</span>
                </div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                  IDP · LMS · SSO
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
