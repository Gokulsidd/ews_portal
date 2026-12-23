import CustomerConsole from "@/components/control-plane/customer-console";

export const metadata = {
  title: "Customer Console",
  description:
    "Manage your EWS workspaces, live Ed25519 entitlements, team seats, verified domains, and Enterprise SSO.",
};

export default function ConsolePage() {
  return <CustomerConsole />;
}
