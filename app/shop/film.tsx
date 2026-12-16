"use client";

import { useState } from "react";
type Film = { id: string; title: string };

export function ProductFilms({
  videos,
  brand,
}: {
  videos: Film[];
  brand: string;
}) {
  const [index, select] = useState(0);
  const current = videos[index];
  return (
    <section className="productFilm">
      <div className="container filmLayout">
        <div>
          <div className="shopKicker">{brand} video</div>
          <h2>{current.title}</h2>
          {videos.length > 1 && (
            <div className="filmList" role="group" aria-label="Choose a video">
              {videos.map((v, i) => (
                <button
                  key={v.id}
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                >
                  <span aria-hidden="true">▷</span> {v.title}
                </button>
              ))}
            </div>
          )}
          <a
            href={"https://www.youtube.com/watch?v=" + current.id}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch on YouTube ↗
          </a>
        </div>
        <iframe
          key={current.id}
          width="800"
          height="450"
          title={brand + " — " + current.title}
          loading="lazy"
          src={
            "https://www.youtube-nocookie.com/embed/" + current.id + "?rel=0"
          }
          allow="encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </section>
  );
}
