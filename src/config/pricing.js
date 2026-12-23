import {
  FileText, MessageSquare, Search, BarChart3, Sparkles,
  Layers, HardDrive, Headphones, ShieldCheck,
} from "lucide-react";
import { routes } from "./site";

/**
 * Pricing configuration — source: "Features List V1.0.xlsx".
 *
 * Commercial prices are not defined in the source sheet, so plans show
 * capacity/terms instead of a price and route to sales or a trial.
 */

export const pricingHero = {
  eyebrow: "",
  title: "Simple pricing. Scale as you grow.",
  description: "Start free. Upgrade when you need AI, reporting and integrations.",
};

/** Support rates in the source sheet are quoted in Thai Baht, excluding taxes. */
export const supportCurrencyNote = "Support rates in Thai Baht (฿), excluding taxes.";

/* ─────────────────────────── Plans ─────────────────────────── */

/** Entry tier — shown as a compact strip, not a full plan card. */
export const freePlan = {
  id: "free",
  name: "Free",
  title: "Start free",
  description: "Core document management for up to 2 users with 100 GB storage.",
  limits: "OCR search and support not included.",
  cta: { label: "Get started free", href: `${routes.register}?plan=free` },
};

export const paidPlans = [
  {
    id: "bronze",
    name: "Bronze",
    tagline: "For teams collaborating on documents",
    specs: [
      { label: "Users", value: "Minimum 10" },
      { label: "Storage", value: "300 GB" },
      { label: "Support", value: "Remote · 1,000 ฿/hr" },
      { label: "Term", value: "Restricted license" },
    ],
    includesLabel: "Everything in Free, plus",
    highlights: [
      "Document Chat — search, preview and chat with documents",
      "View and send email inside XecTec",
      "Collections, column profiles and document sharing",
      "Reporting dashboards with filters and export",
      "Full-text OCR search",
    ],
    cta: { label: "Start 30-day trial", href: `${routes.register}?plan=bronze` },
    ctaNote: "No credit card required",
  },
  {
    id: "silver",
    name: "Silver",
    featured: true,
    badge: "Recommended",
    tagline: "For departments automating document work",
    specs: [
      { label: "Users", value: "Minimum 7" },
      { label: "Storage", value: "1 TB" },
      { label: "Support", value: "Remote · 3 months free" },
      { label: "Term", value: "3-year minimum" },
    ],
    includesLabel: "Everything in Bronze, plus",
    highlights: [
      "AI document classification",
      "Automatic metadata tagging and auto-filing",
      "Student Pack",
      "Integration with school systems and IDP",
      "School Relationship Manager (partner support)",
    ],
    cta: { label: "Choose Silver", href: `${routes.register}?plan=silver` },
    ctaNote: "Instant setup · Paid subscription",
  },
  {
    id: "gold",
    name: "Gold",
    tagline: "For institutions that need everything",
    specs: [
      { label: "Users", value: "Minimum 5" },
      { label: "Storage", value: "1 – 5 TB" },
      { label: "Support", value: "Remote & onsite · 6 months free" },
      { label: "Term", value: "5-year minimum" },
    ],
    includesLabel: "Everything in Silver, plus",
    highlights: [
      "LMS integration",
      "Knowledge Pack",
      "Public Chat",
      "Onsite technical support",
      "Relationship Manager (partner & product)",
    ],
    cta: { label: "Choose Gold", href: `${routes.register}?plan=gold` },
    ctaNote: "Instant setup · Paid subscription",
  },
];

/** All four tiers in sheet order — used by the comparison table and the register page. */
export const plans = [freePlan, ...paidPlans];

/* ─────────────────────── Comparison table ─────────────────────── */

