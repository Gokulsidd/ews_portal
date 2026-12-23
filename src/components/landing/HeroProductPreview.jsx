"use client";

import { useState } from "react";
import {
  FileText,
  Table,
  FileCode,
  BarChart3,
  Download,
  Sparkles,
  ArrowUp,
  Check,
  CheckCircle2,
  Bookmark,
  ShieldCheck,
  Tag,
  Lock,
  Search,
} from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { LogoMark } from "../ui/Logo";

const PRESET_QUERIES = [
  {
    id: "audit",
    label: "Q3 Throughput & Classification",
    question:
      "Synthesize Q3 compliance metrics and document filing throughput. Highlight auto-classification accuracy.",
    lead: "Gross document processing volume reached 1.42M files in Q3 (+24.6% YoY) across all governed enterprise departments.",
    bullets: [
      {
        title: "Auto-Classification",
        text: "94.2% of inbound invoices were tagged with taxonomy metadata automatically.",
        cite: 2,
      },
      {
        title: "Retention & Governance",
        text: "100% compliance across 7-year statutory audit archiving standards.",
        cite: 3,
      },
    ],
    primaryCite: 1,
  },
  {
    id: "compliance",
    label: "Audit Retention Policy",
    question: "Confirm our archival retention benchmark and metadata schema integrity for ISO-27001 audits.",
    lead: "All active document libraries satisfy SOC 2 and ISO-27001 retention benchmarks with automated schema validation.",
    bullets: [
      {
        title: "Schema Integrity",
        text: "100% of indexed records carry validated department, owner, and retention tags.",
        cite: 3,
      },
      {
        title: "Zero Manual Backlog",
        text: "Automated OCR indexing clears scanned PDFs in under 1.8 seconds per document.",
        cite: 1,
      },
    ],
    primaryCite: 3,
  },
];

