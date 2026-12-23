"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";
import Button from "../ui/Button";
import { login, validation } from "@/config/auth";
import { routes } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";

export default function LoginForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!email || !password) {
      setError(validation.messages.required);
      return;
    }

    if (!validation.emailPattern.test(email)) {
      setError(validation.messages.email);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setInfoMessage("Portal authentication preview: In production, this authenticates and redirects to the XecTec Workspace.");
    }, 600);
  };

  const handleSso = () => {
    setInfoMessage("Single Sign-On preview: SSO integration initiates via your corporate identity provider (SAML / OIDC).");
  };

  return (
    <div className="h-full rounded-2xl border border-line bg-surface-card p-6 shadow-sm sm:p-8">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-fg sm:text-2xl">
          {t("auth.loginTitle", { defaultValue: login.title })}
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          {t("auth.loginSubtitle", { defaultValue: login.description })}
        </p>
      </div>

      {/* SSO button */}
      <div className="mt-6">
        <button
          type="button"
          onClick={handleSso}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface text-xs font-semibold text-fg transition-colors hover:border-accent hover:text-accent"
        >
          <Shield className="size-4 text-accent" />
          {login.ssoLabel}
        </button>
      </div>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="font-mono text-[10px] uppercase tracking-wider text-fg-subtle">
          {login.divider}
        </span>
        <div className="h-px flex-1 bg-line" />
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-warn/30 bg-[var(--warn-soft)] p-3 text-xs font-medium text-warn">
          {error}
        </div>
      )}

      {infoMessage && (
        <div className="mb-4 rounded-xl border border-accent/30 bg-accent-soft p-3 text-xs text-fg">
          {infoMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-fg">
            {t("auth.emailLabel", { defaultValue: "Work email" })}
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus:border-accent"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-semibold text-fg">
              {t("auth.passwordLabel", { defaultValue: "Password" })}
            </label>
            {login.forgot.href ? (
              <Link href={login.forgot.href} className="text-xs font-semibold text-accent hover:underline">
                {t("auth.forgotPassword", { defaultValue: login.forgot.label })}
              </Link>
            ) : (
              <span className="text-xs text-fg-subtle">
                {t("auth.forgotPassword", { defaultValue: login.forgot.label })}
              </span>
            )}
          </div>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 text-sm text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus:border-accent"
          />
        </div>

        <div className="flex items-center">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-3.5 rounded border-line-strong accent-accent"
            />
            {login.remember}
          </label>
        </div>

        <Button type="submit" variant="google" size="lg" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? login.submittingLabel : t("auth.signInButton", { defaultValue: login.submitLabel })}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </form>

      {login.devNotice && (
        <p className="mt-5 text-center text-[11px] text-fg-subtle">{login.devNotice}</p>
      )}

      <div className="mt-6 space-y-1.5 border-t border-line pt-4 text-center text-xs text-fg-muted">
        <div>
          {t("auth.dontHaveAccount", { defaultValue: login.footer.text })}{" "}
          <Link href={login.footer.link.href} className="font-semibold text-accent hover:underline">
            {login.footer.link.label}
          </Link>
        </div>
        <div>
          Already registered?{" "}
          <Link href={routes.registerStatus} className="font-semibold text-fg underline hover:text-accent">
            Check registration status
          </Link>
        </div>
      </div>
    </div>
  );
}
