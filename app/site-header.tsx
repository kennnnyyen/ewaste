"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Wordmark from "./recore-wordmark";

export default function SiteHeader({ action }: { action?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  function closeAndFocus(href: string) {
    setOpen(false);
    if (pathname === "/" && href.startsWith("/#")) {
      // Keep the normal fragment navigation but move keyboard focus out of
      // the collapsing disclosure and onto the destination.
      const target = document.getElementById(href.slice(2));
      window.requestAnimationFrame(() =>
        target?.focus({ preventScroll: true }),
      );
    }
  }
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className="header">
      <div className="container nav">
        <Link
          className="brand"
          href="/"
          aria-label="Recore home"
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </Link>
        {!action && (
          <Link
            className="button small nav-cta nav-cta-mobile"
            href="/#contact"
            onClick={() => closeAndFocus("/#contact")}
          >
            Get a quote
          </Link>
        )}
        <button
          type="button"
          ref={button}
          className="menu-button"
          aria-controls="primary-navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
          <span className="menu-lines" aria-hidden="true" />
        </button>
        <nav
          id="primary-navigation"
          className={`nav-links ${open ? "open" : ""}`}
          aria-label="Primary navigation"
        >
          {[
            ["What we recycle", "/#products"],
            ["Our services", "/#services"],
            ["How it works", "/#process"],
            ["FAQs", "/#faq"],
            ["Shop", "/shop"],
            ["Field notes", "/blogs"],
            ["Contact us", "/#contact"],
          ].map(([label, href]) => (
            <Link
              href={href}
              key={href}
              aria-current={
                href === "/shop" &&
                (pathname === href || pathname.startsWith("/shop/"))
                  ? "location"
                  : undefined
              }
              onClick={() => closeAndFocus(href)}
            >
              {label}
            </Link>
          ))}
        </nav>
        {action ?? (
          <Link
            className="button small nav-cta nav-cta-desktop"
            href="/#contact"
            onClick={() => closeAndFocus("/#contact")}
          >
            Get a quote
          </Link>
        )}
      </div>
    </header>
  );
}
