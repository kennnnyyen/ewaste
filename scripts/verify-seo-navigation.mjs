import assert from "node:assert/strict";
import details from "../app/shop/details.json" with { type: "json" };
import products from "../app/shop/products.json" with { type: "json" };

// Read-only checks: safe to run against a local preview or the public site.
const base = process.env.REVIEW_BASE_URL ?? "http://127.0.0.1:3107";
const origin = process.env.REVIEW_SITE_ORIGIN ?? "https://www.recore-cycle.com";
const businessAddress = "2 Price St, Oakleigh South VIC 3167, Australia";
const pages = new Map();
async function read(path) {
  if (pages.has(path)) return pages.get(path);
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, `${path}: HTTP 200`);
  const html = await response.text();
  assert.doesNotMatch(html, /instagram\.com\/recorecycle/i, `${path}: retired Instagram profile is absent`);
  pages.set(path, html);
  return html;
}

const home = await read("/");
const categoryPaths = [...new Set([...home.matchAll(/href="(\/recycling\/[a-z-]+)"/g)].map((m) => m[1]))];
assert.equal(categoryPaths.length, 8, "Eight server-rendered guide links");
const dataDestructionPath = "/data-destruction";
assert.ok(home.includes(`href="${dataDestructionPath}"`), "Homepage links to data destruction");
const descriptions = new Set();
const titles = new Set();
for (const path of ["/", dataDestructionPath, ...categoryPaths]) {
  const html = await read(path);
  const canonical = path === "/" ? origin : `${origin}${path}`;
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`), `${path}: canonical`);
  assert.ok(html.includes(`<meta property="og:url" content="${canonical}"`), `${path}: social URL`);
  assert.doesNotMatch(html, /(?:content|href)="https?:\/\/(?:localhost|127\.0\.0\.1)/, `${path}: no local metadata URLs`);
  assert.doesNotMatch(html, /(?:content|href)="https:\/\/ewaste-nine-kohl\.vercel\.app/, `${path}: no old deployment metadata URLs`);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/, `${path}: indexable`);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, `${path}: one H1`);
  for (const [pattern, values, label] of [
    [/<title>(.*?)<\/title>/s, titles, "title"],
    [/<meta name="description" content="([^"]+)"/, descriptions, "description"],
  ]) {
    const value = html.match(pattern)?.[1];
    assert.ok(value && !values.has(value), `${path}: unique ${label}`);
    values.add(value);
  }
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const graph = schemas.flatMap((schema) => schema["@graph"] ?? [schema]);
  assert.ok(graph.some((node) => node["@type"] === "LocalBusiness" && node["@id"] === `${origin}/#organisation`), `${path}: consistent business identity`);
  const business = graph.find((node) => node["@type"] === "LocalBusiness");
  assert.equal(business.telephone, "+61406406016", `${path}: confirmed telephone`);
  assert.equal(business.email, "info@recore-cycle.com", `${path}: branded email`);
  assert.equal(business.contactPoint.email, "sales.recore@gmail.com", `${path}: alternative email`);
  assert.equal(business.address.streetAddress, "2 Price St", `${path}: confirmed street address`);
  assert.equal(business.address.addressLocality, "Oakleigh South", `${path}: confirmed locality`);
  assert.equal(business.address.postalCode, "3167", `${path}: confirmed postcode`);
  const socialImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(socialImage?.startsWith(`${origin}/`), `${path}: public social image`);
  if (path === "/") {
    for (const address of ["info@recore-cycle.com", "sales.recore@gmail.com"]) {
      assert.ok(html.includes(`href="mailto:${address}"`), `${path}: visible email ${address}`);
    }
    assert.match(html, /<dt>.*?<span class="sr-only">Phone<\/span><\/dt><dd>0406 406 016<\/dd>/, "Phone and SMS use the visible existing number");
    for (const scheme of ["tel:", "sms:"]) {
      assert.ok(html.includes(`href="${scheme}+61406406016"`), `Visible contact action: ${scheme}`);
    }
    assert.ok(html.includes(businessAddress), `${path}: business address is visible`);
    assert.ok(html.includes("Recore | E-waste Recycling &amp; Data Destruction Melbourne"), "Local service title");
    assert.ok(html.includes("Where is Recore based?"), "Visible location FAQ");
    assert.ok(html.includes(`q=${encodeURIComponent(businessAddress)}&amp;output=embed`), "Embedded map includes the full address");
    assert.ok(graph.some((node) => node["@type"] === "WebSite"), "Website identity");
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, [...html.matchAll(/<details\b(?![^>]*class="contact-location")[^>]*>/g)].length, "FAQ markup matches visible question count");
    assert.match(html, /<a[^>]+href="#contact"[^>]*>\s*Send us a photo/, "Photo CTA goes to contact");
    assert.doesNotMatch(html, /<h1[^>]*>\s*<span class="sr-only">/, "Main topic is visible");
  } else if (path === dataDestructionPath) {
    assert.match(html, /<a[^>]+href="\/#contact"[^>]*>\s*Request a data destruction quote/, "Data destruction enquiry goes to contact");
    assert.ok(graph.some((node) => node["@type"] === "Service" && node.url === canonical), "Data destruction service points to its canonical URL");
    for (const method of ["Verified software erasure", "Physical hard drive and SSD destruction", "Degaussing for magnetic media"]) {
      assert.ok(html.includes(`<h3>${method}</h3>`), `Visible data destruction method: ${method}`);
    }
    assert.ok(graph.some((node) => node["@type"] === "BreadcrumbList"), "Data destruction breadcrumbs");
  } else {
    assert.match(html, /<a[^>]+href="\/#contact"[^>]*>Ask about/, `${path}: enquiry goes to contact`);
    assert.ok(graph.some((node) => node["@type"] === "BreadcrumbList"), `${path}: breadcrumbs`);
  }
  // Verify every rendered navigation and CTA destination, including cross-page anchors.
  for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)) {
    const href = match[1].replaceAll("&amp;", "&");
    const url = new URL(href, new URL(path, base));
    if (url.origin !== new URL(base).origin) {
      if (url.protocol === "tel:") {
        assert.equal(href, "tel:+61406406016", `${path}: confirmed phone link`);
      } else if (url.protocol === "sms:") {
        assert.equal(href, "sms:+61406406016", `${path}: confirmed SMS link`);
      } else if (url.protocol === "mailto:") {
        assert.ok(["mailto:info@recore-cycle.com", "mailto:sales.recore@gmail.com"].includes(href), `${path}: confirmed email link`);
      } else if (url.hostname === "wa.me") {
        assert.equal(url.pathname, "/61406406016", `${path}: current messaging number`);
        assert.match(match[0], /WhatsApp|0406 406 016/, `${path}: external messaging action labelled`);
      } else if (["www.linkedin.com", "www.facebook.com", "ypecycle.com.au"].includes(url.hostname)) {
        const expectedUrl = {
          "www.linkedin.com": "https://www.linkedin.com/company/recore-cycle",
          "www.facebook.com": "https://www.facebook.com/recorecycle/",
          "ypecycle.com.au": "https://ypecycle.com.au/about-yp-1",
        }[url.hostname];
        assert.equal(url.href, expectedUrl, `${path}: official external link`);
        assert.match(match[0], /target="_blank"/, `${path}: external link opens in a new tab`);
      } else if (url.hostname === "csrc.nist.gov" && path === dataDestructionPath) {
        assert.equal(url.href, "https://csrc.nist.gov/pubs/sp/800/88/r2/final", "Current NIST media sanitisation guidance");
      } else {
        assert.equal(url.origin, "https://www.google.com", `${path}: known map destination`);
        assert.equal(url.pathname, "/maps/search/", `${path}: maps search link`);
        assert.equal(url.searchParams.get("query"), businessAddress, `${path}: confirmed map address`);
      }
      continue;
    }
    const target = await read(url.pathname);
    if (url.hash) assert.ok(target.includes(`id="${url.hash.slice(1)}"`), `${path}: ${href} anchor exists`);
  }
}
const homeShop = home.match(/<section\b[^>]*id="equipment-shop"[^>]*>(.*?)<\/section>/s)?.[1];
assert.ok(homeShop, "Homepage has a visible equipment shop feature");
assert.match(homeShop, /Brand-new/, "Homepage identifies equipment condition");
assert.match(homeShop, /href="\/shop"/, "Homepage feature links to the equipment shop");
assert.match(homeShop, /href="\/shop\/deco-be65-3-pack"/, "Homepage links to the featured model");
const shop = await read("/shop");
const shopPaths = products.map(({ slug }) => "/shop/" + slug);
assert.equal(new Set(shopPaths).size, products.length, "Unique product URLs");
const shopGraph = (html) =>
  JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
  )["@graph"];
