"use client";

import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Faq from "../sections/Faq";
import { landingFaqs as copy } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

export default function LandingFaqSection() {
  const { t } = useI18n();

  const items = copy.items.map((item, idx) => {
    const k = `q${idx + 1}`;
    return {
      q: t(`landingFaqs.items.${k}.q`, { defaultValue: item.q }),
      a: t(`landingFaqs.items.${k}.a`, { defaultValue: item.a }),
    };
  });

  return (
    <section className="border-t border-line bg-surface py-20 sm:py-28">
      <Container size="narrow">
        <SectionHeader
          eyebrow={t("landingFaqs.eyebrow", { defaultValue: copy.eyebrow })}
          title={t("landingFaqs.title", { defaultValue: copy.title })}
          description={t("landingFaqs.description", { defaultValue: copy.description })}
          className="mb-12"
        />
        <Faq items={items} />
      </Container>
    </section>
  );
}
