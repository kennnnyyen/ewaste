import Link from "next/link";
import shopFeature from "./home-shop.module.css";
import CertificationGrid from "./certification-grid";
import BlogPreview from "./blog-preview";
import Image from "next/image";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";
import RecyclingIcon from "./recycling-icon";
import ProductFinder from "./product-finder";
import ContactActions, { ContactIcon } from "./contact-actions";
import EnquiryComposer from "./enquiry-composer";
import { categories, faqs } from "./recycling-content";
import { collectionEligibility, organization, serviceArea, siteDescription, siteTitle, siteUrl } from "./site-config";
import { dataDestructionPath } from "./data-destruction-content";
import { contactDetails } from "./contact-details";

const dataDestructionDescription =
  "Arrange hard drive and SSD destruction for retired IT, or ask about verified erasure if you plan to reuse suitable drives. Confirm handling and documentation before handover.";

const steps = [
  [
    "Show us what you have",
    "Send an equipment list or a few clear photos, approximate quantities and your location.",
  ],
  [
    "Agree the right approach",
    "We assess the load and confirm acceptance, any recovery value or charges, data requirements and handover options.",
  ],
  [
    "Make room for what’s next",
    "Proceed with the agreed recycling or data service, with any job records and payment terms confirmed in advance.",
  ],
];

