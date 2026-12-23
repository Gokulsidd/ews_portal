/**
 * Global site configuration — brand, routes and navigation.
 * Every Portal page reads from here; change values once, update everywhere.
 */

export const brand = {
  name: "XecTec",
  fullName: "Enterprise Workspace Suite",
  tagline: "Every enterprise app. One workspace.",
  description:
    "XecTec brings your enterprise applications, documents, metadata and tools into one connected workspace.",
  themeColor: "#0b1220",
  salesEmail: "sales@example.com",
};

export const routes = {
  home: "/",
  enterprise: "/enterprise",
  pricing: "/pricing",
  login: "/login",
  register: "/register",
  registerStatus: "/register/status",
  signup: "/signup",
  privacy: "/privacy",
  terms: "/terms",
  forgotPassword: null,
};

export const mainNav = [
  { label: "Platform", href: "/#platform", key: "platform" },
  { label: "Enterprise", href: routes.enterprise, key: "enterprise" },
  { label: "Pricing", href: routes.pricing, key: "pricing" },
  { label: "Check Status", href: routes.registerStatus, key: "status" },
];

export const trial = {
  durationDays: 30,
  durationLabel: "30 days",
  periodLabel: "one month",
  badge: "Free 30-day trial · No credit card required",
  shortBadge: "30-day free trial",
  subtext: "Free for 30 days. No credit card required.",
  ctaLabel: "Start Free Trial",
};

export const navActions = {
  login: { label: "Sign In", href: routes.login },
  primary: { label: "Start Free Trial", href: `${routes.register}?plan=bronze` },
};

/** Links with `soon: true` render as disabled labels until the page exists. */
export const footerNav = [
  {
    title: "Product",
    links: [
      { label: "Platform Overview", href: "/#platform" },
      { label: "Enterprise", href: routes.enterprise },
      { label: "Pricing", href: routes.pricing },
      { label: "Check Registration Status", href: routes.registerStatus },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", soon: true },
      { label: "Contact Sales", href: `${routes.enterprise}#contact-sales` },
      { label: "Sign In", href: routes.login },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", soon: true },
      { label: "Security & Trust", href: "/#security" },
      { label: "Support", soon: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: routes.privacy },
      { label: "Terms", href: routes.terms },
    ],
  },
];

export const footer = {
  copyright: `© ${new Date().getFullYear()} ${brand.name}. All rights reserved.`,
  soonLabel: "Soon",
};

/** Builds per-page <title> values consistently. */
export const pageTitle = (title) => (title ? `${title} — ${brand.name}` : `${brand.name} — ${brand.fullName}`);
