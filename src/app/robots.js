import { policyOrigin } from "@/lib/legal";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: policyOrigin + "/sitemap.xml" };
}
