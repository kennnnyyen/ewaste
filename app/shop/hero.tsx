"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { photo } from "./catalogue";

type Slide = { slug: string; model: string; banner: string; dark: boolean };

export function ShopHero({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [reduced, setReduced] = useState(false);
  const region = useRef<HTMLElement>(null);
  const slide = slides[index];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(preference.matches);
    onChange();
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reduced || hovering) return;
    const timer = window.setInterval(() => {
      if (
        !document.hidden &&
        region.current &&
        region.current.getBoundingClientRect().bottom > 80
      )
        setIndex((i) => (i + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [paused, reduced, hovering, slides.length]);

  function go(step: number) {
    setPaused(true);
    setIndex((i) => (i + step + slides.length) % slides.length);
  }

  return (
    <section
      ref={region}
      className={`shopHero${slide.dark ? " shopDark" : ""}`}
      aria-label="Featured equipment"
      aria-roledescription="carousel"
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setPaused(true);
      }}
    >
      {slides.map(({ slug, banner, model }, i) => (
        <Image
          key={slug}
          alt={`TP-Link ${model}`}
          src={photo(banner)}
          aria-hidden={index !== i}
          fill
          sizes="(max-width: 600px) 650px, 100vw"
          fetchPriority={i === 0 ? "high" : "low"}
          loading="eager"
        />
      ))}
      <div className="container">
        <div className="shopKicker">Recore &nbsp; / &nbsp; Melbourne</div>
        <h1>
          The tech <em>shop.</em>
        </h1>
        <p>
          Brand-new TP-Link networking gear and Cisco VoIP phones. Get a quote
          for one item or a full rollout.
        </p>
        <a className="shopButton" href="#catalogue">
          Browse equipment <span aria-hidden="true">↓</span>
        </a>
        <div className="featureControls">
          <span aria-live={paused || reduced ? "polite" : "off"}>
            <Link
              className="shopFeature"
              href={"/shop/" + slide.slug}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
            >
              TP-Link {slide.model} <span aria-hidden="true">↗</span>
            </Link>
          </span>
          <div className="featureSteps">
            <button
              onClick={() => go(-1)}
              aria-label="Previous featured product"
            >
              ←
            </button>
            <span aria-hidden="true">
              {index + 1} / {slides.length}
            </span>
            <button onClick={() => go(1)} aria-label="Next featured product">
              →
            </button>
            {!reduced && (
              <button
                className="featureToggle"
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                onClick={() => setPaused((v) => !v)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d={
                      paused ? "M3 1l11 7-11 7z" : "M3 2h3v12H3zM10 2h3v12h-3z"
                    }
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
