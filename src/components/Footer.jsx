"use client";

import Link from "next/link";
import { ShieldCheck, Lock } from "lucide-react";
import Container from "./ui/Container";
import Logo from "./ui/Logo";
import { brand, footer, footerNav } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";

export default function Footer() {
  const { t } = useI18n();

  const getFooterGroupTitle = (title) => {
    switch (title.toLowerCase()) {
      case "product":
        return t("footer.product", { defaultValue: title });
      case "company":
        return t("footer.company", { defaultValue: title });
      case "resources":
        return t("footer.resources", { defaultValue: title });
      case "legal":
        return t("footer.legal", { defaultValue: title });
      default:
        return title;
    }
  };

  const getFooterLinkLabel = (label) => {
    switch (label.toLowerCase()) {
      case "enterprise":
        return t("nav.enterprise", { defaultValue: label });
      case "pricing":
        return t("nav.pricing", { defaultValue: label });
      default:
        return label;
    }
  };

  return (
    <footer className="border-t border-line bg-surface pb-10 pt-16">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-fg-muted">
              {t("brand.description", { defaultValue: brand.description })}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] font-medium text-fg-muted">
                <ShieldCheck className="size-3 text-success" />
                SOC 2 / ISO-27001
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] font-medium text-fg-muted">
                <Lock className="size-3 text-accent" />
                M365 Entra SSO
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-4">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-fg">
                  {getFooterGroupTitle(group.title)}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.soon ? (
                        <span className="inline-flex items-center gap-2 text-sm text-fg-subtle" title="Coming soon">
                          {getFooterLinkLabel(link.label)}
                          <span className="rounded-md bg-fg/[0.05] border border-line px-1.5 py-px font-mono text-[9px] uppercase tracking-wider">
                            {t("footer.soonLabel", { defaultValue: footer.soonLabel })}
                          </span>
                        </span>
                      ) : (
                        <Link href={link.href} className="text-sm text-fg-muted transition-colors hover:text-accent">
                          {getFooterLinkLabel(link.label)}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t("brand.name", { defaultValue: brand.name })}.{" "}
            {t("footer.copyright", { defaultValue: "All rights reserved." })}
          </p>
          <p className="font-mono text-[11px]">{t("brand.fullName", { defaultValue: brand.fullName })}</p>
        </div>
      </Container>
    </footer>
  );
}
