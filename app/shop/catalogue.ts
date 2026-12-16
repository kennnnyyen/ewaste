import type products from "./products.json";

export type Product = (typeof products)[number];
export type Listing = Pick<
  Product,
  "slug" | "model" | "brand" | "pack" | "image" | "quantity"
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

export const rrp = (item: Product) => "RRP " + referenceAmount(item);
