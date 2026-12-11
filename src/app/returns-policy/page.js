import LegalPage from "@/components/LegalPage";
import { policyMetadata } from "@/lib/legal";
import sections from "@/lib/legal/returns-policy.json";

const slug = "returns-policy";

export const metadata = policyMetadata(slug);

export default function Page() {
  return <LegalPage slug={slug} sections={sections} />;
}
