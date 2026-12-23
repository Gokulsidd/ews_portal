import RegistrationShell from "@/components/register/RegistrationShell";

export const metadata = {
  title: "Registration — XecTec",
  description: "Register for your Enterprise Workspace Subscription",
};

/** Full-height, balanced registration shell where branding is displayed during registration and hidden upon completion. */
export default function RegistrationLayout({ children }) {
  return <RegistrationShell>{children}</RegistrationShell>;
}
