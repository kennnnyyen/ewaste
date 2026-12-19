"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { count, label, photo, salePriceCents, stockDate } from "./catalogue";
import products from "./products.json";
import { AddToQuote } from "./quote";
import { ShopPrice } from "./shop-price";

const categories = [
  "All",
  "Routers",
  "Mesh Wi-Fi",
  "Modems & SIM",
  "Access points",
  "Extenders & kits",
  "VoIP phones",
];
const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export default function Browse() {
  const [query, search] = useState("");
  const [category, filter] = useState("All");
  const [sort, order] = useState("Featured");
  const terms = query
    .toLowerCase()
    .replace(/wi[ -]?fi\s+(\d)/g, "wifi$1")
    .replace(/(\d)\s+pack/g, "$1pack")
    .split(/\s+/)
    .map(normalise);
  const visible = products.filter((item) => {
    const text = normalise(
      [
        label(item),
        item.category,
        item.kind,
        item.spec,
        item.ports,
        item.model.startsWith("EAP") ? "Omada" : "",
      ].join(" "),
    );
    return (
      (category === "All" || item.category === category) &&
      terms.every((t) => text.includes(t))
    );
  });
  if (sort === "Name A–Z")
    visible.sort((a, b) =>
      label(a).localeCompare(label(b), "en-AU", { numeric: true }),
    );
  if (sort === "Price low to high")
    visible.sort((a, b) => salePriceCents(a) - salePriceCents(b));
  if (sort === "Price high to low")
    visible.sort((a, b) => salePriceCents(b) - salePriceCents(a));
  if (sort === "Most stock") visible.sort((a, b) => b.quantity - a.quantity);

  return (
    <section
      id="catalogue"
      className="container shopBrowse"
      aria-label="Equipment catalogue"
    >
      <div className="shopTools">
        <div className="shopFilters" role="group" aria-label="Category">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => filter(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <select
          name="category"
          className="shopSelect"
          value={category}
          onChange={(e) => filter(e.target.value)}
          aria-label="Category"
        >
          {categories.map((c) => (
            <option value={c} key={c}>
              {c === "All" ? "All gear" : c}
            </option>
          ))}
        </select>
        <label className="shopSearch">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            name="search"
            placeholder="Search"
            aria-label="Search equipment"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="shopResults">
        <span role="status">
          {visible.length} {visible.length === 1 ? "product" : "products"}
          <span> · Stock at {stockDate} · Prices in AUD, incl. GST</span>
        </span>
        <label>
          Sort by{" "}
          <select
            name="sort"
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            <option>Featured</option>
            <option>Name A–Z</option>
            <option>Most stock</option>
            <option>Price low to high</option>
            <option>Price high to low</option>
          </select>
        </label>
      </div>
      <p className="mobileStock">Stock at {stockDate} · Prices incl. GST</p>
      {!visible.length ? (
        <div className="shopEmpty">
          <h2>No matches</h2>
          <p>Try a shorter model number or check all categories.</p>
          <button
            className="shopButton"
            onClick={() => {
              filter("All");
              search("");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="shopGrid">
          {visible.map((item) => (
            <article key={item.slug} data-category={item.category}>
              <Link href={"/shop/" + item.slug} prefetch={false}>
                <span className="shopBrand">{item.brand}</span>
                <div className="shopTile" data-photo={item.image}>
                  <Image src={photo(item.image)} alt="" fill unoptimized />
                </div>
                <h2>
                  {item.model}
                  {item.pack ? ` · ${item.pack}‑pack` : ""}
                </h2>
                <p>
                  {item.kind} · {item.spec.split(" · ")[0]}
                </p>
                <ShopPrice compact item={item} />
                <span className="shopStock">
                  {item.quantity > 0 ? count(item) + " left" : "Out of stock"}
                </span>
              </Link>
              {item.quantity > 0 && <AddToQuote compact item={item} />}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
