import assert from "node:assert/strict";
import test from "node:test";
import { equipmentQuote } from "../app/shop/catalogue.ts";
import products from "../app/shop/products.json" with { type: "json" };

test("equipment messages use rounded GST-inclusive unit and pack prices", () => {
  const quote = equipmentQuote(products, {
    "cisco-7841": 2,
    "deco-x50-3-pack": 3,
  });
  assert.equal(quote.total, "A$3,454.41");
  for (const line of [
    "3 × TP-Link Deco X50 (3-pack) — A$381.65 per pack = A$1,144.95",
    "2 × Cisco IP Phone 7841 — A$1,154.73 per unit = A$2,309.46",
    "Subtotal (incl. GST): A$3,454.41",
    "Total (incl. GST): A$3,454.41",
  ]) assert.ok(quote.message.includes(line), line);
});

test("empty, unknown, fractional and out-of-stock quantities cannot produce quotes", () => {
  for (const cart of [{}, { unknown: 1, "cisco-7841": 1 }, ...[0, 1.5, 401, "2"].map(q => ({ "cisco-7841": q }))]) {
    const quote = equipmentQuote(products, cart);
    assert.equal(quote.valid, false);
    assert.equal(quote.message, "");
  }
});
