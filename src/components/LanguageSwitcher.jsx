"use client";

import { useState, useRef, useEffect } from "react";
import { Globe, Check } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";

export default function LanguageSwitcher({ className = "", compact = false }) {
  const { language, changeLanguage, configs } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const supportedLanguages = configs?.SUPPORTED_LANGUAGES || [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "th", name: "ไทย", flag: "🇹🇭" },
  ];

  const currentLangObj = supportedLanguages.find((l) => l.code === language) || supportedLanguages[0];

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-fg/[0.04] px-3 py-1.5 text-xs font-medium text-fg-muted backdrop-blur-md transition-all hover:border-google-blue/50 hover:bg-fg/[0.08] hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-google-blue"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Select language"
      >
        <Globe className="size-3.5 text-fg-subtle transition-colors group-hover:text-google-blue" />
        <span className="uppercase tracking-wider font-semibold">{compact ? currentLangObj?.code : currentLangObj?.name}</span>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 z-50 mt-2 w-36 origin-top-right rounded-2xl border border-line-strong bg-surface-elevated p-1.5 shadow-2xl backdrop-blur-xl transition-all duration-150 animate-in fade-in zoom-in-95"
        >
          {supportedLanguages.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitem"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    try {
                      const storageKey = configs?.STORAGE_KEY || "ews_preferred_language";
                      localStorage.setItem(storageKey, lang.code);
                      localStorage.setItem(`${storageKey}_user_selected`, "true");
                    } catch {
                      // ignore
                    }
                  }
                  changeLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs transition-colors ${
                  isSelected
                    ? "bg-google-blue/15 font-semibold text-google-blue"
                    : "text-fg-muted hover:bg-fg/[0.06] hover:text-fg"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="text-sm leading-none">{lang.flag || "🌐"}</span>
                  <span>{lang.name}</span>
                </span>
                {isSelected && <Check className="size-3.5 text-google-blue stroke-[2.5]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
