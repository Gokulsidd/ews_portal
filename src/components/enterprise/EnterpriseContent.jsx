"use client";

import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import PageHero from "@/components/sections/PageHero";
import FeatureGrid from "@/components/sections/FeatureGrid";
import Steps from "@/components/sections/Steps";
import ArchitectureDiagram from "@/components/enterprise/ArchitectureDiagram";
import DeploymentOptions from "@/components/enterprise/DeploymentOptions";
import ContactSalesForm from "@/components/enterprise/ContactSalesForm";
import {
  enterpriseHero,
  capabilities,
  architecture,
  deployment,
  rollout,
  contact,
} from "@/config/enterprise";
import { useI18n } from "@/hooks/useI18n";

export default function EnterpriseContent() {
  const { t } = useI18n();

  return (
    <>
      <PageHero
        eyebrow={t("enterprise.eyebrow", { defaultValue: enterpriseHero.eyebrow })}
        title={t("enterprise.title", { defaultValue: enterpriseHero.title })}
        description={t("enterprise.description", { defaultValue: enterpriseHero.description })}
        primaryCta={{
          ...enterpriseHero.primaryCta,
          label: t("enterprise.contactSales", { defaultValue: enterpriseHero.primaryCta.label }),
        }}
        secondaryCta={enterpriseHero.secondaryCta}
      />

      {/* Capabilities grid */}
      <section className="border-t border-line py-24 sm:py-28">
        <Container>
          <SectionHeader
            eyebrow={capabilities.eyebrow}
            title={capabilities.title}
            description={capabilities.description}
            className="mb-14"
          />
          <FeatureGrid items={capabilities.items} columns={3} />
        </Container>
      </section>

      {/* Architecture section */}
      <section className="border-t border-line py-24 sm:py-28">
        <Container>
          <SectionHeader
            eyebrow={architecture.eyebrow}
            title={architecture.title}
            description={architecture.description}
            className="mb-16"
          />
          <ArchitectureDiagram />
        </Container>
      </section>

      {/* Deployment models */}
      <section className="border-t border-line py-24 sm:py-28">
        <Container>
          <SectionHeader
            eyebrow={deployment.eyebrow}
            title={deployment.title}
            className="mb-14"
          />
          <DeploymentOptions />
        </Container>
      </section>

      {/* Rollout steps */}
      <section className="border-t border-line py-24 sm:py-28">
        <Container>
          <SectionHeader
            eyebrow={rollout.eyebrow}
            title={rollout.title}
            className="mb-16"
          />
          <Steps steps={rollout.steps} />
        </Container>
      </section>

      {/* Contact Sales Form */}
      <section id={contact.id} className="scroll-mt-20 border-t border-line py-24 sm:py-28">
        <Container>
          <ContactSalesForm />
        </Container>
      </section>
    </>
  );
}
