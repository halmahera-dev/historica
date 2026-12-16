"use client";

import type { ReactNode } from "react";

import { useEffect, useRef } from "react";

/** Swaps the still picture inside it for the wet paint renderer, where motion and WebGL allow. */
export function Paint({ children }: { readonly children: ReactNode }): ReactNode {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    const image = host?.querySelector("img");
    if (!host || !image) return () => {};

    const still = window.matchMedia(
      "(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more)",
    );
    const fail = (): void => {
      host.dataset["static"] = "";
    };
    let run = 0;
    let stop: (() => void) | null = null;
    const sync = (): void => {
      const current = ++run;
      stop?.();
      stop = null;
      if (still.matches) return;
      void import("./wet-paint").then(({ wetPaint }) => {
        if (current === run) stop = wetPaint(host, image, fail);
      }, fail);
    };

    sync();
    still.addEventListener("change", sync);
    return () => {
      run++;
      stop?.();
      still.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {children}
    </div>
  );
}
