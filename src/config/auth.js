import { routes } from "./site";

/** Auth page copy, form schemas and validation rules. */

export const validation = {
  passwordMinLength: 8,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phonePattern: /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/,
  messages: {
    required: "This field is required.",
    email: "Enter a valid email address.",
    phone: "Enter a valid phone number (at least 7 digits).",
    passwordLength: (n) => `Use at least ${n} characters.`,
    msAccountRequired: "A Microsoft Account is mandatory to register for XecTec. Please provide a registered Microsoft account.",
    terms: "Please accept the terms to continue.",
  },
};

export const authPanel = {
  title: "One sign-in. Every application.",
  description: "Access Document Workspace, Metadata, Email Preview and more from a single XecTec workspace.",
  apps: ["documents", "metadata", "email"],
  trialNotice: "30-day full access free trial is available exclusively on the Bronze plan.",
  trialPerks: [
    "30-day free trial on Bronze plan",
    "Microsoft 365 & Entra ID integration",
    "No credit card required for trial",
  ],
};

export const login = {
  title: "Welcome back",
  description: "Sign in to your XecTec workspace.",
  ssoLabel: "Sign in with Microsoft",
  divider: "or continue with email",
  fields: [
    { name: "email", label: "Work email", type: "email", autoComplete: "email", placeholder: "you@company.com", required: true },
    { name: "password", label: "Password", type: "password", autoComplete: "current-password", required: true },
  ],
  remember: "Remember me",
  forgot: { label: "Forgot password?", href: routes.forgotPassword },
  submitLabel: "Sign in",
  submittingLabel: "Signing in…",
  footer: { text: "New to XecTec?", link: { label: "Start free trial", href: `${routes.register}?plan=bronze` } },
  devNotice: "Authentication is not connected yet. Sign-in will redirect to the XecTec workspace once enabled.",
};
