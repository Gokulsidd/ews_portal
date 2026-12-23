import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/ui/Logo";
import AuthSidePanel from "@/components/auth/AuthSidePanel";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { routes } from "@/config/site";

export default function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen w-full flex-col bg-surface">
      {/* Top navigation */}
      <header className="border-b border-line bg-canvas/95 px-5 py-3.5 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <LanguageSwitcher />
            <Link
              href={routes.home}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-muted transition-colors hover:bg-surface hover:text-fg"
            >
              <ArrowLeft className="size-3.5" />
              Back to overview
            </Link>
          </div>
        </div>
      </header>

      {/* Main auth layout area */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center p-5 sm:p-8">
        <div className="grid w-full gap-8 lg:min-h-[640px] lg:grid-cols-[1.1fr_1fr]">
          <AuthSidePanel />
          <div className="flex items-center justify-center">
            <div className="w-full max-w-md h-full">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
