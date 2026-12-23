"use client";

import CtaPanel from "../sections/CtaPanel";
import { finalCta } from "@/config/landing";
import { useI18n } from "@/hooks/useI18n";

export default function FinalCTA() {
  const { t } = useI18n();

  return (
    <CtaPanel
      title={t("finalCta.title", { defaultValue: finalCta.title })}
      description={t("finalCta.description", { defaultValue: finalCta.description })}
      primary={{
        href: finalCta.primary.href,
        label: t("finalCta.primary", { defaultValue: finalCta.primary.label }),
      }}
      secondary={{
        href: finalCta.secondary.href,
        label: t("finalCta.secondary", { defaultValue: finalCta.secondary.label }),
      }}
      trialReassurance={t("finalCta.trialReassurance", {
        defaultValue: finalCta.trialReassurance,
      })}
    />
  );
}
