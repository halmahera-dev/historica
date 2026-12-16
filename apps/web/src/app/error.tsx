"use client";

import type { ReactNode } from "react";

import { Button } from "@workspace/ui/components/button";

export default function ErrorPage({ reset }: { readonly reset: () => void }): ReactNode {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-4 py-20 sm:px-8">
      <h1 className="type-headline">Something went wrong.</h1>
      <p className="type-lead text-muted-foreground">This page did not load. Try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
