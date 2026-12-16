import type * as React from "react";

import {
  TooltipContent as TooltipContentPrimitive,
  Tooltip as TooltipRoot,
  TooltipShortcut,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Tooltip({ delay = 0, ...props }: React.ComponentProps<typeof TooltipRoot>) {
  return <TooltipRoot delay={delay} {...props} />;
}

function TooltipContent({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof TooltipContentPrimitive>>) {
  return (
    <TooltipContentPrimitive
      className={cn(
        "m-0 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 overflow-visible rounded-xl border-0 bg-foreground px-3 py-1.5 text-xs font-medium text-background shadow-md transition-[opacity,scale] duration-150 ease-out data-ending-style:opacity-0 data-instant:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-opacity",
        className,
      )}
      {...props}
    />
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipShortcut };
