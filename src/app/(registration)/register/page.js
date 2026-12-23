import RegisterWizard from "@/components/register/RegisterWizard";

export const metadata = {
  title: "Register",
  description: "Create your XecTec account — choose an account type and plan, verify your email, and get started.",
};

export default function RegisterPage() {
  return <RegisterWizard />;
}