export default function HeroProductPreview() {
  const { t } = useI18n();
  const [sources, setSources] = useState([
    { id: "s1", name: "Q3_Financial_Audit.pdf", type: "pdf", size: "38 pages", checked: true },
    { id: "s2", name: "Compliance_Policy_2026.docx", type: "doc", size: "84 pages", checked: true },
    { id: "s3", name: "Inbound_Operations.csv", type: "data", size: "14.2k rows", checked: true },
    { id: "s4", name: "Contract_Metadata_Schema.xlsx", type: "sheet", size: "1.2 MB", checked: true },
  ]);

  const [activeQueryId, setActiveQueryId] = useState("audit");
  const [activeCitation, setActiveCitation] = useState(1);
  const [selectedStudioDoc, setSelectedStudioDoc] = useState("briefing");
  const [inputValue, setInputValue] = useState("");
  const [exported, setExported] = useState(false);

  const activeQuery = PRESET_QUERIES.find((q) => q.id === activeQueryId) || PRESET_QUERIES[0];

  const toggleSource = (id) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, checked: !s.checked } : s))
    );
  };

  const selectedCount = sources.filter((s) => s.checked).length;

  const citations = {
    1: {
      source: "Q3_Financial_Audit.pdf",
      page: "Page 14",
      quote:
        "Gross operational document throughput reached 1.42M files in Q3, a 24.6% increase YoY driven by automated metadata pipelines.",
    },
    2: {
      source: "Inbound_Operations.csv",
      page: "Row 8,421",
      quote:
        "Automated document classification tagged 94.2% of invoices without manual clerk intervention.",
    },
    3: {
      source: "Compliance_Policy_2026.docx",
      page: "Section 4.2",
      quote:
        "Archival policies meet SOC 2 and ISO-27001 retention benchmarks with 100% schema integrity checks.",
    },
  };

  const handleExport = () => {
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  return (
    <div className="relative mx-auto max-w-6xl">
      {/* Main Enterprise Workspace Chrome */}
      <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-surface-card shadow-[0_28px_80px_-24px_rgba(15,23,42,0.22)] dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)]">
        {/* Top Application Window Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-fg/15" />
              <span className="size-2.5 rounded-full bg-fg/15" />
              <span className="size-2.5 rounded-full bg-fg/15" />
            </div>
            <div className="h-4 w-px bg-line" />
            <div className="flex items-center gap-2">
              <LogoMark className="size-5" />
              <span className="text-xs font-bold tracking-tight text-fg">
                XecTec Workspace
              </span>
              <span className="hidden rounded-md border border-accent/20 bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent sm:inline-block">
                Document Chat & Reporting
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] font-medium text-fg-muted">
              <span className="size-1.5 rounded-full bg-success" />
              {selectedCount} / {sources.length} sources grounded
            </span>
            <span className="hidden items-center gap-1 rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] text-fg-subtle sm:inline-flex">
              <Lock className="size-3 text-accent" />
              Tenant Isolated
            </span>
          </div>
        </div>

        {/* 3-Panel Enterprise Workspace Grid */}
        <div className="grid grid-cols-1 divide-y divide-line lg:grid-cols-[260px_1fr_300px] lg:divide-x lg:divide-y-0">
          {/* LEFT PANEL: GOVERNED SOURCES */}
          <section className="flex flex-col bg-surface/60 p-4">
            <div className="flex items-center justify-between pb-3">
              <div>
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                  {t("hero.sourceFilesTitle", { defaultValue: "Governed Sources" })}
                </h3>
                <p className="mt-0.5 text-[11px] text-fg-muted">
                  Click files to toggle grounding
                </p>
              </div>
              <Search className="size-3.5 text-fg-subtle" aria-hidden="true" />
            </div>

            <ul className="mt-1 space-y-2">
              {sources.map((src) => {
                const isChecked = src.checked;
                return (
                  <li key={src.id}>
                    <button
                      type="button"
                      onClick={() => toggleSource(src.id)}
                      className={`group flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                        isChecked
                          ? "border-line-strong bg-surface-card shadow-2xs"
                          : "border-line/70 bg-transparent opacity-55 hover:opacity-90"
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition-colors ${
                          isChecked
                            ? "border-accent bg-accent text-white dark:text-[#051428]"
                            : "border-line-strong bg-surface"
                        }`}
                      >
                        {isChecked && <Check className="size-2.5 stroke-[3]" />}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {src.type === "pdf" && <FileText className="size-3.5 shrink-0 text-danger" />}
                          {src.type === "doc" && <FileCode className="size-3.5 shrink-0 text-accent" />}
                          {src.type === "data" && <Table className="size-3.5 shrink-0 text-teal" />}
                          {src.type === "sheet" && <Table className="size-3.5 shrink-0 text-warn" />}
                          <span className="truncate text-xs font-semibold text-fg group-hover:text-accent">
                            {src.name}
                          </span>
                        </div>
                        <span className="mt-0.5 block font-mono text-[10px] text-fg-subtle">
                          {src.size} · Indexed
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-auto pt-4">
              <div className="rounded-xl border border-line bg-surface-card p-3 text-[11px] leading-relaxed text-fg-muted">
                <span className="font-semibold text-fg">Zero-Leakage Guarantee:</span> RBAC folder permissions are enforced on every query and citation.
              </div>
            </div>
          </section>

          {/* CENTER PANEL: INTERACTIVE DOCUMENT CHAT */}
          <section className="flex min-h-[450px] flex-col bg-surface-card p-5">
            {/* Query Preset Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-fg-muted">
                <CheckCircle2 className="size-3.5 text-success" />
                <span>Grounded in {selectedCount} verified files</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_QUERIES.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setActiveQueryId(q.id);
                      setActiveCitation(q.primaryCite);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      activeQueryId === q.id
                        ? "border-accent/35 bg-accent-soft text-accent"
                        : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg"
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation Feed */}
            <div className="flex-1 space-y-4 py-4">
              <div className="flex justify-end">
                <div className="max-w-[88%] rounded-2xl rounded-tr-sm border border-line-strong bg-surface px-4 py-2.5 text-xs leading-relaxed text-fg">
                  {activeQuery.question}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent text-white dark:text-[#051428]">
                  <Sparkles className="size-3.5" />
                </div>

                <div className="flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-line bg-surface/50 p-4 text-xs leading-relaxed text-fg-muted">
                  <p className="text-fg">
                    {activeQuery.lead}{" "}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveCitation(
                          activeCitation === activeQuery.primaryCite ? null : activeQuery.primaryCite
                        )
                      }
                      className="citation-chip"
                      title={`Inspect citation ${activeQuery.primaryCite}`}
                    >
                      [{activeQuery.primaryCite}]
                    </button>
                  </p>

                  <div className="space-y-1.5 border-l-2 border-accent/40 pl-3">
                    {activeQuery.bullets.map((b) => (
                      <p key={b.title}>
                        <strong className="text-fg">{b.title}:</strong> {b.text}{" "}
                        <button
                          type="button"
                          onClick={() => setActiveCitation(activeCitation === b.cite ? null : b.cite)}
                          className="citation-chip"
                          title={`Inspect citation ${b.cite}`}
                        >
                          [{b.cite}]
                        </button>
                      </p>
                    ))}
                  </div>

                  {/* Active Citation Inspector */}
                  {activeCitation && citations[activeCitation] && (
                    <div className="rounded-xl border border-accent/25 bg-accent-soft p-3 text-xs">
                      <div className="flex items-center justify-between gap-2 pb-1">
                        <span className="font-semibold text-accent">
                          Source [{activeCitation}]: {citations[activeCitation].source}
                        </span>
                        <span className="font-mono text-[10px] text-fg-subtle">
                          {citations[activeCitation].page}
                        </span>
                      </div>
                      <p className="italic text-fg-muted">
                        &ldquo;{citations[activeCitation].quote}&rdquo;
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Clean Command Input */}
            <div className="mt-auto pt-2">
              <div className="flex items-center gap-2 rounded-xl border border-line-strong bg-surface px-3.5 py-2 focus-within:border-accent">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t("hero.askPlaceholder", {
                    defaultValue: "Ask a question across your workspace documents...",
                  })}
                  className="flex-1 bg-transparent text-xs text-fg placeholder:text-fg-subtle"
                />
                <button
                  type="button"
                  onClick={() => {
                    setActiveQueryId(activeQueryId === "audit" ? "compliance" : "audit");
                    setInputValue("");
                  }}
                  className="grid size-7 place-items-center rounded-lg bg-accent text-white hover:bg-accent-strong transition-colors dark:text-[#051428]"
                  title="Run sample query"
                >
                  <ArrowUp className="size-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT PANEL: LIVE REPORTING & ACTIONS */}
          <section className="flex flex-col bg-surface/60 p-4">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-1.5">
                <BarChart3 className="size-3.5 text-accent" />
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                  {t("hero.actionStudio", { defaultValue: "Live Reporting" })}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-card px-2.5 py-1 text-[10px] font-semibold text-fg transition-colors hover:border-accent hover:text-accent"
              >
                <Download className="size-3" />
                {exported ? t("hero.dataExported", { defaultValue: "Exported!" }) : t("hero.exportData", { defaultValue: "Export CSV" })}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 tabular-nums">
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="text-[10px] font-medium text-fg-subtle">
                  {t("hero.throughputMetric", { defaultValue: "Files Processed" })}
                </span>
                <p className="mt-1 text-base font-extrabold tracking-tight text-fg">1.42M</p>
                <span className="font-mono text-[10px] font-semibold text-success">+24.6% YoY</span>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="text-[10px] font-medium text-fg-subtle">
                  {t("hero.ocrMetric", { defaultValue: "OCR Accuracy" })}
                </span>
                <p className="mt-1 text-base font-extrabold tracking-tight text-fg">99.4%</p>
                <span className="font-mono text-[10px] font-semibold text-accent">EN + TH</span>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="text-[10px] font-medium text-fg-subtle">
                  {t("hero.classifiedMetric", { defaultValue: "Auto-Classified" })}
                </span>
                <p className="mt-1 text-base font-extrabold tracking-tight text-fg">94.2%</p>
                <span className="font-mono text-[10px] font-semibold text-teal">Automated</span>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="text-[10px] font-medium text-fg-subtle">Audit Readiness</span>
                <p className="mt-1 text-base font-extrabold tracking-tight text-fg">100%</p>
                <span className="font-mono text-[10px] font-semibold text-accent">ISO-27001</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                Workspace Actions
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "briefing", label: t("hero.briefingDoc", { defaultValue: "Briefing Doc" }), icon: Bookmark, desc: "Executive digest" },
                  { id: "metadata", label: t("hero.autoTagging", { defaultValue: "Auto-Tagging" }), icon: Tag, desc: "Apply taxonomy" },
                  { id: "audit", label: t("hero.auditReview", { defaultValue: "Audit Review" }), icon: ShieldCheck, desc: "Check policies" },
                  { id: "export", label: t("hero.exportTable", { defaultValue: "Export Table" }), icon: FileText, desc: "CSV / Excel" },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedStudioDoc === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedStudioDoc(item.id)}
                      className={`rounded-xl border p-2.5 text-left transition-all ${
                        isSelected
                          ? "border-accent/45 bg-accent-soft"
                          : "border-line bg-surface-card hover:border-line-strong"
                      }`}
                    >
                      <Icon className={`size-3.5 ${isSelected ? "text-accent" : "text-fg-muted"}`} />
                      <p className="mt-1.5 text-xs font-semibold text-fg">{item.label}</p>
                      <p className="text-[10px] text-fg-subtle">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
