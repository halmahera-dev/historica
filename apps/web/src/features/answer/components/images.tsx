"use client";

import type { ReactNode } from "react";

import { createContext, useContext, useEffect, useState } from "react";
import { z } from "zod";

import { Badge } from "@workspace/ui/components/badge";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";

import type { ResolvedImage } from "../image-lookup";
import { VisualPanel, readText } from "./shared";

const imageResponseSchema = z.object({
  image: z
    .object({
      title: z.string(),
      url: z.string(),
      width: z.number(),
      height: z.number(),
      pageUrl: z.string(),
    })
    .nullable()
    .optional(),
});

const imageCache = new Map<string, ResolvedImage | null>();
const typingPauseMs = 350;

const ImageStreamingContext = createContext(false);

/** Passes the current streaming state to image resolvers without requiring an active OpenUI renderer. */
export function ImageStreamingProvider({
  isStreaming,
  children,
}: {
  readonly isStreaming: boolean;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <ImageStreamingContext.Provider value={isStreaming}>{children}</ImageStreamingContext.Provider>
  );
}

async function fetchResolvedImage(
  query: string,
  signal: AbortSignal,
): Promise<ResolvedImage | null> {
  const response = await fetch(`/api/image?q=${encodeURIComponent(query)}`, { signal });
  if (!response.ok) {
    return null;
  }
  const parsed = imageResponseSchema.safeParse(await response.json());
  return parsed.success ? (parsed.data.image ?? null) : null;
}

type ImageState =
  | { readonly status: "idle" }
  | { readonly status: "loading" }
  | { readonly status: "loaded"; readonly image: ResolvedImage }
  | { readonly status: "empty" };

function useResolvedImage(rawQuery: string | undefined): ImageState {
  const query = rawQuery?.trim() ?? "";
  const pauseMs = useContext(ImageStreamingContext) ? typingPauseMs : 0;
  const [result, setResult] = useState<{
    readonly query: string;
    readonly image: ResolvedImage | null;
  } | null>(null);

  useEffect(() => {
    if (query.length < 2 || imageCache.has(query)) {
      return undefined;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void fetchResolvedImage(query, controller.signal)
        .then((image) => {
          imageCache.set(query, image);
          setResult({ query, image });
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setResult({ query, image: null });
          }
        });
    }, pauseMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, pauseMs]);

  if (query.length < 2) {
    return { status: "idle" };
  }
  if (imageCache.has(query)) {
    const cached = imageCache.get(query) ?? null;
    return cached ? { status: "loaded", image: cached } : { status: "empty" };
  }
  if (result?.query === query) {
    return result.image ? { status: "loaded", image: result.image } : { status: "empty" };
  }
  return { status: "loading" };
}

function ImageFrame({
  state,
  alt,
  compact = false,
}: {
  readonly state: ImageState;
  readonly alt: string;
  readonly compact?: boolean;
}): ReactNode {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (state.status === "loading" || state.status === "idle") {
    return (
      <div className="overflow-hidden rounded-3xl">
        <Skeleton className={cn("w-full", compact ? "aspect-4/3" : "h-64 sm:h-72")} />
      </div>
    );
  }

  if (state.status === "empty" || failedUrl === state.image.url) {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-center rounded-3xl bg-accent px-4 text-center text-xs text-muted-foreground",
          compact ? "aspect-4/3" : "h-44",
        )}
      >
        <span>No verified image found</span>
      </div>
    );
  }

  const portrait = state.image.height > state.image.width * 1.15;

  return (
    <div className="overflow-hidden rounded-3xl bg-accent">
      <img
        src={state.image.url}
        alt={alt}
        width={state.image.width}
        height={state.image.height}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(state.image.url)}
        className={cn(
          "block w-full appear",
          compact
            ? "aspect-4/3 object-cover object-top"
            : portrait
              ? "max-h-96 object-contain"
              : "max-h-96 object-cover",
        )}
      />
    </div>
  );
}

/** Optional portrait thumbnail for Witness cards, falling back to monogram initials. */
export function WitnessPortrait({
  query,
  name,
  initials,
}: {
  readonly query?: string;
  readonly name: string;
  readonly initials: string;
}): ReactNode {
  const state = useResolvedImage(query);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (state.status === "loaded" && failedUrl !== state.image.url) {
    return (
      <img
        src={state.image.url}
        alt={name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(state.image.url)}
        className="size-11 shrink-0 rounded-xl bg-accent object-cover object-top inset-ring-1 inset-ring-border"
      />
    );
  }

  return (
    <div
      aria-hidden
      className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/12 text-sm font-medium tracking-tight text-brand-text inset-ring-1 inset-ring-brand/24"
    >
      {initials}
    </div>
  );
}

/** Single verified historical photograph, painting, or artifact resolved through Wikipedia. */
export function ImageCardView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const query = readText(props["query"]);
  const caption = readText(props["caption"]);
  const credit = readText(props["credit"]);
  const state = useResolvedImage(query);
  const sourceUrl = state.status === "loaded" ? state.image.pageUrl : undefined;
  const sourceLabel = state.status === "loaded" ? state.image.title : undefined;

  return (
    <VisualPanel
      title={title}
      action={
        <Badge variant="secondary">
          <span>Photo</span>
        </Badge>
      }
    >
      <figure className="flex flex-col gap-3">
        <ImageFrame state={state} alt={caption ?? title ?? query ?? "Historical image"} />
        {caption || credit || sourceUrl ? (
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <span className="type-caption text-muted-foreground">{caption ?? credit ?? ""}</span>
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                {credit ? `${credit}, Wikipedia` : `Wikipedia: ${sourceLabel}`}
              </a>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    </VisualPanel>
  );
}

/** Side-by-side comparison of two verified historical images, stacking on phones. */
export function ImagePairView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const leftLabel = readText(props["leftLabel"]) ?? "First";
  const leftQuery = readText(props["leftQuery"]);
  const leftCaption = readText(props["leftCaption"]);
  const rightLabel = readText(props["rightLabel"]) ?? "Second";
  const rightQuery = readText(props["rightQuery"]);
  const rightCaption = readText(props["rightCaption"]);

  const leftState = useResolvedImage(leftQuery);
  const rightState = useResolvedImage(rightQuery);

  const items = [
    {
      key: "left",
      label: leftLabel,
      caption: leftCaption,
      query: leftQuery,
      state: leftState,
      variant: "secondary" as const,
    },
    {
      key: "right",
      label: rightLabel,
      caption: rightCaption,
      query: rightQuery,
      state: rightState,
      variant: "brand" as const,
    },
  ];

  return (
    <VisualPanel title={title}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <figure key={item.key} className="flex min-w-0 flex-col gap-2.5">
            <Badge variant={item.variant}>{item.label}</Badge>
            <ImageFrame
              state={item.state}
              alt={item.caption ?? item.label ?? item.query ?? "Historical image"}
              compact
            />
            {item.caption || item.state.status === "loaded" ? (
              <figcaption className="flex flex-col gap-1 px-0.5">
                {item.caption ? (
                  <span className="type-caption text-muted-foreground">{item.caption}</span>
                ) : null}
                {item.state.status === "loaded" ? (
                  <a
                    href={item.state.image.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-fit text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                  >
                    {`Wikipedia: ${item.state.image.title}`}
                  </a>
                ) : null}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </VisualPanel>
  );
}
