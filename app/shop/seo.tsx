import type { Metadata } from "next";
import { organization, siteUrl } from "../site-config";
import { label, photo, type Product } from "./catalogue";

export function metadataFor(
  title: string,
  description: string,
  image: string,
  path = "/shop",
): Metadata {
  const url = siteUrl + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: "Recore",
      locale: "en_AU",
      images: [{ url: photo(image), alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [photo(image)],
    },
  };
}

export function ShopSchema({
  item,
  children,
}: {
  item?: Product;
  children: Record<string, unknown>[];
}) {
  const links = [
    ["Recore", siteUrl],
    ["Equipment shop", siteUrl + "/shop"],
  ];
  if (item) links.push([label(item), siteUrl + "/shop/" + item.slug]);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "BreadcrumbList",
        itemListElement: links.map(([name, item], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item,
        })),
      },
      ...children,
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