export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      ...(siteUrl ? [
        {
          "@type": "WebSite",
          "@id": `${siteUrl}/#website`,
          url: siteUrl,
          name: "Recore",
          publisher: { "@id": `${siteUrl}/#organisation` },
        },
        {
          "@type": "WebPage",
          "@id": `${siteUrl}/#webpage`,
          url: siteUrl,
          name: siteTitle,
          description: siteDescription,
          isPartOf: { "@id": `${siteUrl}/#website` },
          about: { "@id": `${siteUrl}/#organisation` },
          relatedLink: `${siteUrl}/shop`,
          mainEntity: [
            { "@id": `${siteUrl}/#recycling-service` },
            { "@id": `${siteUrl}/#data-destruction-service` },
          ],
        },
      ] : []),
      {
        "@type": "Service",
        name: "E-waste recycling and computer component recovery",
        ...(siteUrl ? { "@id": `${siteUrl}/#recycling-service`, url: `${siteUrl}/#services` } : {}),
        provider: { "@id": organization["@id"] },
        areaServed: serviceArea,
        description: `Recycle retired business IT and assess eligible components for recovery. ${collectionEligibility} Send your equipment list, approximate quantities and postcode to confirm.`,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Recycling categories",
          itemListElement: categories.map((category) => ({
            "@type": "OfferCatalog",
            name: category.title,
            ...(siteUrl
              ? { url: `${siteUrl}/recycling/${category.slug}` }
              : {}),
          })),
        },
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#data-destruction-service`,
        name: "Secure data destruction",
        url: `${siteUrl}${dataDestructionPath}`,
        serviceType: "Secure data destruction and drive erasure",
        provider: { "@id": organization["@id"] },
        areaServed: serviceArea,
        description: dataDestructionDescription,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="landing-page">
        <section className="cover" id="top" aria-labelledby="cover-title">
          <Image className="cover-photo" src="/editorial-circuit.webp" alt="" fill fetchPriority="high" loading="eager" sizes="100vw" />
          <div className="container cover-inner">
            <p className="cover-location"><i aria-hidden="true" /> Oakleigh South, Melbourne</p>
            <h1 id="cover-title">Business e-waste recycling <em>in Melbourne.</em></h1>
            <p className="cover-description">Recycle retired IT, recover value from eligible components and arrange secure data destruction across Melbourne and most of Victoria.</p>
            <a className="cover-action" href="#products">Find what you can recycle</a>
          </div>
        </section>
        <nav className="pathways" aria-label="Explore Recore services">
          <div className="container pathways-inner">
            {[
              ["server", "Equipment recycling", "#products"],
              ["chip", "Component recovery", "#component-recovery"],
              ["drive", "Data destruction", dataDestructionPath],
            ].map(([icon, title, href]) => (
              <Link href={href} key={href}><RecyclingIcon name={icon} /><span>{title}</span><b aria-hidden="true">↗</b></Link>
            ))}
          </div>
        </nav>

        <section className={shopFeature.section} id="equipment-shop" aria-labelledby="equipment-shop-title">
          <div className="container">
            <div className={shopFeature.feature}>
              <div className={shopFeature.copy}>
                <p className={shopFeature.label}>New in the Recore shop</p>
                <h2 id="equipment-shop-title">Brand-new <em>network gear.</em></h2>
                <p>Shop TP-Link Wi-Fi routers, Deco mesh kits and access points, plus Cisco 7841 VoIP phones. Prices are 15% below the listed RRP. Enquire with Recore in Oakleigh South.</p>
                <Link className={shopFeature.action} href="/shop">
                  Browse the shop <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <Link className={shopFeature.media} href="/shop/deco-be65-3-pack">
                <Image
                  src="/images/shop/deco-banner.webp"
                  fill
                  alt=""
                  sizes="(max-width: 760px) 100vw, 55vw"
                />
                <span>TP-Link Deco BE65 <b aria-hidden="true">↗</b></span>
              </Link>
            </div>
          </div>
        </section>

        <section className="section" id="products" tabIndex={-1}>
          <div className="container">
            <div className="section-heading">
              <div>
                <h2>What can you <em>recycle?</em></h2>
              </div>
              <p>
                Find your equipment below. Every load starts with an assessment,
                so you know what can be accepted and how to prepare it.
              </p>
            </div>
            <ProductFinder />
            <div className="help-note">
              <span>Not sure where your items fit?</span>
              <a
                href="#contact"
              >
                Send us a photo <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className="section services-section" id="services" tabIndex={-1}>
          <div className="container">
            <div className="section-heading">
              <div>
                <h2>Choose the <em>right service.</em></h2>
              </div>
              <p>
                Clearing an office, managing business assets or sorting valuable
                components? Start with the service that fits.
              </p>
            </div>
            <div className="service-gallery">
              {[
                {
                  title: "Equipment recycling",
                  photo: "/editorial-rack.webp",
                  text: "Desktops, laptops, printers, monitors and infrastructure. Share your equipment list to plan a suitable recycling handover.",
                  link: "Explore equipment",
                  href: "#products",
                },
                {
                  title: "Component & scrap recovery",
                  id: "component-recovery",
                  photo: "/editorial-board.webp",
                  text: "PCBs, processors, memory and selected computer scrap assessed for material type, grade, quantity and recovery value.",
                  link: "Circuit board and PCB recycling",
                  href: "/recycling/circuit-boards",
                },
                {
                  title: "Secure data destruction",
                  photo: "/editorial-drive.webp",
                  text: dataDestructionDescription,
                  link: "Data destruction and hard drive shredding",
                  href: dataDestructionPath,
                  id: "data-destruction-service",
                },
              ].map((service, index) => (
                <article
                  className={index === 0 ? "service-print service-print-featured" : "service-print"}
                  id={service.id}
                  key={service.title}
                >
                  <div className="print-photo">
                    <Image
                      src={service.photo}
                      alt=""
                      fill
                      sizes={index === 0
                        ? "(max-width: 900px) 100vw, 58vw"
                        : "(max-width: 520px) 100vw, 25vw"}
                    />
                  </div>
                  <div className="print-caption">
                    <h3>{service.title}</h3>
                    <p>{service.text}</p>
                    <Link className="text-link" href={service.href}>
                      {service.link}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section services-section certification-section" id="certifications">
          <div className="container">
            <div className="section-heading">
              <div>
                <h2>ISO and e-waste <em>certifications.</em></h2>
              </div>
              <div>
                <p>Our sister company, YP ECYCLE, lists certifications for quality, environmental management, workplace safety and e-waste handling.</p>
                <a
                  className="text-link"
                  href="https://ypecycle.com.au/about-yp-1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View YP ECYCLE’s certificate documents <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <CertificationGrid />
          </div>
        </section>

        <section className="section" id="process" tabIndex={-1}>
          <div className="container">
            <div className="section-heading">
              <div>
                <h2>From assessment <em>to handover.</em></h2>
              </div>
              <p>
                Start with your equipment list, approximate quantities and postcode. We’ll confirm the details before handover.
              </p>
            </div>
            <ol className="process-grid">
              {steps.map(([title, text], i) => (
                <li key={title}>
                  <span className="step-number" aria-hidden="true">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <div className="preparation">
              <strong>Before handover</strong>
              <p>
                Keep loose batteries, toner and damaged screens separate.
                Confirm acceptance and handover arrangements before travelling
                or sending equipment.
              </p>
            </div>
          </div>
        </section>

        <section className="recovery-band" id="business-collection">
          <div className="container recovery-band-inner">
            <div className="collection-copy">
              <h2>Business e-waste collection <em>in Melbourne.</em></h2>
              <p>
                {collectionEligibility} We cover Melbourne and most of Victoria.
                Send your equipment list, approximate quantities and postcode.
                We’ll confirm eligibility, any charges and any recovery value before you book.
              </p>
              <a className="text-link" href="#contact">
                Enquire about e-waste collection <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="collection-photo">
              <Image
                src="/recore-business-it-collection.webp"
                alt="Retired computers, monitors and a laptop in a rolling collection cage at a loading bay"
                fill
                sizes="(max-width: 1392px) 100vw, 1280px"
              />
            </div>
          </div>
        </section>

        <section className="section" id="faq" tabIndex={-1}>
          <div className="container faq-layout">
            <div>
              <h2>
                E-waste recycling, <em>your questions answered.</em>
              </h2>
              <p>
                Can’t see your item listed? A photo is a good place to start.
              </p>
              <a className="text-link" href="#contact">
                Ask Recore <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="faq-list">
              {faqs.map(({ question, answer }) => (
                <details key={question}>
                  <summary>
                    {question}
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section services-section" id="blog">
          <div className="container">
            <div className="section-heading">
              <h2>Recore <em>field notes.</em></h2>
              <Link className="text-link" href="/blogs">View all articles ↗</Link>
            </div>
            <BlogPreview nested />
          </div>
        </section>

        <section className="section contact-section" id="contact" tabIndex={-1} aria-labelledby="contact-title">
          <div className="container contact-layout">
            <header className="contact-cover">
              <Image src="/photography/contact-workbench.webp" alt="" fill sizes="(max-width: 850px) 100vw, 45vw" />
              <div className="contact-cover-copy">
                <span className="eyebrow">Contact Recore</span>
                <h2 id="contact-title">Tell us about<br />your <em>retired IT.</em></h2>
                <p>From a box of parts to an office clear-out, start with what you have and where it is.</p>
                <ContactActions />
              </div>
            </header>

            <EnquiryComposer />

            <div className="contact-directory">
              <h3>Oakleigh South</h3>
              <dl>
                <div><dt><ContactIcon name="phone" /><span className="sr-only">Phone</span></dt><dd>{contactDetails.phone}</dd></div>
                <div><dt><ContactIcon name="email" /><span className="sr-only">Email</span></dt><dd>
                  <a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a>
                  <a href={`mailto:${contactDetails.alternateEmail}`}>{contactDetails.alternateEmail}</a>
                </dd></div>
                <div><dt><ContactIcon name="location" /><span className="sr-only">Visit</span></dt><dd>
                  <a href={contactDetails.mapsUrl} target="_blank" rel="noopener noreferrer">
                    {contactDetails.address} <span aria-hidden="true">↗</span>
                  </a>
                </dd></div>
              </dl>
              <p>Confirm an appointment before delivery. Availability and charges depend on your location and load.</p>
              <details className="contact-location">
                <summary>View location map</summary>
                <iframe title={`Recore at ${contactDetails.address}`} src={contactDetails.mapsEmbedUrl}
                  width={560} height={240} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
              </details>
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
