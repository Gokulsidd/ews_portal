import {
  KeyRound, UserCog, ScrollText, Plug, Server, Headset,
  Building, Cloud, Lock,
} from "lucide-react";
import { routes } from "./site";

/** Enterprise page copy. No certifications, customers or statistics are claimed. */

export const enterpriseHero = {
  eyebrow: "XecTec for Enterprise",
  title: "The workspace layer for your entire organization",
  description:
    "Bring every team and every application into one governed, consistent workspace — designed around the scale and requirements of large organizations.",
  primaryCta: { label: "Contact Sales", href: "#contact" },
  secondaryCta: { label: "View Pricing", href: routes.pricing },
};

export const capabilities = {
  eyebrow: "Capabilities",
  title: "Control and consistency at scale",
  description: "The building blocks enterprise IT teams need to roll out a unified workspace.",
  items: [
    { icon: KeyRound, title: "Single sign-on", text: "One sign-in for the workspace and every connected application." },
    { icon: UserCog, title: "Role-based access", text: "Define who can access which applications and content." },
    { icon: ScrollText, title: "Centralized administration", text: "Manage users, applications and settings from one place." },
    { icon: Plug, title: "Application integration", text: "Bring existing enterprise applications into the XecTec workspace." },
    { icon: Server, title: "Flexible deployment", text: "Deployment options aligned with your infrastructure requirements." },
    { icon: Headset, title: "Dedicated support", text: "A dedicated team for onboarding, rollout and ongoing support." },
  ],
};

export const architecture = {
  eyebrow: "Architecture",
  title: "One entry point. Every application behind it.",
  description:
    "Users authenticate once through XecTec and reach each application inside the same workspace shell. New applications plug in without changing how people work.",
  layers: [
    { label: "Users", detail: "Employees, teams, departments" },
    { label: "XecTec Portal", detail: "Sign-in and access" },
    { label: "XecTec Workspace", detail: "Unified application shell" },
    { label: "Applications", detail: "Documents · Metadata · Email · More", apps: ["documents", "metadata", "email", "more"] },
  ],
};

export const deployment = {
  eyebrow: "Deployment",
  title: "Deploy the way your organization requires",
  options: [
    { icon: Cloud, title: "Cloud", text: "Managed XecTec hosting for the fastest path to rollout." },
    { icon: Building, title: "Private", text: "Dedicated environments for organizations with stricter requirements." },
    { icon: Lock, title: "Custom", text: "Discuss bespoke deployment and integration needs with our team." },
  ],
  note: "Availability of deployment options is confirmed during the sales process.",
};

export const rollout = {
  eyebrow: "Rollout",
  title: "From first conversation to full rollout",
  steps: [
    { n: "01", title: "Discover", text: "We map your applications, teams and requirements." },
    { n: "02", title: "Configure", text: "Your workspace, access rules and integrations are set up." },
    { n: "03", title: "Roll out", text: "Teams onboard progressively with dedicated support." },
  ],
};

export const contact = {
  id: "contact",
  eyebrow: "Contact sales",
  title: "Talk to the XecTec team",
  description: "Tell us about your organization and we'll get back to you to discuss your workspace.",
  points: ["Tailored pricing", "Deployment planning", "Integration guidance", "Dedicated onboarding"],
  form: {
    fields: [
      { name: "name", label: "Full name", type: "text", autoComplete: "name", required: true },
      { name: "email", label: "Work email", type: "email", autoComplete: "email", required: true },
      { name: "company", label: "Company", type: "text", autoComplete: "organization", required: true },
      {
        name: "size", label: "Company size", type: "select", required: true,
        options: ["1–50", "51–250", "251–1,000", "1,001–5,000", "5,000+"],
      },
      { name: "message", label: "How can we help?", type: "textarea", required: false },
    ],
    submitLabel: "Send message",
    submittingLabel: "Sending…",
    successTitle: "Thanks — message received",
    successText: "Our team will be in touch shortly.",
    // Shown until a backend is connected.
    devNotice: "Form submission is not connected to a backend yet.",
  },
};
