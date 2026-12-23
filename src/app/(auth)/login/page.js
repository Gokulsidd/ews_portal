import LoginForm from "@/components/auth/LoginForm";
import { login } from "@/config/auth";

export const metadata = {
  title: "Login",
  description: login.description,
};

export default function LoginPage() {
  return <LoginForm />;
}
