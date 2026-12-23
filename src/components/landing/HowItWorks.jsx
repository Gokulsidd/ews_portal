"use client";

import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Steps from "../sections/Steps";
import { howItWorks } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

export default function HowItWorks() {
  const { t } = useI18n();

  const steps = howItWorks.steps.map((step, idx) => {
    const key = `step${idx + 1}`;
    return {
      ...step,
      title: t(`howItWorks.steps.${key}.title`, { defaultValue: step.title }),
      text: t(`howItWorks.steps.${key}.text`, { defaultValue: step.text }),
    };
  });

  return (
    <section className="relative border-t border-line py-20 sm:py-28">
      <Container>
        <SectionHeader
          eyebrow={t("howItWorks.eyebrow", { defaultValue: howItWorks.eyebrow })}
          title={t("howItWorks.title", { defaultValue: howItWorks.title })}
          description="Go from workspace registration to governed document search and AI reporting in minutes."
        />
        <div className="mt-14">
          <Steps steps={steps} />
        </div>
      </Container>
    </section>
  );
}
