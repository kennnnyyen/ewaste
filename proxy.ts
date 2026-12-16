import { NextRequest, NextResponse } from "next/server";
import { categories } from "./app/recycling-content";

import products from "./app/shop/products.json";

const productSlugs = new Set(products.map(({ slug }) => slug));
const categorySlugs = new Set(categories.map(({ slug }) => slug));

export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  if (!(section === "shop" ? productSlugs : categorySlugs).has(slug)) {
    // Reject before partial prerendering can stream HTTP 200 for an unknown listing.
    return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/recycling/:slug", "/shop/:slug"] };
