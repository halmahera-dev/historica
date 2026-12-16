import type * as React from "react";

import { ProgressIndicator, Progress as ProgressRoot, ProgressTrack } from "@ui-sdk/react/progress";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Progress({ className, ...props }: StyledProps<React.ComponentProps<typeof ProgressRoot>>) {
  return (
    <ProgressRoot {...props}>
      <ProgressTrack className={cn("h-1.5 overflow-hidden rounded-full bg-input", className)}>
        <ProgressIndicator className="h-full rounded-full bg-brand transition-[width] duration-100 ease-linear motion-reduce:transition-none" />
      </ProgressTrack>
    </ProgressRoot>
  );
}

export { Progress };