/** Values ordered [Free, Bronze, Silver, Gold]. true = included, false = not included, string = detail. */
export const comparison = {
  eyebrow: "",
  title: "Compare plans",
  description: "See what's included in each tier.",
  columns: ["Free", "Bronze", "Silver", "Gold"],
  highlightColumn: 2, // Silver
  groups: [
    {
      id: "workspace",
      name: "Document Workspace",
      icon: FileText,
      rows: [
        { label: "Create folders and subfolders", values: [true, true, true, true] },
        { label: "Folder security", desc: "Control who can access each folder", values: [true, true, true, true] },
        { label: "Edit and delete folders", values: [true, true, true, true] },
        { label: "Upload, view and preview files", values: [true, true, true, true] },
        { label: "Edit, delete, copy and paste files", values: [true, true, true, true] },
        { label: "Download files", values: [true, true, true, true] },
        { label: "Download, open and reply to email", values: [true, true, true, true] },
        { label: "Column profiles", desc: "Custom column layouts for document lists", values: [false, true, true, true] },
        { label: "Collections", desc: "Group related documents across folders", values: [false, true, true, true] },
        { label: "Email a file", values: [false, true, true, true] },
        { label: "View email in XecTec", values: [false, true, true, true] },
        { label: "Document share", values: [false, true, true, true] },
      ],
    },
    {
      id: "chat",
      name: "Document Chat",
      icon: MessageSquare,
      rows: [
        { label: "Search documents", values: [false, true, true, true] },
        { label: "Preview documents", values: [false, true, true, true] },
        { label: "Chat with documents", desc: "Ask questions and get answers from file content", values: [false, true, true, true] },
      ],
    },
    {
      id: "search",
      name: "Search",
      icon: Search,
      rows: [
        { label: "Search by name and date", values: [true, true, true, true] },
        { label: "OCR and keyword search", desc: "Search text inside scanned documents", values: [false, true, true, true] },
      ],
    },
    {
      id: "reporting",
      name: "Reporting",
      icon: BarChart3,
      rows: [
        { label: "Named widgets", values: [false, true, true, true] },
        { label: "Multiple dashboards with widget search", values: [false, true, true, true] },
        { label: "Date filters and sorting", values: [false, true, true, true] },
        { label: "Export data", values: [false, true, true, true] },
        { label: "Search across data sets", values: [false, true, true, true] },
        { label: "Faster response", values: [false, true, true, true] },
      ],
    },
    {
      id: "classification",
      name: "Document Classification",
      icon: Sparkles,
      rows: [
        { label: "Context-based document understanding", values: [false, false, true, true] },
        { label: "Automatic metadata tagging", values: [false, false, true, true] },
        { label: "Auto-filing to the correct folder", values: [false, false, true, true] },
      ],
    },
    {
      id: "deliverables",
      name: "Deliverables",
      icon: Layers,
      rows: [
        { label: "Student Pack", values: [false, false, true, true] },
        { label: "Integration with school systems", values: [false, false, true, true] },
        { label: "IDP", values: [false, false, true, true] },
        { label: "LMS", values: [false, false, false, true] },
        { label: "Knowledge Pack", values: [false, false, false, true] },
        { label: "Public Chat", values: [false, false, false, true] },
      ],
    },
    {
      id: "capacity",
      name: "Capacity",
      icon: HardDrive,
      rows: [
        { label: "Users", values: ["Up to 2", "Min. 10", "Min. 7", "Min. 5"] },
        { label: "Storage", values: ["100 GB", "300 GB", "1 TB", "1 – 5 TB"] },
      ],
    },
    {
      id: "support",
      name: "Support",
      icon: Headphones,
      rows: [
        { label: "Support type", values: ["None", "Remote", "Remote", "Remote & onsite"] },
        { label: "Technical support rate", values: ["1,500 ฿/hr", "1,000 ฿/hr", "3 months free, then 1,000 ฿/hr", "6 months free, then 1,000 ฿/hr"] },
        { label: "School Relationship Manager", values: [false, false, "Partner support", "Partner & product"] },
      ],
    },
    {
      id: "terms",
      name: "License",
      icon: ShieldCheck,
      rows: [
        { label: "License terms", values: ["Restricted", "Restricted", "3-year minimum", "5-year minimum"] },
      ],
    },
  ],
};

/* ─────────────────────────── FAQ & CTA ─────────────────────────── */

export const faqs = {
  title: "Frequently asked questions",
  items: [
    {
      q: "Which plan should I choose?",
      a: "Bronze suits teams that need Document Chat, email in XecTec and reporting. Silver adds AI classification, auto-filing and school system integration, and is recommended for schools and departments. Gold adds LMS, Knowledge Pack, Public Chat and onsite support for whole institutions.",
    },
    {
      q: "What does the Free plan include?",
      a: "Free covers core folder and file management, email handling and name/date search for up to 2 users with 100 GB storage. OCR and keyword search are not included, and support is available on request at 1,500 ฿ per hour.",
    },
    {
      q: "What is Document Chat?",
      a: "Document Chat lets you search a document, preview it and ask questions about its content in one view. It is included from Bronze upwards.",
    },
    {
      q: "What does Document Classification do?",
      a: "Available on Silver and Gold, it reads each document's context, applies metadata tags automatically and files it into the correct folder.",
    },
    {
      q: "How is technical support charged?",
      a: "Free: 1,500 ฿/hr. Bronze: 1,000 ฿/hr. Silver: first 3 months free, then 1,000 ฿/hr. Gold: first 6 months free, then 1,000 ฿/hr, with onsite support. Rates exclude taxes.",
    },
    {
      q: "Is there a minimum commitment?",
      a: "Silver requires a minimum 3-year subscription and Gold a minimum 5-year subscription. Free and Bronze are offered under restricted licenses.",
    },
  ],
};

export const pricingCta = {
  title: "Need help choosing?",
  description: "Our team will match a plan to your users, storage and integrations.",
  primary: { label: "Contact sales", href: routes.enterprise },
  secondary: { label: "Start free", href: freePlan.cta.href },
};
