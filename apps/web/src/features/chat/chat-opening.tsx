import type { ReactNode } from "react";

import { Skeleton } from "@workspace/ui/components/skeleton";
import { Spinner } from "@workspace/ui/components/spinner";

/** The saved chat screen while its page loads, with the composer's place held. */
export function ChatOpening(): ReactNode {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pt-14 md:pt-20">
      <div className="flex flex-1 flex-col pb-8">
        <div className="my-auto">
          <Spinner className="mx-auto size-6" />
        </div>
      </div>
      <div className="sticky bottom-0 pt-2 pb-safe-4">
        <Skeleton className="mx-auto h-13 w-full max-w-3xl" />
      </div>
    </main>
  );
}
