import ServiceIntro from "../../service-intro";
import { dataDestructionPath } from "../../data-destruction-content";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../site-header";
import SiteFooter from "../../site-footer";
import { categories } from "../../recycling-content";
import { organization, serviceArea, siteUrl } from "../../site-config";

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) return {};
  const url = siteUrl ? `${siteUrl}/recycling/${slug}` : undefined;
  return {
    title: category.title,
    description: category.summary,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title: `${category.title} | Recore`,
      description: category.summary,
      ...(url ? { url } : {}),
      ...(siteUrl ? { images: [{ url: `${siteUrl}/opengraph-image`, width: 1200, height: 630, alt: "Recore e-waste and computer recycling" }] } : {}),
      type: "website",
      locale: "en_AU",
      siteName: "Recore",
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.title} | Recore`,
      description: category.summary,
      ...(siteUrl ? { images: [`${siteUrl}/opengraph-image`] } : {}),
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  const isCircuitBoards = slug === "circuit-boards";
  const related = categories
    .filter((item) => item.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.group === category.group) - Number(a.group === category.group),
    )
    .slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "Service",
        name: category.title,
        description: category.summary,
        provider: { "@id": organization["@id"] },
        areaServed: serviceArea,
        ...(siteUrl ? { url: `${siteUrl}/recycling/${slug}` } : {}),
      },
      ...(siteUrl
        ? [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: siteUrl,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: category.shortTitle,
                  item: `${siteUrl}/recycling/${slug}`,
                },
              ],
            },
          ]
        : []),
    ],
  };
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#products">What we recycle</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{category.shortTitle}</span>
          </nav>
        </div>
        <ServiceIntro
          label={`${category.group} recycling`}
          title={category.title}
          photo={category.photo}
          action={isCircuitBoards ? "Request a circuit board quote" : `Ask about ${category.shortTitle.toLowerCase()}`}
          actionHref={isCircuitBoards ? "/?service=quote#contact" : undefined}
        >
          {category.summary}
        </ServiceIntro>

        <section className="section">
          <div className="container category-layout">
            <div>
              <h2>Items to enquire about</h2>
              <ul className="category-list">
                {category.examples.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h2>{isCircuitBoards ? "What to send for a circuit board quote" : "Before you arrange recycling"}</h2>
              <ol className="category-list">
                {category.prepare.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
              <p>
                Share photos, quantities and your location first. Recore will
                confirm acceptance, any charges or recovery value, and suitable
                handover arrangements for your specific load.
              </p>
            </div>
            <aside className="category-aside">
              <h2>Good to know</h2>
              <p>{category.consideration}</p>
              {isCircuitBoards && (
                <Link className="text-link" href="/blogs/circuit-board-recycling-quote">
                  How to prepare a circuit board quote <span aria-hidden="true">↗</span>
                </Link>
              )}
              <Link className="text-link" href={dataDestructionPath}>
                Explore data handling <span aria-hidden="true">↗</span>
              </Link>
            </aside>
          </div>
        </section>
        {isCircuitBoards && (
          <section className="section services-section" aria-labelledby="pcb-questions">
            <div className="container faq-layout">
              <h2 id="pcb-questions">Circuit board recycling FAQs</h2>
              <div className="faq-list">
                <details>
                  <summary>Can I get a quote for mixed circuit boards?<span aria-hidden="true">+</span></summary>
                  <p>Send photos of representative boards, your approximate weight or count, and your postcode. If you know the source, such as laptops, servers or other electronics, include it. Recore will assess whether the lot is eligible for recovery value and confirm any charges.</p>
                </details>
                <details>
                  <summary>Does Recore buy scrap circuit boards?<span aria-hidden="true">+</span></summary>
                  <p>Selected computer scrap can have recovery value. A crate of server boards and a crate of mixed desktop boards can weigh the same but receive different assessments. Recore looks at board type, grade, quantity and condition, then confirms whether the load has value or any charge applies before handover.</p>
                </details>
                <details>
                  <summary>Should I strip the boards out of old computers first?<span aria-hidden="true">+</span></summary>
                  <p>Leave intact computers as they are unless Recore advises otherwise. List whole devices separately from loose boards and flag any attached batteries or data-bearing storage. Agree on how those items should be handled before transport.</p>
                </details>
              </div>
            </div>
          </section>
        )}
        <section className="section services-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">KEEP EXPLORING</span>
                <h2>More recycling options.</h2>
              </div>
              <Link className="text-link" href="/#products">
                View all categories <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="related-links">
              {related.map((item) => (
                <Link key={item.slug} href={`/recycling/${item.slug}`}>
                  {item.shortTitle}
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
