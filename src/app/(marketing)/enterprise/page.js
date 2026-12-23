import EnterpriseContent from "@/components/enterprise/EnterpriseContent";
import { enterpriseHero } from "@/config/enterprise";

export const metadata = {
  title: "Enterprise",
  description: enterpriseHero.description,
};

export default function EnterprisePage() {
  return <EnterpriseContent />;
}
