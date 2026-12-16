import type { ReactNode } from "react";

export default function Page(): ReactNode {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="type-display">Saga</h1>
      <p className="max-w-md type-lead text-muted-foreground">
        A history project for Burn The Chat. Nothing is built yet.
      </p>
    </main>
  );
}
