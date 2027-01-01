"use client";

import { useEffect, useRef } from "react";
import "./lal-chowk.css";

const BASE = "/lal-chowk";

/**
 * A small playable Lal Chowk. The code and map are plain files in public/lal-chowk,
 * and the map and three.js load only after someone presses the button.
 */
export function LalChowk() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: { destroy: () => void } | undefined;
    let left = false;
    const script = `${BASE}/js/play.js`;
    void import(/* webpackIgnore: true */ script)
      .then(({ mount }) => {
        if (left || !box.current) return;
        game = mount(box.current, {
          data: `${BASE}/data`,
          poster: `${BASE}/poster.webp`,
        });
      })
      .catch(console.error);
    return () => {
      left = true;
      game?.destroy();
    };
  }, []);

  return (
    <div className="not-prose my-6">
      <div
        ref={box}
        className="k-play"
        role="group"
        aria-label="Playable Lal Chowk"
      />
    </div>
  );
}
