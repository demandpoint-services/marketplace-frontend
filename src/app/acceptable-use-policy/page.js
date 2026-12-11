import LegalPage from "@/components/LegalPage";
import { policyMetadata } from "@/lib/legal";
import sections from "@/lib/legal/acceptable-use-policy.json";

const slug = "acceptable-use-policy";

export const metadata = policyMetadata(slug);

export default function Page() {
  return <LegalPage slug={slug} sections={sections} />;
}
