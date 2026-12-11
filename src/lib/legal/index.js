export const companyName = "Demand Point Skills and Services Ltd";
export const policyOrigin = "https://demandpoint.app";

// Set on publication. Each policy can carry its own revision date.
export const initialPublicationDate = "2026-12-11";

export const policyLinks = [
  { slug: "privacy-policy", title: "Privacy Policy", description: "How DemandPoint collects, uses and protects personal information, including Google Sign-In data." },
  { slug: "terms-of-service", title: "Terms of Service", description: "The terms for using DemandPoint's marketplace, buying products, booking services and reserving spaces." },
  { slug: "acceptable-use-policy", title: "Acceptable Use Policy", description: "The rules for using DemandPoint, listing products and services, and communicating with other users." },
  { slug: "returns-policy", title: "Returns Policy", description: "DemandPoint's product return window, eligibility, return shipping and available remedies." },
  { slug: "shipping-policy", title: "Shipping and Delivery Policy", description: "How DemandPoint marketplace orders are dispatched, delivered and tracked." },
  { slug: "refund-policy", title: "Refunds, Cancellations and Dispute Resolution Policy", description: "How to request a refund, cancel a purchase or booking, and resolve a marketplace dispute." },
];

export function policyMetadata(slug) {
  const { title, description } = policyLinks.find((policy) => policy.slug === slug);
  const url = policyOrigin + "/" + slug;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", siteName: "Demand Point", locale: "en_NG" },
    twitter: { card: "summary", title, description },
  };
}
