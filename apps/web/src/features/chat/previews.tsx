import type { ReactNode } from "react";

const route = "M46 19C34 33 32 57 44 63c12 6 30-2 43-9 8-4 16-12 20-22";

/** A voyage drawn over coastlines. */
export function MapPreview(): ReactNode {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 72"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full wipe-in text-muted-foreground stagger-0"
    >
      <g fill="currentColor" opacity="0.16">
        <path d="M8 10c9-6 22-5 26 3 3 6-4 9-6 15-2 7 6 10 3 18-2 7-7 16-12 15-6-1-3-12-8-19-4-6-10-8-10-17 0-7 2-11 7-15Z" />
        <path d="M58 9c12-6 31-7 45-1 10 4 14 12 7 17-6 4-15 0-20 6-5 7 0 15-7 19-8 4-12-6-14-13-2-6-12-7-15-15-2-5-1-10 4-13Z" />
        <path d="M94 49c6-4 16-3 18 3 2 7-6 11-13 10-7-1-10-9-5-13Z" />
      </g>
      <mask id="map-preview-route" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="72">
        <path
          d={route}
          pathLength="1"
          stroke="currentColor"
          strokeWidth="6"
          strokeDasharray="1 2"
          className="text-brand-foreground playing:animate-sail"
        />
      </mask>
      <g className="text-brand-text" stroke="currentColor" strokeWidth="1.5">
        <path d={route} strokeDasharray="1 4" mask="url(#map-preview-route)" />
        <circle cx="46" cy="19" r="2.5" />
        <circle
          cx="107"
          cy="32"
          r="3.5"
          fill="currentColor"
          stroke="none"
          className="playing:animate-draw"
        />
      </g>
    </svg>
  );
}

/** A volcano over the hours of one day, scrubbed most of the way through. */
export function TimelinePreview(): ReactNode {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 72"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full wipe-in text-muted-foreground stagger-1"
    >
      <path d="M14 48 48 17h9l35 31Z" fill="currentColor" opacity="0.16" />
      <g className="text-brand-text" fill="currentColor">
        <circle
          cx="53"
          cy="10"
          r="5"
          opacity="0.28"
          className="origin-self stagger-0 playing:animate-puff"
        />
        <circle
          cx="64"
          cy="7"
          r="6.5"
          opacity="0.2"
          className="origin-self stagger-1 playing:animate-puff"
        />
        <circle
          cx="77"
          cy="10"
          r="8"
          opacity="0.14"
          className="origin-self stagger-2 playing:animate-puff"
        />
        <circle
          cx="91"
          cy="16"
          r="9"
          opacity="0.09"
          className="origin-self stagger-3 playing:animate-puff"
        />
      </g>
      <g stroke="currentColor" strokeWidth="1.5">
        <path d="M10 61h100" opacity="0.3" />
        <path d="M10 57v8M35 58v6M60 58v6M85 58v6M110 57v8" opacity="0.3" />
      </g>
      <g className="text-brand-text">
        <path
          d="M10 61h67"
          pathLength="1"
          strokeDasharray="1 2"
          stroke="currentColor"
          strokeWidth="2"
          className="playing:animate-trace"
        />
        <circle cx="77" cy="61" r="4.5" fill="currentColor" className="playing:animate-scrub" />
      </g>
    </svg>
  );
}

/** A colossal statue beside a person, to scale. */
export function ScalePreview(): ReactNode {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 72"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full wipe-in text-muted-foreground stagger-2"
    >
      <g className="origin-colossus playing:animate-grow">
        <g fill="currentColor" opacity="0.28">
          <circle cx="51" cy="14" r="5" />
          <path d="M43 21h16l3 20h-5l-1-11v34h-5V44h-1v20h-5V30l-2 11h-4l4-20Z" />
        </g>
        <g stroke="currentColor" strokeWidth="2.5" opacity="0.28">
          <path d="m58 23 10-13" />
        </g>
      </g>
      <path d="M12 65h96" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
      <path d="M28 9v55M24 9h8M24 64h8" stroke="currentColor" strokeWidth="1.25" opacity="0.6" />
      <g className="text-brand-text" fill="currentColor">
        <circle cx="86" cy="58" r="1.75" />
        <path d="M84 60.5h4V65h-4Z" />
        <circle
          cx="86"
          cy="59.5"
          r="10"
          opacity="0.12"
          className="origin-self playing:animate-spot"
        />
      </g>
    </svg>
  );
}

/** Lifespans stacked on one axis, with a single life highlighted. */
export function LifespansPreview(): ReactNode {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 72"
      fill="none"
      strokeLinecap="round"
      className="w-full wipe-in text-muted-foreground stagger-3"
    >
      <path
        d="M47 6v60M87 6v60"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="1 4"
        opacity="0.5"
      />
      <g stroke="currentColor" strokeWidth="6" opacity="0.22">
        <path d="M13 14h53" className="stagger-0 playing:animate-slide-right" />
        <path d="M58 46h48" className="stagger-1 playing:animate-slide-left" />
        <path d="M28 60h43" className="stagger-2 playing:animate-slide-right" />
      </g>
      <g className="text-brand-text" stroke="currentColor" strokeWidth="6">
        <path
          d="M47 30h40"
          pathLength="1"
          strokeDasharray="1 2"
          className="playing:animate-trace-late"
        />
      </g>
    </svg>
  );
}
