"use client";

import Image from "next/image";
import {
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type TouchEvent,
} from "react";
import { photo } from "./catalogue";

export type PhotoView = { key: string; caption: string };
type Gestures = {
  onTouchStart: (event: TouchEvent) => void;
  onTouchEnd: (event: TouchEvent) => void;
};

export function handlePhotoKeys(
  event: KeyboardEvent,
  step: (offset: number) => void,
) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }
}

export function PhotoNavigation({
  index,
  total,
  caption,
  step,
}: {
  index: number;
  total: number;
  caption: string;
  step: (offset: number) => void;
}) {
  return (
    <div className="galleryArrows">
      <button
        type="button"
        aria-label="Previous image"
        onClick={() => step(-1)}
      >
        ←
      </button>
      <span aria-live="polite">
        {index + 1} / {total}
        <span className="sr-only"> {caption}</span>
      </span>
      <button type="button" aria-label="Next image" onClick={() => step(1)}>
        →
      </button>
    </div>
  );
}

export function Expand() {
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
      <path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6" />
    </svg>
  );
}
export function PhotoDialog({
  dialog,
  open,
  onClose,
  name,
  view,
  alt,
  gestures,
  controls,
  onKeyDown,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  open: boolean;
  onClose: () => void;
  name: string;
  view: PhotoView;
  alt: string;
  gestures?: Gestures;
  controls?: ReactNode;
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void;
}) {
  return (
    <dialog
      ref={dialog}
      className="photoDialog"
      aria-label={name + " full size"}
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      <div className="photoTop">
        <strong>{name}</strong>
        <button
          type="button"
          aria-label="Close gallery"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </div>
      {open && (
        <ZoomPhoto
          key={view.key}
          src={photo(view.key)}
          alt={alt}
          gestures={gestures}
        />
      )}
      <div className="photoBottom">
        <span>{view.caption}</span>
        {controls}
      </div>
    </dialog>
  );
}

function ZoomPhoto({
  src,
  alt,
  gestures,
}: {
  src: string;
  alt: string;
  gestures?: Gestures;
}) {
  const [zoom, setZoom] = useState(false);
  return (
    <div className="zoomArea" {...(!zoom ? gestures : undefined)}>
      <button
        type="button"
        className={zoom ? "zoomed" : ""}
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        onClick={(event) => {
          const area = event.currentTarget.parentElement;
          setZoom(!zoom);
          if (area && !zoom) {
            requestAnimationFrame(() => {
              area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
              area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
            });
          }
        }}
      >
        <Image
          src={src}
          alt={alt}
          width={1200}
          height={1000}
          loading="eager"
          unoptimized
        />
      </button>
    </div>
  );
}
