import { brand } from "./site";

/**
 * Single source of truth for EWS Terms & Conditions.
 * Used by both the public /terms page and Registration Step 4's scroll-required legal reader
 * whenever config.json points TERMS.content to "/terms" (or as a fallback).
 */
export const TERMS_DOCUMENT = {
  version: "2026-10",
  effectiveDate: "October 1, 2026",
  title: "Master Terms of Service & Subscription Agreement",
  intro: `These Master Terms of Service ("Terms") govern your access to and use of the ${brand.fullName} (${brand.name}) software platform, document workspace, AI Document Chat, reporting dashboards, and related enterprise services. By completing registration, you confirm that you are authorized to bind yourself or your organization to these Terms.`,
  sections: [
    {
      number: "1",
      heading: "Free Trial & Subscription Licensing",
      body: `Organizations and individuals enrolled in the 30-day Free Trial receive full access to the selected tier's Document Workspace capabilities without requiring upfront payment credentials. Upon trial conclusion, workspaces may continue on Free or transition to Bronze, Silver, or Gold subscriptions subject to applicable seat minimums, billing cadence (monthly or annual), and institutional Master Service Agreements (3-year minimum for Silver; 5-year minimum for Gold).`,
    },
    {
      number: "2",
      heading: "Account Provisioning, Identity & Permitted Use",
      body: `${brand.name} authenticates users through verified Microsoft Work, School, or Personal accounts and supports Microsoft Entra ID federation. You agree to provide accurate registration details, safeguard administrative credentials, configure role-based folder permissions appropriately, and use the platform solely in compliance with applicable institutional, regulatory, and data-protection laws.`,
    },
    {
      number: "3",
      heading: "Customer Data Ownership & Zero AI Training",
      body: `All documents, spreadsheets, emails, extracted OCR indices, metadata taxonomies, and analytical reports uploaded to or generated within your workspace remain the exclusive property of you or your organization. ${brand.name} enforces strict logical tenant isolation and never uses customer documents, prompts, or metadata to train public or third-party artificial intelligence models.`,
    },
    {
      number: "4",
      heading: "Security, Access Governance & Confidentiality",
      body: `We maintain administrative, technical, and physical safeguards designed to protect tenant data against unauthorized access, including TLS encryption in transit, encryption at rest, role-based access control (RBAC), and immutable audit logging. Administrators are responsible for managing internal user roles, external document share links, and institutional retention schedules.`,
    },
    {
      number: "5",
      heading: "Service Availability & Technical Support SLA",
      body: `We commit to maintaining 99.9% monthly uptime availability for cloud-hosted ${brand.name} environments, excluding scheduled maintenance communicated in advance. Technical support scope, response targets, complimentary onboarding periods, and remote or onsite engineering assistance correspond directly to your active subscription tier (Free, Bronze, Silver, or Gold).`,
    },
    {
      number: "6",
      heading: "Intellectual Property Rights",
      body: `All underlying software architecture, search and OCR pipelines, AI grounding workflows, user interfaces, trademarks, and documentation of ${brand.name} remain the sole intellectual property of the service provider and its licensors. No license is granted to reverse-engineer, redistribute, or sublicense the platform outside your authorized tenant scope.`,
    },
    {
      number: "7",
      heading: "Suspension, Termination & Data Portability",
      body: `Either party may terminate a subscription in accordance with the selected plan term or executed Master Service Agreement. Upon termination or non-renewal, tenant administrators are provided a 30-day data export window to retrieve all stored documents, metadata schemas, and reporting exports in standard portable formats prior to secure tenant decommissioning.`,
    },
    {
      number: "8",
      heading: "Limitation of Liability & Legal Notices",
      body: `To the maximum extent permitted by applicable law, neither party shall be liable for indirect, incidental, special, or consequential damages arising from platform use. Official legal notices, compliance inquiries, or data processing addendum requests may be directed to our legal team at ${brand.salesEmail}.`,
    },
  ],
};
