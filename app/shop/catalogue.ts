import type products from "./products.json";

export type Product = (typeof products)[number];
export type Listing = Pick<
  Product,
  "slug" | "model" | "brand" | "pack" | "image" | "quantity" | "rrp"
>;

export const stockDate = "16 December 2026";
export const photo = (key: string) => `/images/shop/${key}.webp`;
export const label = (item: Listing) =>
  `${item.brand} ${item.model}${item.pack ? ` (${item.pack}-pack)` : ""}`;
export const count = (item: Listing) =>
  `${item.quantity} ${item.pack ? "pack" : "unit"}${item.quantity === 1 ? "" : "s"}`;

export function referenceAmount({ rrp }: Product) {
  return (
    "A$" +
    rrp.toLocaleString("en-AU", {
      minimumFractionDigits: Number.isInteger(rrp) ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export const discountPercent = 15;
export const salePriceCents = ({ rrp }: Pick<Product, "rrp">) =>
  Math.round((Math.round(rrp * 100) * (100 - discountPercent)) / 100);
export const formatAudCents = (cents: number) =>
  "A$" +
  (cents / 100).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const saleAmount = (item: Pick<Product, "rrp">) =>
  formatAudCents(salePriceCents(item));
