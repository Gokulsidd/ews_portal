import PlgSignupFlow from "@/components/control-plane/plg-signup-flow";

export const metadata = {
  title: "Launch Workspace — Self-Serve Signup",
  description:
    "Launch your residency-pinned XecTec EWS workspace with verified email, live multi-currency pricing, and instant provisioning.",
};

export default function SignupPage() {
  return <PlgSignupFlow />;
}
