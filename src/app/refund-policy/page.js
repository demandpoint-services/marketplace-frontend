import LegalPage from "@/components/LegalPage";
import { policyMetadata } from "@/lib/legal";
import sections from "@/lib/legal/refund-policy.json";

const slug = "refund-policy";

export const metadata = policyMetadata(slug);

export default function Page() {
  return <LegalPage slug={slug} sections={sections} />;
}
