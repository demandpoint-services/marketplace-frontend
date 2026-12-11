import Link from "next/link";
import { companyName, initialPublicationDate, policyLinks } from "@/lib/legal";

const linkClass = "text-[#c8adff] underline decoration-[#c8adff]/40 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8adff]";

function PolicyText({ text }) {
  const parts = text.split(/(https:\/\/demandpoint\.app|\[Account settings\]|(?:privacy|support)@demandpoint\.app)/g);
  return parts.map((part, index) => {
    if (part === "https://demandpoint.app") return <Link key={index} href="/" className={linkClass}>{part}</Link>;
    if (part === "[Account settings]") return <Link key={index} href="/settings" className={linkClass}>Account settings</Link>;
    if (part === "privacy@demandpoint.app" || part === "support@demandpoint.app") {
      return <a key={index} href={`mailto:${part}`} className={linkClass}>{part}</a>;
    }
    return part;
  });
}

function PolicyBlock({ block }) {
  if (block.type === "heading") return <h3 className="pt-2 text-lg font-semibold text-white">{block.text}</h3>;
  if (block.type === "ol" || block.type === "ul") {
    const List = block.type;
    return <List className={(List === "ol" ? "list-decimal" : "list-disc") + " space-y-2 ps-6"}>
      {block.items.map((item) => <li key={item} className="ps-1"><PolicyText text={item} /></li>)}
    </List>;
  }
  return <p><PolicyText text={block.text} /></p>;
}

function DateLabel({ date }) {
  return <time dateTime={date}>{new Intl.DateTimeFormat("en-NG", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(date))}</time>;
}

export default function LegalPage({ slug, sections }) {
  const policy = policyLinks.find((item) => item.slug === slug);
  const related = policyLinks.filter((item) => item.slug !== slug);
  const tableOfContents = (
    <ol className="mt-4 space-y-3 text-sm leading-relaxed">
      {sections.map(({ number, title }) => (
        <li key={number}><a className={linkClass} href={"#section-" + number}>{number}. {title}</a></li>
      ))}
    </ol>
  );

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8 md:pt-36">
      <header className="max-w-4xl border-b border-white/10 pb-8 sm:pb-10">
        <p className="mb-4 text-sm font-medium text-[#c8adff]">{companyName}</p>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--font-montserrat)" }}>{policy.title}</h1>
        {initialPublicationDate && (
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm text-zinc-300">
            <div><dt className="font-medium text-white">Effective date</dt><dd><DateLabel date={initialPublicationDate} /></dd></div>
            <div><dt className="font-medium text-white">Last updated</dt><dd><DateLabel date={policy.lastUpdated ?? initialPublicationDate} /></dd></div>
          </dl>
        )}
      </header>
      <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="On this page" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
          <p className="font-semibold text-white">On this page</p>
          {tableOfContents}
        </nav>
        <article className="min-w-0 max-w-3xl">
          {sections.map(({ number, title, blocks }) => (
            <section key={number} aria-labelledby={"section-" + number} className="border-b border-white/10 py-7 first:pt-0">
              <h2 id={"section-" + number} tabIndex={-1} className="scroll-mt-24 text-xl font-semibold text-white sm:text-2xl">{number}. {title}</h2>
              <div className="mt-4 space-y-4 break-words text-base leading-8 text-zinc-300">
                {blocks.map((block, index) => <PolicyBlock key={index} block={block} />)}
                {slug === "terms-of-service" && number === "26" && (
                  <ul className="space-y-2">
                    {related.map(({ slug, title }) => <li key={slug}><Link className={linkClass} href={"/" + slug}>{title}</Link></li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
          {slug !== "terms-of-service" && (
            <nav aria-label="Related policies" className="pt-8">
              <h2 className="text-xl font-semibold text-white">Related policies</h2>
              <ul className="mt-4 space-y-3">
                {related.map(({ slug, title }) => <li key={slug}><Link className={linkClass} href={"/" + slug}>{title}</Link></li>)}
              </ul>
            </nav>
          )}
        </article>
      </div>
    </main>
  );
}
