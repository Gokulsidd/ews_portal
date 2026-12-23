import { FileSignature, Mail, Phone, UserRound } from "lucide-react";

/**
 * Effortless 4-Step Registration Flow Definition:
 * Step 1: Workspace & Profile (includes inline Individual / Organization toggle)
 * Step 2: Verify Work Email (Microsoft check + 6-digit OTP)
 * Step 3: Contact Phone (pre-synced dial code + optional/required SMS OTP)
 * Step 4: Review & Terms Acceptance (mandatory full-scroll Terms gate -> Create Account)
 */
const STEP_DEFS = [
  {
    id: "details",
    label: "Workspace",
    icon: UserRound,
    title: "Your workspace",
    text: "Enter your name and workspace details.",
  },
  {
    id: "email",
    label: "Email",
    icon: Mail,
    title: "Verify your email",
    text: "We'll send a 6-digit code to your Microsoft account.",
  },
  {
    id: "phone",
    label: "Phone",
    icon: Phone,
    title: "Contact number",
    text: "Secures your account and admin access.",
    optionalText: "Used for account recovery and onboarding updates.",
  },
  {
    id: "terms",
    label: "Terms",
    icon: FileSignature,
    title: "Terms & Conditions",
    text: "Scroll through the agreement below to create your account.",
  },
];

/** Defaults used until /config.json loads or when a key is missing. */
export const DEFAULT_REGISTRATION_SETTINGS = { phoneRequired: true };

/** Account type that gets an auto-filled company name instead of an editable field. */
export const PERSONAL_ACCOUNT_TYPE = "individual";
export const PERSONAL_COMPANY_NAME = "Personal";

/** Builds the active 4-step list for the current settings. */
export function buildSteps(settings = DEFAULT_REGISTRATION_SETTINGS) {
  return STEP_DEFS.map((s) =>
    s.id === "phone"
      ? { ...s, optional: !settings.phoneRequired, text: settings.phoneRequired ? s.text : s.optionalText }
      : s
  );
}
