"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { photo } from "./catalogue";
import {
  Expand,
  handlePhotoKeys,
  PhotoDialog,
  PhotoNavigation,
  type PhotoView,
} from "./photo-dialog";

export function ProductScene({
  name,
  views,
  isPhone,
}: {
  name: string;
  views: PhotoView[];
  isPhone: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const sceneIndex = views.length - 1;
  const [index, setIndex] = useState(sceneIndex);
  const scene = views[sceneIndex];
  const current = views[index];
  function step(offset: number) {
    setIndex((i) => (i + offset + views.length) % views.length);
  }

  return (
    <>
      <button
        type="button"
        aria-label={"Expand image — " + scene.caption}
        aria-haspopup="dialog"
        className={isPhone ? "productScene phoneFamily" : "productScene"}
        onClick={() => {
          setIndex(sceneIndex);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Image src={photo(scene.key)} fill unoptimized alt={scene.caption} />
        {isPhone && <small>{scene.caption}</small>}
        <span aria-hidden="true">
          <Expand />
        </span>
      </button>
      <PhotoDialog
        dialog={dialog}
        open={open}
        onClose={() => setOpen(false)}
        name={name}
        view={current}
        alt={name + " — " + current.caption}
        onKeyDown={(event) => handlePhotoKeys(event, step)}
        controls={
          <PhotoNavigation
            index={index}
            total={views.length}
            caption={current.caption}
            step={step}
          />
        }
      />
    </>
  );
}
