import { notFound } from "next/navigation";
import Link from "next/link";
import products from "../products.json";
import listings from "../listings.json";
import details from "../details.json";
import { metadataFor, ShopSchema } from "../seo";
import {
  label,
  photo,
  count,
  fulfilment,
  stockDate,
  salePriceCents,
  saleAmount,
  referenceAmount,
  equipmentQuote,
  type Product,
} from "../catalogue";
import { AddToQuote } from "../quote";
import { ShopPrice } from "../shop-price";
import { Gallery } from "../gallery";
import { ProductScene } from "../product-scene";
import { ProductFilms } from "../film";
import { contactDetails } from "../../contact-details";
import { organization, siteUrl } from "../../site-config";
import "./product.css";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
function lookup(slug: string) {
  return products.find((item) => item.slug === slug) ?? notFound();
}
function guideFor(item: Product) {
  if (!Object.hasOwn(details, item.model))
    throw new Error("Missing product guide for " + item.model);
  return details[item.model as keyof typeof details];
}

export async function generateMetadata({ params }: Props) {
  const item = lookup((await params).slug);
  return metadataFor(
    `${label(item)} | ${item.kind}`,
    `Buy a brand-new ${label(item)} ${item.kind} from Recore in Melbourne. ${item.spec}. Pickup in Oakleigh South or free shipping on qualifying orders.`,
    item.image,
    "/shop/" + item.slug,
  );
}

