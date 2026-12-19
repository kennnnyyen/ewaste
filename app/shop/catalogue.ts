import type products from "./products.json";

export type Product = (typeof products)[number];
export type Listing = Pick<
  Product,
  "slug" | "model" | "brand" | "pack" | "image" | "quantity" | "rrp"
>;

export const stockDate = "16 December 2026";
export const fulfilment =
  "Pickup in Oakleigh South, VIC. Some orders qualify for free shipping based on order size. We’ll confirm this in your quote.";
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

export function equipmentQuote(
  listings: Listing[],
  cart: Record<string, number>,
) {
  const lines = listings
    .filter((item) => Object.hasOwn(cart, item.slug))
    .map((item) => {
      const quantity = cart[item.slug];
      const valid =
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= item.quantity;
      return {
        item,
        quantity,
        lineCents: valid ? salePriceCents(item) * quantity : null,
      };
    });
  const valid =
    lines.length > 0 &&
    lines.length === Object.keys(cart).length &&
    lines.every(({ lineCents }) => lineCents !== null);
  const total = valid
    ? formatAudCents(
        lines.reduce((sum, line) => sum + (line.lineCents ?? 0), 0),
      )
    : "—";
  const message = valid
    ? [
        "Please quote for the following equipment.",
        `Discounted prices (${discountPercent}% below RRP), including GST`,
        "",
        ...lines.map(
          ({ item, quantity, lineCents }) =>
            `${quantity} × ${label(item)} — ${saleAmount(item)} per ${item.pack ? "pack" : "unit"} = ${formatAudCents(lineCents!)}`,
        ),
        "",
        `Subtotal (incl. GST): ${total}`,
        `Total (incl. GST): ${total}`,
        "Please confirm pickup arrangements or whether this order qualifies for free shipping.",
      ].join("\n")
    : "";
  return { lines, valid, total, message };
}
