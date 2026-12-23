import PricingContent from "@/components/pricing/PricingContent";
import { pricingHero } from "@/config/pricing";

export const metadata = {
  title: "Pricing",
  description: pricingHero.description,
};

export default function PricingPage() {
  return <PricingContent />;
}
