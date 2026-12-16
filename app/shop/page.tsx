import { ShopHero } from "./hero";
import details from "./details.json";
import { contactDetails } from "../contact-details";
import { siteUrl, organization } from "../site-config";
import { label, stockDate } from "./catalogue";
import products from "./products.json";
import { ShopSchema, metadataFor } from "./seo";
import Browse from "./browse";

export const metadata = metadataFor(
  "Network equipment & VoIP phones for sale in Melbourne",
  "Shop brand-new TP-Link Wi-Fi routers, Deco mesh kits, Omada access points and Cisco 7841 VoIP desk phones. Request a quote from Recore in Oakleigh South.",
  "deco-banner",
);

const featured = [
  { slug: "deco-be65-3-pack", model: "Deco BE65", dark: false },
  { slug: "archer-be550", model: "Archer BE550", dark: true },
  { slug: "archer-vr400", model: "Archer VR400", dark: false },
] as const;
const questions = [
  [
    "What does RRP mean?",
    "RRP is the recommended retail price in Australian dollars for one item or the selected pack. These reference prices come from the TP-Link supplier list and Acquire Australia for the Cisco phone. Recore’s displayed prices are 15% below these references.",
  ],
  [
    "How do I buy equipment from Recore?",
    "Add the items you want to your quote list. Enter your quantities and postcode, then send the list to Recore to confirm availability and delivery. You can also call or email us directly.",
  ],
  [
    "Can I request a bulk quote?",
    "Yes. Choose quantities for each model and pack size in one enquiry. For a site rollout, include your deadline and any hardware or firmware requirements.",
  ],
  [
    "Is the equipment new?",
    "Yes. All equipment in this collection is brand new. Ask us to confirm the exact hardware revision, box contents and warranty terms for your order.",
  ],
  [
    "Can I collect my order in Melbourne?",
    "Recore is based in Oakleigh South, Victoria. Ask about collection or delivery for your postcode and confirm arrangements before visiting.",
  ],
];

export default function ShopPage() {
  return (
    <>
      <ShopSchema>
        {[
          {
            "@type": "CollectionPage",
            url: siteUrl + "/shop",
            name: "Recore equipment shop",
            publisher: { "@id": organization["@id"] },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: products.length,
              itemListElement: products.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: label(item),
                url: siteUrl + "/shop/" + item.slug,
              })),
            },
          },
          {
            "@type": "FAQPage",
            mainEntity: questions.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          },
        ]}
      </ShopSchema>
      <ShopHero
        slides={featured.map((s) => ({
          ...s,
          banner: details[s.model].banner,
        }))}
      />
      <Browse />
      <section className="container shopFaq">
        <div>
          <h2>Buying from Recore</h2>
          <p>
            Prices include GST. Stock listed on {stockDate}.<br />
            We’ll confirm availability when we quote.
          </p>
          <a href={contactDetails.phoneHref}>{contactDetails.phone}</a> ·{" "}
          <a href={"mailto:" + contactDetails.email}>{contactDetails.email}</a>
        </div>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
