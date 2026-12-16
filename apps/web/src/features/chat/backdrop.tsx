import type { ReactNode } from "react";

import { getImageProps } from "next/image";

import { Paint } from "@/features/chat/paint";

import arcadia from "./arcadia.webp";

/** The painting along the bottom of a new chat, below the content marked `data-horizon-anchor`. */
export function Backdrop(): ReactNode {
  const { props } = getImageProps({
    src: arcadia,
    alt: "",
    fill: true,
    sizes: "(max-aspect-ratio: 11/10) 111vh, 100vw",
    loading: "eager",
    fetchPriority: "low",
  });

  return (
    <Paint>
      <div className="backdrop-horizon absolute inset-x-0 bottom-0">
        <img {...props} alt="" className="object-cover" />
      </div>
    </Paint>
  );
}
