"use client";
import Image from "next/image";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import SiteHeader from "../site-header";
import { contactDetails } from "../contact-details";
import {
  formatAudCents,
  label,
  photo,
  saleAmount,
  salePriceCents,
  type Listing,
} from "./catalogue";

const key = "recore-shop-quote-v1";
type Cart = Record<string, number>;
const Quote = createContext<{
  cart: Cart;
  open: (slug?: string) => void;
} | null>(null);

// Keep the static HTML and first hydration pass identical, then show this tab's list.
const subscribe = () => () => {};
function readCart(listings: Listing[]): Cart {
  if (typeof window === "undefined") return {};
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "{}");
    const restored: Cart = {};
    for (const { slug, quantity } of listings) {
      if (Number.isInteger(saved?.[slug]) && saved[slug] > 0)
        restored[slug] = Math.min(saved[slug], quantity);
    }
    return restored;
  } catch {
    return {};
  }
}

function Bag() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M4 7h16l1 14H3L4 7Z" />
      <path d="M8 9V6a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function AddToQuote({
  item,
  compact = false,
}: {
  item: Listing;
  compact?: boolean;
}) {
  const { cart, open } = useContext(Quote)!;
  const added = !!cart[item.slug];
  return (
    <button
      type="button"
      className={compact ? "shopAdd" : "shopButton"}
      aria-label={`${added ? "View quote list for" : "Add to quote list:"} ${label(item)}`}
      onClick={() => open(item.slug)}
    >
      {compact ? (
        <span aria-hidden="true">{added ? "✓" : "+"}</span>
      ) : (
        <>
          <Bag />
          {added ? "View quote list" : "Add to quote list"}
        </>
      )}
    </button>
  );
}

