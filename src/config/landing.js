import {
  Plug, LayoutGrid, Workflow,
  LayoutDashboard, ShieldCheck, Boxes, Layers, Network, Building2,
} from "lucide-react";
import { routes } from "./site";

/** All Landing page copy and mock data. */

export const hero = {
  badge: { label: "XecTec", text: "Enterprise Workspace Suite", href: "#platform" },
  titleLine1: "Every enterprise app.",
  titleAccent: "One workspace.",
  description:
    "XecTec brings your applications, documents, metadata and email into a single, connected workspace — so your teams spend less time switching and more time working.",
  primaryCta: { label: "Start Free Trial", href: `${routes.register}?plan=bronze` },
  secondaryCta: { label: "Explore XecTec", href: "#platform" },
  trialReassurance: "Free 30-day trial · No credit card required",
};

/** Mock data for the hero product visualization (marketing only). */
export const heroPreview = {
  ariaLabel: "Illustration of the XecTec workspace with applications, recent documents and activity",
  workspaceName: "XecTec Workspace",
  searchPlaceholder: "Search workspace",
  greeting: "Good morning",
  sidebarApps: ["documents", "metadata", "email", "share"],
  connectedLabel: "All apps connected",
  recent: [
    { name: "Q3 Vendor Agreement.pdf", app: "documents", meta: "Edited 4m ago", status: "Synced" },
    { name: "Policy Handbook v2.docx", app: "documents", meta: "Edited 1h ago", status: "Review" },
    { name: "Contract metadata schema", app: "metadata", meta: "Updated today", status: "Synced" },
    { name: "RE: Renewal terms", app: "email", meta: "Received 2h ago", status: "Synced" },
  ],
  activity: [
    { text: "Metadata applied", done: true },
    { text: "Document shared", done: false },
    { text: "Email linked to file", done: false },
  ],
  floatingMetadata: { title: "Metadata", subtitle: "3 fields updated", tags: ["Contract", "Finance", "2025"] },
  floatingEmail: { title: "Email Preview", subtitle: "RE: Renewal terms" },
};

export const trust = {
  eyebrow: "Built for modern enterprise workspaces",
  lead: "Enterprise work is spread across too many tools.",
  highlight: "XecTec connects them into one consistent experience",
  rest: " — a single place to sign in, launch applications and keep context as you move between them.",
  pillars: ["Applications", "Documents", "Metadata", "Email", "Workflows"],
};

export const platform = {
  eyebrow: "The platform",
  titleLines: ["One workspace.", "Many applications.", "One connected experience."],
  description:
    "XecTec is the layer that sits above your enterprise applications. Users sign in once and reach every tool through the same consistent workspace — same navigation, same patterns, same context.",
  root: { title: "XecTec", subtitle: "Unified workspace" },
  branches: ["documents", "metadata", "email"],
  otherAppsLabel: "Other apps",
};

export const applications = {
  eyebrow: "Applications",
  title: "Everything your workspace needs",
  description: "Each XecTec application is a focused module that opens inside the same workspace.",
  availableTag: "Core",
  availableCta: "Available in XecTec",
  soonLabel: "Coming Soon",
  upcomingOverrides: { more: { name: "Additional modules" } },
};

export const howItWorks = {
  eyebrow: "How XecTec works",
  title: "Three steps to a connected workspace",
  steps: [
    { n: "01", title: "Connect", icon: Plug, text: "Bring your enterprise applications into one workspace." },
    { n: "02", title: "Access", icon: LayoutGrid, text: "Launch the applications you need from a unified environment." },
    { n: "03", title: "Work", icon: Workflow, text: "Move between applications without losing context." },
  ],
};

export const enterpriseFeatures = {
  eyebrow: "Enterprise",
  title: "Built for the way enterprises work",
  description: "The foundations that let a workspace scale across teams, departments and applications.",
  items: [
    { icon: LayoutDashboard, title: "Unified Workspace", text: "One entry point for every application your teams rely on." },
    { icon: ShieldCheck, title: "Secure Access", text: "A single sign-in flow that governs access across the workspace." },
    { icon: Boxes, title: "Application Ecosystem", text: "Modular applications that plug into the same environment." },
    { icon: Layers, title: "Consistent Experience", text: "Shared navigation and patterns across every module." },
    { icon: Network, title: "Scalable Architecture", text: "Designed to grow as new applications are added." },
    { icon: Building2, title: "Enterprise Ready", text: "Built around how large organizations actually work." },
  ],
};

