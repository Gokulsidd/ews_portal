import Hero from "@/components/landing/Hero";
import TrustSection from "@/components/landing/TrustSection";
import PlatformOverview from "@/components/landing/PlatformOverview";
import ApplicationsSection from "@/components/landing/ApplicationsSection";
import HowItWorks from "@/components/landing/HowItWorks";
import EnterpriseFeatures from "@/components/landing/EnterpriseFeatures";
import ProductPreview from "@/components/landing/ProductPreview";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import PricingPreview from "@/components/landing/PricingPreview";
import LandingFaqSection from "@/components/landing/LandingFaqSection";
import FinalCTA from "@/components/landing/FinalCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustSection />
      <PlatformOverview />
      <ApplicationsSection />
      <HowItWorks />
      <EnterpriseFeatures />
      <ProductPreview />
      <TestimonialsSection />
      <PricingPreview />
      <LandingFaqSection />
      <FinalCTA />
    </>
  );
}