const collection = shopGraph(shop).find(
  (node) => node["@type"] === "CollectionPage",
);
assert.deepEqual(
  collection.mainEntity.itemListElement.map((item) => item.url),
  shopPaths.map((path) => origin + path),
);
assert.ok(shop.includes(`rel="canonical" href="${origin}/shop"`));
assert.equal(
  shopGraph(shop).find((n) => n["@type"] === "FAQPage").mainEntity.length,
  [...shop.matchAll(/<details\b/g)].length,
);
const checkedImages = new Set();
for (const product of products) {
  const path = "/shop/" + product.slug;
  assert.ok(shop.includes(`href="${path}"`), `${path} has a crawlable link`);
  const html = await read(path);
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
  assert.ok(
    html.includes(
      `property="og:image" content="${origin}/images/shop/${product.image}.webp"`,
    ),
    path,
  );
  assert.doesNotMatch(html, /noindex|offer price|standard rrp/i);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, path);
  for (const [pattern, values] of [
    [/<title>(.*?)<\/title>/s, titles],
    [/<meta name="description" content="([^"]+)"/, descriptions],
  ]) {
    const value = html.match(pattern)?.[1];
    assert.ok(value && !values.has(value), `${path} has unique metadata`);
    values.add(value);
  }
  const graph = shopGraph(html);
  const entity = graph.find((n) => n["@type"] === "ItemPage").mainEntity;
  assert.equal(entity["@type"], "Product");
  assert.equal(entity.url, origin + path);
  assert.equal(entity.model, product.model);
  assert.equal(entity.itemCondition, "https://schema.org/NewCondition");
  const expectedPrice = (Math.round(Math.round(product.rrp * 100) * 85 / 100) / 100).toFixed(2);
  assert.equal(entity.offers["@type"], "Offer", path);
  assert.equal(entity.offers.price, expectedPrice, path);
  assert.equal(entity.offers.priceCurrency, "AUD", path);
  assert.equal(entity.offers.url, origin + path, path);
  assert.ok(Number.isInteger(product.quantity) && product.quantity > 0);
  assert.ok(
    entity.additionalProperty.some(
      (p) =>
        p.name.startsWith("Stock at") &&
        p.value.startsWith(product.quantity + " "),
    ),
  );
  if (product.pack) assert.ok(entity.name.includes(product.pack + "-pack"));
  const guide = details[product.model];
  const keys = [
    product.image, product.alternate, ...guide.gallery.map(v => v.key), guide.banner,
  ].filter(Boolean);
  assert.ok(keys.length >= 4 && new Set(keys).size === keys.length, path);
  assert.deepEqual(entity.image, keys.map(key => `${origin}/images/shop/${key}.webp`));
  assert.ok(Number.isFinite(product.rrp) && product.rrp > 0, path);
  const amount = "A$" + product.rrp.toLocaleString("en-AU", {
    minimumFractionDigits: Number.isInteger(product.rrp) ? 0 : 2,
  });
  assert.ok(entity.additionalProperty.some(p => p.name === "Reference RRP" && p.value === amount), path);
  const units = (product.pack ? "pack" : "unit") + (product.quantity === 1 ? "" : "s");
  for (const page of [shop, html]) {
    const sale = Number(expectedPrice).toLocaleString("en-AU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const visible = page.replaceAll("<!-- -->", "");
    assert.ok(visible.includes("RRP " + amount), path);
    assert.ok(visible.includes("A$" + sale), path);
    assert.ok(visible.includes("15% below RRP"), path);
    assert.ok(page.replaceAll("<!-- -->", "").includes(`${product.quantity} ${units} left`), path);
  }
  assert.ok(Object.keys(guide.specs).length >= 3 && html.includes('id="specs"'), path);
  assert.equal(html.includes('id="videos"'), guide.videos.length > 0, path);
  const videoIds = guide.videos.map(v => v.id);
  assert.equal(new Set(videoIds).size, videoIds.length, path);
  for (const id of videoIds) assert.match(id, /^[a-zA-Z0-9_-]{11}$/, path);
  if (guide.videos.length) {
    const video = guide.videos[0].id;
    assert.ok(html.includes("https://www.youtube-nocookie.com/embed/" + video), path);
    assert.ok(html.includes("https://www.youtube.com/watch?v=" + video), path);
  }
  for (const key of keys) {
    if (checkedImages.has(key)) continue;
    const response = await fetch(
      new URL("/images/shop/" + key + ".webp", base),
      { signal: AbortSignal.timeout(10000) },
    );
    assert.equal(response.status, 200, key);
    assert.match(response.headers.get("content-type"), /image\/webp/);
    await response.body.cancel();
    checkedImages.add(key);
  }
}
assert.equal((await fetch(new URL("/shop/unknown-model", base))).status, 404);