export const productPreview = {
  eyebrow: "Product",
  title: "A workspace built around your applications.",
  description: "Applications live side by side in one frame. Switch modules, keep your place.",
  ariaLabel:
    "Illustration of the XecTec ecosystem: Document Workspace, Metadata, Email Preview, Document Share and more applications",
  tree: ["documents", "metadata", "email", "share", "more"],
  breadcrumb: ["Document Workspace", "All documents"],
  columns: ["Name", "Type", "Owner"],
  files: [
    { name: "Master Services Agreement", type: "PDF", owner: "Legal" },
    { name: "Procurement Policy 2025", type: "DOCX", owner: "Operations" },
    { name: "Board Pack — Q3", type: "PDF", owner: "Finance" },
    { name: "Supplier Onboarding", type: "XLSX", owner: "Procurement" },
  ],
  metadata: [
    ["Category", "Contract"],
    ["Department", "Legal"],
    ["Status", "Active"],
  ],
  linkedEmail: "RE: Agreement redlines",
};

export const pricingPreview = {
  eyebrow: "Pricing",
  title: "Plans that scale with your workspace",
  cta: { label: "View Pricing", href: routes.pricing },
  cardCta: "See plan details",
};

export const testimonials = {
  eyebrow: "Proven Value",
  title: "Trusted by forward-thinking organizations",
  description: "See how enterprise teams and academic institutions accelerate document workflows with XecTec.",
  items: [
    {
      quote:
        "The Document Chat with verifiable citation anchors cut our audit response time by 75%. Our legal and compliance teams verify contract clauses in seconds instead of digging through filing cabinets.",
      author: "Somchai Prasert",
      role: "Head of Operations & Compliance",
      org: "Bangkok Academic Network",
      metric: "75% Faster Audit Response",
    },
    {
      quote:
        "Automated document classification sorted over 45,000 legacy records into structured folders without manual data entry. It transformed our archival backlog into an active, searchable intelligence hub.",
      author: "Dr. Arisara V.",
      role: "Enterprise Solutions Architect",
      org: "Siam Logistics & Distribution",
      metric: "45k+ Files Auto-Classified",
    },
    {
      quote:
        "The unified reporting dashboard and full-text OCR search mean our staff never lose track of procurement agreements. Moving from fragmented software to one integrated workspace is transformative.",
      author: "Thanawat K.",
      role: "Chief Information Officer",
      org: "Eastern Education Group",
      metric: "99.4% OCR Recognition Rate",
    },
  ],
};

export const landingFaqs = {
  eyebrow: "Questions & Answers",
  title: "Frequently asked questions",
  description: "Everything you need to know about the Enterprise Workspace Suite and free trial.",
  items: [
    {
      q: "What is the 30-day free trial and what does it include?",
      a: "The 30-day free trial gives your team full unrestricted access to the XecTec Document Workspace, Document Chat with AI citations, automated metadata classification, and operations dashboards. No credit card is required to sign up.",
    },
    {
      q: "How does Document Chat ensure answers are accurate?",
      a: "Document Chat is strictly source-grounded. Every factual answer includes clickable inline citation numbers ([1], [2]) that pinpoint the exact page and paragraph in your uploaded files, eliminating hallucinations.",
    },
    {
      q: "Can XecTec integrate with our existing email and storage systems?",
      a: "Yes. XecTec connects with your existing enterprise mail servers, local file repositories, cloud object storage, and institutional LMS platforms with single sign-on (SSO) and role-based access control.",
    },
    {
      q: "What happens after our 30-day free trial expires?",
      a: "At the end of your 30 days, you can choose to upgrade to our Bronze, Silver, or Gold tier depending on your organization's user and storage requirements. Your data and workspace configurations remain intact.",
    },
  ],
};

export const finalCta = {
  title: "Ready to turn complexity into clarity?",
  description: "Join organizations using XecTec to synthesize documents, automate classification, and collaborate with source-grounded precision.",
  primary: { label: "Start Free 30-Day Trial", href: `${routes.register}?plan=bronze` },
  secondary: { label: "Explore Enterprise", href: routes.enterprise },
  trialReassurance: "Full access to all applications and AI tools for 30 days. No credit card required.",
};

