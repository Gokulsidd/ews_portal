import { ArrowRight } from "lucide-react";
import Container from "../ui/Container";
import Button from "../ui/Button";
import { Eyebrow } from "../ui/SectionHeader";

export default function PageHero({
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta,
  children,
  compact = false,
}) {
  return (
    <section
      className={`relative isolate overflow-hidden ${
        compact ? "pb-10 pt-28 sm:pb-12 sm:pt-32" : "pb-16 pt-28 sm:pb-20 sm:pt-36"
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-arch-grid mask-radial absolute inset-0 opacity-75" />
        <div className="absolute left-1/2 top-0 h-[360px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_top,rgba(11,87,208,0.10)_0%,rgba(13,148,136,0.05)_50%,transparent_72%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-canvas" />
      </div>

      <Container className="flex flex-col items-center text-center">
        {eyebrow && <Eyebrow className="hero-in mb-5">{eyebrow}</Eyebrow>}
        <h1
          className={`hero-in text-balance-safe max-w-4xl font-extrabold tracking-[-0.03em] text-fg ${
            compact
              ? "text-3xl leading-[1.15] sm:text-5xl"
              : "text-3xl leading-[1.12] sm:text-5xl md:text-[56px]"
          }`}
          style={{ "--d": "60ms" }}
        >
          {title}
        </h1>
        {description && (
          <p
            className={`hero-in text-balance-safe max-w-2xl leading-relaxed text-fg-muted ${
              compact ? "mt-3.5 text-sm sm:text-base" : "mt-5 text-base sm:text-lg"
            }`}
            style={{ "--d": "120ms" }}
          >
            {description}
          </p>
        )}
        {(primaryCta || secondaryCta) && (
          <div className="hero-in mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={{ "--d": "180ms" }}>
            {primaryCta && (
              <Button href={primaryCta.href} variant="google" size="lg">
                {primaryCta.label}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            )}
            {secondaryCta && (
              <Button href={secondaryCta.href} variant="secondary" size="lg">
                {secondaryCta.label}
              </Button>
            )}
          </div>
        )}
        {children && (
          <div className="hero-in mt-10 w-full" style={{ "--d": "240ms" }}>
            {children}
          </div>
        )}
      </Container>
    </section>
  );
}
