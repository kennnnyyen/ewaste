import { dataDestructionPath } from "./data-destruction-content";
import { articles } from "./blog-content";
import type { MetadataRoute } from "next";
import { categories } from "./recycling-content";
import products from "./shop/products.json";
import { siteUrl } from "./site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return [
    { url: siteUrl },
    { url: `${siteUrl}${dataDestructionPath}` },
    { url: `${siteUrl}/blogs` },
    { url: `${siteUrl}/shop` },
    ...products.map(({ slug }) => ({ url: `${siteUrl}/shop/${slug}` })),
    ...articles.map(({ slug }) => ({ url: `${siteUrl}/blogs/${slug}` })),
    ...categories.map(({ slug }) => ({ url: `${siteUrl}/recycling/${slug}` })),
  ];
}
