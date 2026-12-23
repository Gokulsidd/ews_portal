import Reveal from "../ui/Reveal";
import AppIcon, { apps } from "../ui/AppIcon";
import { LogoMark } from "../ui/Logo";
import { architecture } from "@/config/enterprise";

export default function ArchitectureDiagram() {
  return (
    <Reveal className="relative mx-auto max-w-4xl">
      <div className="flex flex-col items-center gap-4">
        {/* Layer 1: Users */}
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface-card p-5 text-center shadow-2xs">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
            {architecture.layers[0].label}
          </p>
          <p className="mt-1.5 text-sm font-bold text-fg">
            {architecture.layers[0].detail}
          </p>
        </div>

        <div aria-hidden="true" className="h-6 w-px bg-accent/40" />

        {/* Layer 2: XecTec Portal (Auth & Governance) */}
        <div className="flex w-full max-w-lg items-center justify-between gap-4 rounded-2xl border border-line-strong bg-surface-card px-5 py-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-surface p-1">
              <LogoMark className="size-5" />
            </span>
            <div className="text-left">
              <p className="text-sm font-bold text-fg">{architecture.layers[1].label}</p>
              <p className="text-xs text-fg-muted">{architecture.layers[1].detail}</p>
            </div>
          </div>
          <span className="shrink-0 rounded-md border border-accent/25 bg-accent-soft px-2.5 py-1 font-mono text-[10px] font-semibold text-accent">
            SAML · OIDC · Entra
          </span>
        </div>

        <div aria-hidden="true" className="h-6 w-px bg-accent/40" />

        {/* Layer 3: EWS Workspace */}
        <div className="w-full max-w-2xl rounded-2xl border border-accent/40 bg-surface-card p-6 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-accent" />
              <p className="text-sm font-bold text-fg">{architecture.layers[2].label}</p>
            </div>
            <p className="text-xs text-fg-muted">{architecture.layers[2].detail}</p>
          </div>

          <div className="mt-4">
            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
              Connected Enterprise Modules
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {architecture.layers[3].apps.map((appKey) => (
                <div
                  key={appKey}
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-surface p-2.5 text-xs transition-colors hover:border-accent/40"
                >
                  <AppIcon app={appKey} size="xs" />
                  <span className="truncate font-semibold text-fg">
                    {apps[appKey]?.short || apps[appKey]?.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
