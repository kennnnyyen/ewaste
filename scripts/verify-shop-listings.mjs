import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import listings from "../app/shop/listings.json" with { type: "json" };
import products from "../app/shop/products.json" with { type: "json" };
import { fulfilment, salePriceCents } from "../app/shop/catalogue.ts";

// Run after next build. Check the HTML Google receives without hydration.
for (const item of products) {
  const { slug, quantity } = item;
  const { gtin13, mpn, reviewUrl, reviewNote, review } = listings[slug];
  const html = await readFile(`.next/server/app/shop/${slug}.html`, "utf8");
  const entities = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .flatMap(match => JSON.parse(match[1])["@graph"] ?? [])
    .map(node => node.mainEntity)
    .filter(node => node?.["@type"] === "Product");
  assert.equal(entities.length, 1, slug);
  const [product] = entities;
  assert.equal(product.model, item.model, slug);
  assert.equal(product.gtin13, gtin13, slug);
  assert.equal(product.mpn, mpn, slug);
  assert.equal(product.review, undefined, slug);
  assert.equal(product.aggregateRating, undefined, slug);
  const { offers } = product;
  assert.equal(offers.priceCurrency, "AUD", slug);
  assert.equal(offers.price, (salePriceCents(item) / 100).toFixed(2), slug);
  assert.equal(offers.availability, quantity > 0
    ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", slug);
  assert.equal(offers.shippingDetails, undefined, slug);
  const body = html.replace(/<script\b[^>]*>.*?<\/script>/gs, "").replaceAll("<!-- -->", "");
  assert.ok(body.includes(quantity > 0 ? ">In stock<" : ">Out of stock<"), slug);
  assert.ok(body.includes(fulfilment), slug);
  assert.ok(body.includes(`href="${reviewUrl.replaceAll("&", "&amp;")}"`), slug);
  const panel = body.match(/<aside class="modelReview".*?<\/aside>/s)?.[0];
  assert.ok(panel?.includes(review.summary), slug);
  assert.ok(panel.includes(review.source), slug);
  assert.ok(panel.includes(`${review.value}/${review.scale}`), slug);
  assert.ok(panel.includes(review.ratingUrl ?? reviewUrl), slug);
  assert.ok(panel.includes(review.count ? "customer rating" : "Expert score"), slug);
  if (reviewNote) assert.ok(body.includes(reviewNote), slug);
  for (const id of [gtin13, mpn]) {
    if (id) assert.ok(body.includes(`<dd>${id}</dd>`), slug);
  }
}
console.log(`Checked ${products.length} rendered shop listings.`);
