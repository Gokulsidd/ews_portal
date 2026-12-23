import { ArrowRight } from "lucide-react";
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";

export default function CtaPanel({ title, description, primary, secondary, trialReassurance }) {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <Reveal className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[var(--exec-bg)] px-6 py-14 text-center text-white shadow-2xl sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-35"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_top,rgba(76,141,246,0.28)_0%,rgba(45,212,191,0.12)_50%,transparent_72%)] blur-2xl"
          />

          <h2 className="text-balance-safe mx-auto max-w-2xl text-3xl font-extrabold leading-[1.14] tracking-[-0.03em] text-white sm:text-5xl">
            {title}
          </h2>
          {description && (
            <p className="text-balance-safe mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
              {description}
            </p>
          )}
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              {primary && (
                <Button
                  href={primary.href}
                  size="lg"
                  className="bg-white text-[#0b1220] hover:bg-slate-100"
                >
                  {primary.label}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              )}
              {secondary && (
                <Button
                  href={secondary.href}
                  size="lg"
                  className="border border-white/20 bg-white/[0.06] text-white hover:bg-white/[0.12]"
                >
                  {secondary.label}
                </Button>
              )}
            </div>
            {trialReassurance && (
              <p className="font-mono text-[11px] text-slate-400">
                {trialReassurance}
              </p>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
