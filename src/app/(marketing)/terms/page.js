import Container from "@/components/ui/Container";
import PageHero from "@/components/sections/PageHero";
import { brand } from "@/config/site";
import { TERMS_DOCUMENT } from "@/config/termsContent";

export const metadata = {
  title: "Terms of Service",
  description: `Master terms of service and acceptable use agreement for ${brand.fullName}.`,
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Legal & Agreements"
        title="Terms of Service"
        description="The agreement governing access, subscriptions, data governance, and platform usage of Enterprise Workspace Suite."
      />

      <section className="border-t border-line py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-8 text-sm leading-relaxed text-fg-muted">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs text-fg-subtle">
                  Effective date: <span className="font-semibold text-fg">{TERMS_DOCUMENT.effectiveDate}</span>
                </p>
                <span className="rounded-md border border-line bg-surface-card px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
                  Version {TERMS_DOCUMENT.version}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-fg-muted">
                {TERMS_DOCUMENT.intro}
              </p>
            </div>

            {TERMS_DOCUMENT.sections.map((sec) => (
              <article key={sec.number} className="space-y-2.5 border-b border-line/70 pb-6 last:border-0">
                <h2 className="text-base font-bold tracking-tight text-fg sm:text-lg">
                  {sec.number}. {sec.heading}
                </h2>
                <p className="text-sm leading-relaxed text-fg-muted">{sec.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
