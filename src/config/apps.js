import { FileText, Tags, Mail, Share2, LayoutGrid } from "lucide-react";

/**
 * XecTec application catalog. `status: "available" | "soon"`.
 * Contrast-balanced tints for both light and dark modes.
 */
export const apps = {
  documents: {
    name: "Document Workspace",
    short: "Documents",
    icon: FileText,
    status: "available",
    description: "Work with enterprise documents from a unified workspace with folder controls and full-text OCR search.",
    tint: "from-blue-500/15 to-blue-500/5 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  metadata: {
    name: "Metadata & Classification",
    short: "Metadata",
    icon: Tags,
    status: "available",
    description: "Automate document classification, structured tagging, and taxonomy schemas across departments.",
    tint: "from-teal-500/15 to-teal-500/5 text-teal-700 dark:text-teal-300 border-teal-500/20",
  },
  email: {
    name: "Email Preview",
    short: "Email",
    icon: Mail,
    status: "available",
    description: "Access, preview, send, and link enterprise email threads directly inside your workspace.",
    tint: "from-amber-500/15 to-amber-500/5 text-amber-700 dark:text-amber-300 border-amber-500/20",
  },
  share: {
    name: "Document Share",
    short: "Share",
    icon: Share2,
    status: "soon",
    description: "Distribute documents externally with role-based permissions, link expiry, and audit tracking.",
    tint: "from-emerald-500/15 to-emerald-500/5 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  },
  more: {
    name: "More applications",
    short: "More",
    icon: LayoutGrid,
    status: "soon",
    description: "Modular enterprise tools and institutional integrations plug directly into the XecTec hub.",
    tint: "from-slate-500/15 to-slate-500/5 text-slate-600 dark:text-slate-300 border-slate-500/20",
  },
};

export const availableApps = Object.keys(apps).filter((k) => apps[k].status === "available");
export const upcomingApps = Object.keys(apps).filter((k) => apps[k].status === "soon");
