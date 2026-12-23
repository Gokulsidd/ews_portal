import Container from "@/components/ui/Container";
import PageHero from "@/components/sections/PageHero";
import { brand } from "@/config/site";

export const metadata = {
  title: "Privacy Policy",
  description: `Privacy policy and data governance practices for ${brand.fullName}.`,
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal & Governance"
        title="Privacy Policy"
        description="How XecTec collects, protects, processes, and respects enterprise data across your organization."
      />

      <section className="border-t border-line py-20">
        <Container size="narrow">
          <div className="prose prose-invert max-w-none space-y-8 text-sm leading-relaxed text-fg-muted">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="text-xs text-fg-subtle">
                Last updated: <span className="font-semibold text-fg">October 2026</span> · Version 2.4
              </p>
              <p className="mt-2 text-xs text-fg-muted">
                At {brand.fullName} ({brand.name}), we treat enterprise data security, user isolation, and audit readiness as foundational principles.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">1. Customer Data Ownership & Isolation</h2>
              <p>
                All documents, metadata, indexes, and OCR artifacts uploaded to or processed by {brand.name} remain the exclusive property of your organization. We enforce logical and tenant-level cryptographic isolation between workspaces. Customer files are never used to train generalized foundation models without explicit contractual authorization.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">2. Information We Process</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong className="text-fg">Account Information:</strong> Name, work email, institution name, and role credentials required for authentication and single sign-on (SSO).</li>
                <li><strong className="text-fg">Workspace Artifacts:</strong> PDF, DOCX, XLSX documents and scanned materials uploaded to Document Workspace for OCR extraction and indexing.</li>
                <li><strong className="text-fg">Operational Telemetry:</strong> Anonymized query latency, error telemetry, and throughput counts used for platform stability and SLA monitoring.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">3. Document AI & Citation Grounding</h2>
              <p>
                Document Chat processes your selected documents within secure stateless execution sandboxes. Information retrieval queries generate vector embeddings solely against your verified organization index. Responses are synthesized with verifiable paragraph citations and are not retained for external model fine-tuning.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">4. Data Retention & Deletion</h2>
              <p>
                When an administrator removes a folder, document, or workspace, all underlying binary files, search tokens, and metadata tags are marked for hard deletion from storage within 30 days, adhering to international data sanitation standards.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">5. Security Standards & Compliance</h2>
              <p>
                Data is encrypted in transit using TLS 1.3 and at rest with AES-256 encryption. We support enterprise SSO (SAML 2.0 / OIDC), granular role-based access control (RBAC), and automated audit logs for compliance requirements.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">6. Contact Governance Team</h2>
              <p>
                For inquiries regarding data protection agreements (DPA) or security audits, contact our compliance office at <a href={`mailto:${brand.salesEmail}`} className="text-google-blue hover:underline">{brand.salesEmail}</a>.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
