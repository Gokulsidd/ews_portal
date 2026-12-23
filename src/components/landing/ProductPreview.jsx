"use client";

import { useState } from "react";
import { Building2, ChevronRight, FileText, GraduationCap, Scale, Search, ShieldCheck } from "lucide-react";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Reveal from "../ui/Reveal";
import AppIcon from "../ui/AppIcon";
import { apps } from "@/config/apps";
import { productPreview as p } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

const USE_CASES = [
  {
    id: "legal",
    label: "Legal & Compliance",
    icon: Scale,
    folder: "Governance / Master Agreements",
    files: [
      { name: "MSA_Enterprise_2026_Signed.pdf", type: "PDF · OCR", owner: "Legal Counsel", tag: "7Y Retention" },
      { name: "ISO_27001_Control_Matrix.xlsx", type: "XLSX", owner: "InfoSec", tag: "Verified" },
      { name: "Data_Processing_Addendum.docx", type: "DOCX", owner: "Privacy Office", tag: "Approved" },
      { name: "Vendor_Audit_Log_Q3.csv", type: "CSV", owner: "Compliance", tag: "Archived" },
    ],
    metadata: [
      ["Classification", "Confidential · Legal"],
      ["Retention Rule", "7 Years Statutory"],
      ["Access Policy", "RBAC · Legal & Exec"],
      ["OCR Status", "Indexed (EN / TH)"],
    ],
    linkedEmail: "Re: Final Counsel Sign-off — 2026 MSA & DPA",
  },
  {
    id: "finance",
    label: "Finance & Operations",
    icon: Building2,
    folder: "Finance / Q3 Audits & Payables",
    files: [
      { name: "Q3_Consolidated_Audit.pdf", type: "PDF · OCR", owner: "Controller", tag: "Auto-Filed" },
      { name: "Inbound_Vendor_Invoices.csv", type: "CSV", owner: "AP Pipeline", tag: "94.2% Auto" },
      { name: "CapEx_Approval_Board.docx", type: "DOCX", owner: "CFO Office", tag: "Signed" },
      { name: "Regional_Tax_Schedule.xlsx", type: "XLSX", owner: "Tax Ops", tag: "Verified" },
    ],
    metadata: [
      ["Classification", "Financial · Audit"],
      ["Auto-Filing", "Enabled (AI Tagging)"],
      ["Reporting Widget", "Q3 Throughput Synced"],
      ["Export Format", "CSV / Excel Ready"],
    ],
    linkedEmail: "Fwd: Q3 Variance Summary & Audit Pack Attached",
  },
  {
    id: "education",
    label: "Schools & Institutions",
    icon: GraduationCap,
    folder: "Registrar / Academic Records",
    files: [
      { name: "Student_Enrollment_Pack_2026.pdf", type: "PDF · OCR", owner: "Registrar", tag: "Student Pack" },
      { name: "Curriculum_LMS_Export.xlsx", type: "XLSX", owner: "Academic Dean", tag: "LMS Sync" },
      { name: "Faculty_Credential_Audit.docx", type: "DOCX", owner: "HR Office", tag: "Verified" },
      { name: "Campus_Policy_Handbook.pdf", type: "PDF · OCR", owner: "Admin", tag: "Public Chat" },
    ],
    metadata: [
      ["Integration", "School Systems & IDP"],
      ["Pack Active", "Student & Knowledge Pack"],
      ["Access Control", "Department + Faculty"],
      ["Support Tier", "Relationship Manager"],
    ],
    linkedEmail: "Term 2 Onboarding: Registrar Document Sync Ready",
  },
];

const rowGrid = "grid grid-cols-[1fr_auto] gap-4 sm:grid-cols-[1fr_92px_110px_88px]";

export default function ProductPreview() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("legal");
  const current = USE_CASES.find((u) => u.id === activeTab) || USE_CASES[0];

  return (
    <section className="relative overflow-hidden border-t border-line py-20 sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            align="left"
            eyebrow={t("productPreview.eyebrow", { defaultValue: p.eyebrow })}
            title={t("productPreview.title", { defaultValue: "Built for real enterprise workflows" })}
            description={t("productPreview.description", { defaultValue: p.description })}
          />

          {/* Interactive Role Switcher */}
          <Reveal className="flex flex-wrap gap-2">
            {USE_CASES.map((tab) => {
              const Icon = tab.icon;
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "border-accent bg-accent text-white shadow-sm dark:text-[#051428]"
                      : "border-line-strong bg-surface-card text-fg-muted hover:border-fg/25 hover:text-fg"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </Reveal>
        </div>

        <Reveal delay={100} className="mt-10">
          <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface-card shadow-lg">
            <div className="grid lg:grid-cols-[1fr_290px]">
              {/* Governed Document Table */}
              <div className="min-w-0 p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-fg-subtle">
                    <span className="font-medium">
                      {t("applications.items.documents.name", { defaultValue: "Document Workspace" })}
                    </span>
                    <ChevronRight className="size-3.5" />
                    <span className="font-semibold text-fg">{current.folder}</span>
                  </div>
                  <div className="hidden h-8 w-52 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-[11px] text-fg-subtle sm:flex">
                    <Search className="size-3.5" />
                    <span>OCR &amp; metadata filter...</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-line bg-surface-card">
                  <div
                    className={`${rowGrid} border-b border-line bg-surface px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fg-subtle`}
                  >
                    <span>{t("productPreview.columns.name", { defaultValue: "Name" })}</span>
                    <span className="hidden sm:block">{t("productPreview.columns.type", { defaultValue: "Format" })}</span>
                    <span>{t("productPreview.columns.owner", { defaultValue: "Owner" })}</span>
                    <span className="hidden text-right sm:block">Status</span>
                  </div>
                  {current.files.map((f, i) => (
                    <div
                      key={f.name}
                      className={`${rowGrid} items-center border-b border-line/60 px-4 py-3 text-xs last:border-0 transition-colors hover:bg-surface/60 ${
                        i === 0 ? "bg-accent-soft/50" : ""
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <FileText className={`size-4 shrink-0 ${i === 0 ? "text-accent" : "text-fg-subtle"}`} />
                        <span className="truncate font-semibold text-fg">{f.name}</span>
                      </span>
                      <span className="hidden font-mono text-[10px] text-fg-subtle sm:block">{f.type}</span>
                      <span className="truncate text-fg-muted">{f.owner}</span>
                      <span className="hidden text-right sm:block">
                        <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[10px] font-medium text-fg-muted">
                          {f.tag}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Inspector Rail */}
              <div className="border-t border-line bg-surface/70 p-5 lg:border-l lg:border-t-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AppIcon app="metadata" size="xs" />
                    <p className="text-xs font-bold text-fg">
                      {t("applications.items.metadata.name", { defaultValue: apps.metadata.name })}
                    </p>
                  </div>
                  <ShieldCheck className="size-4 text-success" />
                </div>

                <dl className="mt-4 divide-y divide-line text-xs">
                  {current.metadata.map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-fg-subtle">{k}</dt>
                      <dd className="text-right font-semibold text-fg">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 rounded-xl border border-line bg-surface-card p-3.5">
                  <div className="flex items-center gap-2">
                    <AppIcon app="email" size="xs" />
                    <p className="text-xs font-bold text-fg">
                      {t("applications.items.email.name", { defaultValue: apps.email.name })}
                    </p>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-fg-muted">{current.linkedEmail}</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
