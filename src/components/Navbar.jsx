"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import Container from "./ui/Container";
import Button from "./ui/Button";
import Logo from "./ui/Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import { mainNav, navActions } from "@/config/site";
import { useI18n } from "@/hooks/useI18n";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || open;

  const getNavLinkLabel = (item) => {
    if (item.href === "/enterprise") return t("nav.enterprise", { defaultValue: item.label });
    if (item.href === "/pricing") return t("nav.pricing", { defaultValue: item.label });
    return item.label;
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-200 ${
        solid
          ? "border-line bg-canvas/90 backdrop-blur-xl shadow-[0_1px_0_rgba(15,23,42,0.04)]"
          : "border-transparent bg-canvas/60 backdrop-blur-md"
      }`}
    >
      <Container as="nav" aria-label="Main" className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-10">
          <Logo />
          <ul className="hidden items-center gap-1 md:flex">
            {mainNav.map((item) => {
              const isActive = item.href !== "/#platform" && pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "bg-accent-soft text-accent font-semibold"
                        : "text-fg-muted hover:bg-fg/[0.04] hover:text-fg"
                    }`}
                  >
                    {getNavLinkLabel(item)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <LanguageSwitcher />
          <div className="mx-1 h-4 w-px bg-line" aria-hidden="true" />
          <Button href={navActions.login.href} variant="ghost" size="sm">
            {t("nav.login", { defaultValue: navActions.login.label })}
          </Button>
          <Button href={navActions.primary.href} variant="google" size="sm">
            {t("nav.startTrial", { defaultValue: navActions.primary.label })}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <ThemeToggle compact />
          <LanguageSwitcher compact />
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg border border-line text-fg-muted transition-colors hover:bg-fg/[0.05] hover:text-fg"
            aria-label={open ? t("nav.closeMenu", { defaultValue: "Close menu" }) : t("nav.openMenu", { defaultValue: "Open menu" })}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4rem)] border-t border-line bg-canvas md:hidden"
      >
        <Container className="flex h-full flex-col pb-8 pt-4">
          <ul className="flex flex-col">
            {mainNav.map((item) => (
              <li key={item.href} className="border-b border-line">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-4 text-base font-semibold tracking-tight text-fg"
                >
                  {getNavLinkLabel(item)}
                  <ArrowRight className="size-4 text-fg-subtle" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3">
            <Button href={navActions.primary.href} variant="google" size="lg" onClick={() => setOpen(false)}>
              {t("nav.startTrial", { defaultValue: navActions.primary.label })}
              <ArrowRight className="size-4" />
            </Button>
            <Button href={navActions.login.href} variant="secondary" size="lg" onClick={() => setOpen(false)}>
              {t("nav.login", { defaultValue: navActions.login.label })}
            </Button>
          </div>
        </Container>
      </div>
    </header>
  );
}
