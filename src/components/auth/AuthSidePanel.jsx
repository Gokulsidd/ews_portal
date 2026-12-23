import { Check, Lock, ShieldCheck } from "lucide-react";
import AppIcon, { apps } from "../ui/AppIcon";
import { authPanel } from "@/config/auth";

export default function AuthSidePanel() {
  return (
    <div className="relative hidden h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[var(--exec-bg)] p-9 text-white shadow-lg lg:flex">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <div className="relative max-w-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6ea4f9]">
          <ShieldCheck className="size-3" />
          Enterprise Identity
        </span>

        <h2 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-white">
          {authPanel.title}
        </h2>
        <p className="mt-3 text-xs leading-relaxed text-slate-300">
          {authPanel.description}
        </p>

        <div className="mt-6 space-y-2">
          {authPanel.apps.map((appKey) => (
            <div
              key={appKey}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--exec-surface)] px-3.5 py-2.5 text-xs text-white"
            >
              <AppIcon app={appKey} size="xs" />
              <span className="font-semibold">{apps[appKey]?.name}</span>
            </div>
          ))}
        </div>

        {authPanel.trialPerks && (
          <div className="mt-6 space-y-2 rounded-xl border border-white/10 bg-[var(--exec-surface)] p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2dd4bf]">
              Bronze 30-Day Trial Includes
            </p>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {authPanel.trialPerks.map((perk) => (
                <li key={perk} className="flex items-center gap-2 text-[11px]">
                  <Check className="size-3.5 shrink-0 text-[#2dd4bf]" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="relative flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400">
        <Lock className="size-3.5 text-[#2dd4bf]" />
        <span>SAML, OIDC &amp; Microsoft Entra ID ready</span>
      </div>
    </div>
  );
}
