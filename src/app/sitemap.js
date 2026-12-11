import { initialPublicationDate, policyLinks, policyOrigin } from "@/lib/legal";

export default function sitemap() {
  return [
    { url: policyOrigin },
    ...policyLinks.map(({ slug, lastUpdated }) => ({
      url: policyOrigin + "/" + slug,
      lastModified: lastUpdated ?? initialPublicationDate ?? undefined,
    })),
  ];
}
