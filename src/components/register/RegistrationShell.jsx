"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileSearch, UserPlus } from "lucide-react";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import RegistrationBrandPanel from "@/components/register/RegistrationBrandPanel";
import styles from "@/components/register/register.module.css";
import { routes } from "@/config/site";
import { RegistrationProvider, useRegistration } from "@/components/register/RegistrationContext";

function RegistrationShellInner({ children }) {
  const { isCompleted } = useRegistration();
  const pathname = usePathname();
  const isOnStatusPage = Boolean(pathname?.includes("/register/status"));

  return (
    <div className={`${styles.scope} flex min-h-screen w-full flex-col bg-surface`}>
      {/* Minimal, distraction-free top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-[1000px] items-center justify-between gap-4">
          <Logo />

          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            {isOnStatusPage ? (
              <Link
                href={routes.register}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface-card px-3 font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface"
              >
                <UserPlus className="size-3.5 text-accent" aria-hidden="true" />
                <span>Create account</span>
              </Link>
            ) : (
              <Link
                href={routes.registerStatus}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface-card px-3 font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface"
              >
                <FileSearch className="size-3.5 text-accent" aria-hidden="true" />
                <span>Check status</span>
              </Link>
            )}

            <Link
              href={routes.login}
              className="inline-flex h-8 items-center rounded-lg px-2.5 font-semibold text-accent transition-colors hover:bg-accent-soft"
            >
              Sign in
            </Link>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      {/* Top-anchored stable container: NEVER unmounts {children} when isCompleted changes */}
      <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col px-4 pt-6 pb-10 sm:px-6 sm:pt-10 sm:pb-14">
        <div
          className={
            isCompleted
              ? "w-full"
              : "grid w-full overflow-hidden rounded-2xl border border-line-strong bg-surface-card shadow-[0_24px_64px_-24px_rgba(15,23,42,0.16)] dark:shadow-[0_28px_72px_-24px_rgba(0,0,0,0.65)] lg:min-h-[590px] lg:grid-cols-[41%_59%]"
          }
        >
          {!isCompleted && (
            <RegistrationBrandPanel key="register-brand-panel" isOnStatusPage={isOnStatusPage} />
          )}
          <div
            key="register-main-content"
            className={isCompleted ? "w-full" : "flex flex-col bg-surface-card"}
          >
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RegistrationShell({ children }) {
  return (
    <RegistrationProvider>
      <RegistrationShellInner>{children}</RegistrationShellInner>
    </RegistrationProvider>
  );
}