const robots = await read("/robots.txt");
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`), "Robots advertises public sitemap");
const sitemap = await read("/sitemap.xml");
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const articleLinks = (html) => [...new Set([...html.matchAll(/href="(\/blogs\/[a-z-]+)"/g)].map((match) => match[1]))];
const homepageBlogPaths = articleLinks(home);
assert.equal(homepageBlogPaths.length, 3, "Homepage shows only the three latest articles");
const blogIndex = await read("/blogs");
const blogPaths = articleLinks(blogIndex);
assert.ok(blogPaths.length >= homepageBlogPaths.length, "Blog index links to the full article library");
assert.deepEqual(homepageBlogPaths, blogPaths.slice(0, 3), "Homepage shows the first three articles from the blog index");
assert.deepEqual(
  new Set(locations),
  new Set([origin, ...[dataDestructionPath, ...categoryPaths, "/blogs", ...blogPaths, "/shop", ...shopPaths].map((path) => `${origin}${path}`)]),
  "Sitemap includes all articles and equipment listings",
);
for (const path of ["/blogs", ...blogPaths]) {
  const html = await read(path);
  const canonical = `${origin}${path}`;
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `${path}: canonical`);
  assert.ok(html.includes(`property="og:url" content="${canonical}"`), `${path}: social URL`);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/, `${path}: indexable`);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, `${path}: one H1`);
  for (const [pattern, values, label] of [
    [/<title>(.*?)<\/title>/s, titles, "title"],
    [/<meta name="description" content="([^"]+)"/, descriptions, "description"],
  ]) {
    const value = html.match(pattern)?.[1];
    assert.ok(value && !values.has(value), `${path}: unique ${label}`);
    values.add(value);
  }
  if (path !== "/blogs") {
    const article = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
      .map((match) => JSON.parse(match[1]))
      .find((schema) => schema["@type"] === "BlogPosting");
    assert.ok(article, `${path}: article structured data`);
    assert.equal(article.mainEntityOfPage, canonical, `${path}: structured data points to canonical article`);
    assert.ok(article.image.startsWith(`${origin}/`), `${path}: canonical image URL`);
  }
}
const llms = await read("/llms.txt");
assert.ok(llms.includes(origin+"/shop"),"AI summary links to the shop");
assert.ok(llms.includes(origin), "AI reference identifies the canonical site");
assert.ok(llms.includes(businessAddress), "AI reference uses the visible business address");
assert.ok(llms.includes("Call or SMS Recore: 0406 406 016"), "AI reference reflects the visible call and SMS options");
assert.ok(llms.includes(`[Recore Blogs](${origin}/blogs)`), "AI reference points to the full article library");
for (const match of llms.matchAll(/\[[^\]]+\]\((https?:\/\/[^)]+)\)/g)) {
  const url = new URL(match[1]);
  if (url.origin !== origin) continue;
  const target = await read(url.pathname);
  if (url.hash) assert.ok(target.includes(`id="${url.hash.slice(1)}"`), `${match[1]}: AI reference anchor exists`);
}
for (const path of [dataDestructionPath, ...categoryPaths]) assert.ok(llms.includes(`${origin}${path}`), `${path}: absolute guide reference`);
assert.equal((await fetch(new URL("/recycling/unknown-category", base))).status, 404, "Unknown category is a real 404");
console.log(`Verified ${titles.size+1} pages: metadata, structured data, sitemap, all rendered navigation links and CTA anchors.`);
