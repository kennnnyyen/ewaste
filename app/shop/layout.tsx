import SiteFooter from "../site-footer";
import { QuoteProvider } from "./quote";
import products from "./products.json";
import "./shop.css";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const listings = products.map(
    ({ slug, model, brand, quantity, pack, image, rrp }) => ({
      slug,
      model,
      brand,
      quantity,
      pack,
      image,
      rrp,
    }),
  );
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <QuoteProvider listings={listings}>
        <main className="shop" id="main">
          {children}
        </main>
      </QuoteProvider>
      <SiteFooter />
    </>
  );
}
