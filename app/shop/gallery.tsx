"use client";

import Image from "next/image";
import { useRef, useState, type TouchEvent } from "react";
import { photo } from "./catalogue";
import {
  Expand,
  handlePhotoKeys,
  PhotoDialog,
  PhotoNavigation,
  type PhotoView,
} from "./photo-dialog";

export function Gallery({
  name,
  views,
  pack,
}: {
  name: string;
  views: PhotoView[];
  pack: number;
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const current = views[index];
  const alt = name + " — " + current.caption;
  const wide = index === views.length - 1;
  function change(i: number) {
    setIndex((i + views.length) % views.length);
  }
  function step(offset: number) {
    setIndex(
      (currentIndex) => (currentIndex + offset + views.length) % views.length,
    );
  }
  function swipe(event: TouchEvent) {
    if (start.current) {
      const t = event.changedTouches[0],
        dx = t.clientX - start.current.x;
      if (
        Math.abs(dx) > 48 &&
        Math.abs(dx) > Math.abs(t.clientY - start.current.y)
      )
        step(dx > 0 ? -1 : 1);
    }
    start.current = null;
  }
  const gestures = {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      start.current =
        e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd: swipe,
  };
  const controls = (
    <PhotoNavigation
      index={index}
      total={views.length}
      caption={current.caption}
      step={step}
    />
  );

  return (
    <section
      aria-label={name + " photos"}
      className="gallery"
      onKeyDown={(event) => handlePhotoKeys(event, step)}
    >
      <div className="photoStage" {...gestures}>
        <button
          className={wide ? "photoView wideView" : "photoView"}
          aria-label={"Expand image — " + alt}
          onClick={() => {
            setOpen(true);
            dialog.current?.showModal();
          }}
        >
          <Image
            key={current.key}
            src={photo(current.key)}
            alt={alt}
            fill
            unoptimized
            loading="eager"
            fetchPriority="high"
          />
          <span className="expandIcon">
            <Expand />
          </span>
        </button>
        <span className="shopCondition">Brand new</span>
        {controls}
      </div>
      <div className="photoRail" role="group" aria-label="Choose product image">
        {views.map(({ key, caption }, i) => (
          <button
            key={key}
            onClick={() => change(i)}
            aria-label={"Show " + caption}
            aria-pressed={i === index}
            title={caption}
          >
            <Image
              src={photo(key)}
              alt=""
              width={110}
              height={88}
              unoptimized
              fetchPriority="low"
            />
          </button>
        ))}
      </div>
      {pack > 0 && (
        <p className="shopNote">
          Images show the model. Each pack contains {pack}{" "}
          {pack === 1 ? "unit" : "units"}.
        </p>
      )}
      <PhotoDialog
        dialog={dialog}
        open={open}
        onClose={() => setOpen(false)}
        name={name}
        view={current}
        alt={alt}
        gestures={gestures}
        controls={controls}
      />
    </section>
  );
}