function SpecList({ rows }: { rows: string[][] }) {
  return (
    <dl>
      {rows.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function ProductPage({ params }: Props) {
  const item = lookup((await params).slug);
  const title = label(item);
  if (!Object.hasOwn(listings, item.slug))
    throw new Error("Missing listing details for " + item.slug);
  const listing: {
    mpn?: string;
    gtin13?: string;
    reviewUrl: string;
    reviewNote?: string;
    review: {
      source: string;
      value: number;
      scale: number;
      count?: number;
      ratingUrl?: string;
      summary: string;
    };
  } = listings[item.slug as keyof typeof listings];
  const { review } = listing;
  const inStock = item.quantity > 0;
  const singleItem = equipmentQuote([item], { [item.slug]: 1 });
  const guide = guideFor(item);
  const options = products
    .filter((p) => p.model === item.model)
    .sort((a, b) => a.pack - b.pack);
  const url = siteUrl + "/shop/" + item.slug;
  const isPhone = item.brand === "Cisco";
  const scene = isPhone
    ? "Cisco 7800 Series · 7841 shown third from left"
    : item.model + " in context";
  const views = [
    { key: item.image, caption: "Product view" },
    ...(item.alternate
      ? [{ key: item.alternate, caption: "Alternate angle" }]
      : []),
    ...guide.gallery,
    { key: guide.banner, caption: scene },
  ];
  const specs = [
    ["Model", item.model],
    ["Type", item.kind],
    ["Specification", item.spec],
    ["Connections", item.ports],
    ...(item.pack
      ? [["Pack size", item.pack + (item.pack === 1 ? " unit" : " units")]]
      : []),
    ["Condition", "Brand new"],
    ...(listing.mpn ? [["Manufacturer part number", listing.mpn]] : []),
    ...(listing.gtin13 ? [["GTIN", listing.gtin13]] : []),
    ["Stock at " + stockDate, count(item)],
    ["Reference RRP", referenceAmount(item)],
    ["Recore price (incl. GST)", saleAmount(item)],
  ];
  const technical = Object.entries(guide.specs);
  return (
    <>
      <ShopSchema item={item}>
        {[
          {
            "@type": "ItemPage",
            url,
            name: title,
            publisher: { "@id": organization["@id"] },
            mainEntity: {
              "@type": "Product",
              name: title,
              model: item.model,
              mpn: listing.mpn,
              gtin13: listing.gtin13,
              brand: { "@type": "Brand", name: item.brand },
              description: item.description + " " + guide.feature,
              category: item.category,
              url,
              image: views.map(({ key }) => siteUrl + photo(key)),
              itemCondition: "https://schema.org/NewCondition",
              offers: {
                "@type": "Offer",
                url,
                price: (salePriceCents(item) / 100).toFixed(2),
                priceCurrency: "AUD",
                availability: inStock
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
                seller: { "@id": organization["@id"] },
                itemCondition: "https://schema.org/NewCondition",
              },
              additionalProperty: [...specs, ...technical].map(
                ([name, value]) => ({ "@type": "PropertyValue", name, value }),
              ),
            },
          },
        ]}
      </ShopSchema>
      <div className="container">
        <nav className="shopCrumbs" aria-label="Breadcrumb">
          <Link href="/">Recore</Link> /{" "}
          <Link href="/shop#catalogue">Equipment shop</Link> /{" "}
          <span aria-current="page">{item.model}</span>
        </nav>
        <div className="shopDetail">
          <Gallery name={title} views={views} pack={item.pack} />
          <div className="productIntro">
            <div className="shopKicker">
              {item.brand}
              {item.model.startsWith("EAP") ? " Omada" : ""} &nbsp; / &nbsp;{" "}
              {item.category}
            </div>
            <h1>{title}</h1>
            <aside className="modelReview" aria-label="External product review">
              <div className="reviewScore">
                <strong>
                  <span aria-hidden="true">★</span> {review.value}/{review.scale}
                </strong>
                <a
                  href={review.ratingUrl ?? listing.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {review.source} ↗
                </a>
                <span>
                  {review.count
                    ? `${review.count.toLocaleString("en-AU")} customer ${review.count === 1 ? "rating" : "ratings"}`
                    : "Expert score"}
                </span>
              </div>
              {listing.reviewNote && (
                <div className="reviewScope">
                  {listing.reviewNote === "Polish"
                    ? "Original reviews in Polish"
                    : `Reviewed version · ${listing.reviewNote}`}
                </div>
              )}
              <p>{review.summary}</p>
              <div className="reviewFoot">
                <a href={listing.reviewUrl} target="_blank" rel="noopener noreferrer">
                  {review.ratingUrl ? "Read RTINGS review" : review.count ? "Read product reviews" : "Read full review"} ↗
                </a>
                <span>Checked 19 Dec 2026</span>
              </div>
            </aside>
            <p className="shopSubtitle">
              {item.kind} · {item.spec}
            </p>
            <p>{item.description}</p>
            {options.length > 1 && (
              <div className="shopVariants" role="group" aria-label="Pack size">
                {options.map((p) => (
                  <Link
                    key={p.slug}
                    aria-current={item.slug === p.slug ? "page" : undefined}
                    href={"/shop/" + p.slug}
                  >
                    {p.pack}-pack
                  </Link>
                ))}
              </div>
            )}
            <div className="shopBuy">
              <div className="buyLine">
                <ShopPrice item={item} />
                <span className="buyStock">
                  {inStock ? "In stock" : "Out of stock"}
                </span>
              </div>
              <p>
                Recore price per {item.pack ? "pack" : "unit"}, incl. GST. RRP
                source:{" "}
                {isPhone ? "Acquire Australia" : "TP-Link supplier list"}.<br />
                {count(item)} as of {stockDate}.
              </p>
              <p>{fulfilment}</p>
              {inStock && <AddToQuote item={item} />}
              <div className="shopDirect">
                <a
                  href={`mailto:${contactDetails.email}?subject=${encodeURIComponent("Purchase enquiry — " + title)}&body=${encodeURIComponent(singleItem.message)}`}
                >
                  Email Recore
                </a>
                <a href={contactDetails.phoneHref}>
                  Call {contactDetails.phone}
                </a>
              </div>
            </div>
            <nav className="detailLinks" aria-label="Product information">
              <a href="#overview">Overview ↓</a>
              <a href="#specs">Specifications ↓</a>
              {!!guide.videos.length && <a href="#videos">Video ↓</a>}
            </nav>
          </div>
        </div>
      </div>
      <section id="overview" className="productOverview">
        <ProductScene name={title} views={views} isPhone={isPhone} />
        <div className="container story">
          <div>
            <div className="shopKicker">
              {isPhone ? "Cisco 7800 Series" : item.model}
            </div>
            <h2>{guide.headline}</h2>
          </div>
          <div>
            <p>{guide.feature}</p>
            <h3>Before you buy</h3>
            <p>{guide.tip}</p>
          </div>
        </div>
      </section>
      <section className="container shopSpecs" id="specs">
        <h2>Technical specifications</h2>
        <div className="specColumns">
          <SpecList rows={specs} />
          <SpecList rows={technical} />
        </div>
        <div className="specNote">
          <p>
            {!isPhone &&
              "Rated link speeds are theoretical maximums. Actual speeds depend on the installation and connected equipment. "}
            Specifications may vary by hardware revision.
          </p>
          <a href={item.source} target="_blank" rel="noopener noreferrer">
            {item.brand} specifications ↗
          </a>
        </div>
      </section>
      {guide.videos.length > 0 && (
        <div id="videos">
          <ProductFilms videos={guide.videos} brand={item.brand} />
        </div>
      )}
      <div className="container shopEnd">
        <div>
          <h2>How do I buy the {item.model}?</h2>
          <p>
            Add the {title} to your quote list, choose the number of{" "}
            {item.pack ? "packs" : "units"} and send your enquiry to Recore in
            Oakleigh South, Melbourne. We’ll confirm pricing, box contents,
            warranty terms and fulfilment options.
          </p>
        </div>
        <div>
          {inStock && <AddToQuote item={item} />}
          <Link href="/shop#catalogue">← Browse all equipment</Link>
        </div>
      </div>
    </>
  );
}
