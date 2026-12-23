"use client";

import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import PageHero from "@/components/sections/PageHero";
import CtaPanel from "@/components/sections/CtaPanel";
import Faq from "@/components/sections/Faq";
import PricingPlans from "@/components/pricing/PricingPlans";
import ComparisonTable from "@/components/pricing/ComparisonTable";
import { comparison, faqs, pricingCta, pricingHero } from "@/config/pricing";
import { useI18n } from "@/hooks/useI18n";

export default function PricingContent() {
  const { t } = useI18n();

  return (
    <>
      <PageHero
        compact
        eyebrow="Transparent Enterprise Licensing"
        title={t("pricing.heroTitle", { defaultValue: pricingHero.title })}
        description={t("pricing.heroDescription", { defaultValue: pricingHero.description })}
      />

      <section aria-label="Plans" className="pb-16 sm:pb-24">
        <Container>
          <PricingPlans />
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-20 sm:py-28">
        <Container>
          <SectionHeader
            eyebrow={t("pricing.comparisonEyebrow", { defaultValue: "Feature Matrix" })}
            title={t("pricing.comparisonTitle", { defaultValue: comparison.title })}
            description={t("pricing.comparisonDescription", { defaultValue: comparison.description })}
            className="mb-12"
          />
          <ComparisonTable />
        </Container>
      </section>

      <section className="border-t border-line py-20 sm:py-28">
        <Container className="grid gap-10 lg:grid-cols-[0.95fr_1.65fr] lg:gap-16">
          <SectionHeader
            align="left"
            eyebrow="Licensing FAQ"
            title={t("pricing.faqTitle", { defaultValue: faqs.title })}
            description="Everything you need to know about trials, seat minimums, storage capacity, and support rates."
          />
          <Faq items={faqs.items} />
        </Container>
      </section>

      <CtaPanel {...pricingCta} />
    </>
  );
}