export function QuoteProvider({
  listings,
  children,
}: {
  listings: Listing[];
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setCart] = useState<Cart>(() => readCart(listings));
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const cart: Cart = hydrated ? items : {};
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle",
  );
  const request = useRef<{ id: string; body: string } | null>(null);
  const sending = state === "sending";
  const selected = listings.filter((item) => Object.hasOwn(cart, item.slug));
  const summary = selected
    .map((item) => `${cart[item.slug]} × ${label(item)}`)
    .join("\n");
  const message = "Please quote for the following equipment:\n" + summary;
  const lines = selected.map((item) => {
    const quantity = cart[item.slug];
    const validQuantity =
      Number.isInteger(quantity) && quantity >= 1 && quantity <= item.quantity;
    return {
      item,
      lineCents: validQuantity ? salePriceCents(item) * quantity : null,
    };
  });
  const valid = lines.every(({ lineCents }) => lineCents !== null);
  const total = valid
    ? formatAudCents(
        lines.reduce((sum, { lineCents }) => sum + (lineCents ?? 0), 0),
      )
    : "—";
  function update(next: Cart) {
    setCart(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Session storage is optional. */
    }
  }
  function open(slug?: string) {
    if (slug && !Object.hasOwn(cart, slug)) update({ ...cart, [slug]: 1 });
    if (state === "sent") setState("idle");
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected.length || !valid || sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("message", message + "\n\n" + data.get("notes"));
    data.delete("notes");
    const body = JSON.stringify(Array.from(data.entries()));
    setState("sending");
    try {
      if (request.current?.body !== body)
        request.current = { id: crypto.randomUUID(), body };
      data.set("submissionId", request.current.id);
      const response = await fetch("/api/enquiry", {
        method: "POST",
        body: data,
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok || !(await response.json()).ok)
        throw new Error("Unconfirmed submission");
      form.reset();
      request.current = null;
      update({});
      setState("sent");
    } catch {
      setState("failed");
    }
  }
  return (
    <Quote.Provider value={{ cart, open }}>
      <SiteHeader
        action={
          <button
            className="button small nav-cta shopBag"
            onClick={() => open()}
          >
            <Bag />
            Quote list ({selected.length})
          </button>
        }
      />
      {children}
      <dialog
        className="shopDrawer"
        aria-labelledby="quoteTitle"
        ref={dialog}
        onCancel={(e) => {
          if (sending) e.preventDefault();
        }}
        onClick={(e) => {
          if (e.target === dialog.current && !sending) dialog.current.close();
        }}
      >
        <div className="shopPanel">
          <header>
            <h2 id="quoteTitle">Your quote list</h2>
            <button
              type="button"
              disabled={sending}
              aria-label="Close quote list"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </header>
          {selected.length === 0 ? (
            <div role="status">
              <p>
                {state === "sent"
                  ? "Thanks, your request has been sent to Recore. We’ll contact you about availability and delivery."
                  : "Your list is empty. Add equipment to enquire about one or more items."}
              </p>
              <button
                className="shopButton"
                onClick={() => dialog.current?.close()}
              >
                Continue browsing
              </button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <p>Choose your quantities. All prices include GST.</p>
              <fieldset disabled={sending}>
                {lines.map(({ item, lineCents }) => (
                  <div className="shopLine" key={item.slug}>
                    <Image
                      src={photo(item.image)}
                      alt=""
                      width={62}
                      height={62}
                      unoptimized
                    />
                    <div>
                      <strong>{label(item)}</strong>
                      <small className="quoteItemPrice">
                        {saleAmount(item)} per {item.pack ? "pack" : "unit"}
                      </small>
                      <button
                        type="button"
                        aria-label={"Remove " + label(item)}
                        onClick={() => {
                          const next = { ...cart };
                          delete next[item.slug];
                          update(next);
                          setState("idle");
                        }}
                      >
                        Remove
                      </button>
                    </div>
                    <label>
                      {item.pack ? "Packs" : "Qty"} (max {item.quantity})
                      <input
                        aria-label={"Quantity for " + label(item)}
                        id={"qty-" + item.slug}
                        type="number"
                        inputMode="numeric"
                        required
                        min={1}
                        max={item.quantity}
                        value={cart[item.slug] || ""}
                        onChange={(e) =>
                          update({
                            ...cart,
                            [item.slug]: Number(e.target.value),
                          })
                        }
                      />
                    </label>
                    <div className="quoteLineTotal">
                      <span>Line total</span>
                      <strong>
                        {lineCents === null ? "—" : formatAudCents(lineCents)}
                      </strong>
                    </div>
                  </div>
                ))}
                {!valid && (
                  <p role="alert">
                    Enter a whole quantity between 1 and the listed maximum for
                    each item.
                  </p>
                )}
                <div className="quoteTotals" aria-live="polite">
                  <dl>
                    <div>
                      <dt>Subtotal</dt>
                      <dd>{total}</dd>
                    </div>
                    <div className="quoteTotal">
                      <dt>
                        Total <span>incl. GST</span>
                      </dt>
                      <dd>{total}</dd>
                    </div>
                  </dl>
                  <p>
                    Equipment total. We’ll confirm any delivery charges with
                    your quote.
                  </p>
                </div>
                <input type="hidden" name="service" value="purchase" />
                <input
                  hidden
                  type="text"
                  autoComplete="off"
                  name="website"
                  tabIndex={-1}
                />
                <label>
                  Name
                  <input
                    name="name"
                    autoComplete="name"
                    maxLength={80}
                    required
                    pattern=".*\S.*"
                  />
                </label>
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </label>
                <label>
                  Suburb or postcode
                  <input
                    name="location"
                    autoComplete="postal-code"
                    maxLength={120}
                    required
                    pattern=".*\S.*"
                  />
                </label>
                <label>
                  Notes (optional)
                  <textarea
                    name="notes"
                    maxLength={1000}
                    rows={2}
                    placeholder="Delivery, collection or compatibility questions"
                  />
                </label>
                <button className="shopButton" type="submit">
                  {sending ? "Sending…" : "Request a quote"}{" "}
                  <span aria-hidden="true">→</span>
                </button>
              </fieldset>
              {state === "failed" && (
                <p role="alert">
                  We couldn’t confirm delivery. Your list is still here. Try
                  again or contact Recore directly.
                </p>
              )}
              {valid && (
                <div className="shopDirect">
                  <a
                    href={`mailto:${contactDetails.email}?subject=Equipment%20quote&body=${encodeURIComponent(message)}`}
                  >
                    Email list
                  </a>
                  <a
                    href={`https://wa.me/${contactDetails.whatsappNumber}?text=${encodeURIComponent(message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp list ↗
                  </a>
                </div>
              )}
            </form>
          )}
          <a href={contactDetails.phoneHref}>Call {contactDetails.phone}</a>
        </div>
      </dialog>
    </Quote.Provider>
  );
}
