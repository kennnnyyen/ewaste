import assert from "node:assert/strict";
import test from "node:test";
import listings from "../app/shop/listings.json" with { type: "json" };
import products from "../app/shop/products.json" with { type: "json" };
import { equipmentQuote } from "../app/shop/catalogue.ts";

test("review destinations and identifiers cover the right catalogue entries", () => {
  assert.deepEqual(Object.keys(listings).sort(), products.map(p => p.slug).sort());
  const gtins = new Set();
  for (const { slug, model, pack, brand } of products) {
    const { reviewUrl, mpn, gtin13 } = listings[slug];
    assert.equal(new URL(reviewUrl).protocol, "https:", slug);
    if (brand === "TP-Link") {
      assert.equal(mpn, model + (pack ? `(${pack}-pack)` : ""), slug);
    }
    if (gtin13 === undefined) continue;
    assert.match(gtin13, /^\d{13}$/, slug);
    assert.ok(!gtins.has(gtin13), slug);
    gtins.add(gtin13);
    const sum = [...gtin13].reduce(
      (total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0,
    );
    assert.equal(sum % 10, 0, slug);
  }
});

test("the quote asks whether free shipping applies without promising it", () => {
  const { message } = equipmentQuote(products, { "deco-x10-2-pack": 1 });
  assert.match(message, /pickup arrangements or whether this order qualifies for free shipping/);
  assert.doesNotMatch(message, /delivery charges/);
});

test("external review snapshots carry a source, original scale and summary", () => {
  for (const [slug, { review }] of Object.entries(listings)) {
    assert.ok(review.source && review.summary, slug);
    assert.ok([5, 10, 100].includes(review.scale), slug);
    assert.ok(review.value > 0 && review.value <= review.scale, slug);
    if (review.count !== undefined) {
      assert.ok(Number.isInteger(review.count) && review.count > 0, slug);
    }
    if (review.ratingUrl) assert.equal(new URL(review.ratingUrl).protocol, "https:", slug);
  }
});
