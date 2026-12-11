import LegalPage from "@/components/LegalPage";
import { policyMetadata } from "@/lib/legal";
import sections from "@/lib/legal/shipping-policy.json";

const slug = "shipping-policy";

export const metadata = policyMetadata(slug);

export default function Page() {
  return <LegalPage slug={slug} sections={sections} />;
}
