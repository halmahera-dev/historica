import type * as React from "react";

import {
  PopoverContent as PopoverContentPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
} from "@ui-sdk/react/popover";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function PopoverContent({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof PopoverContentPrimitive>>) {
  return (
    <PopoverContentPrimitive
      className={cn(
        "m-0 max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-[24px] border-0 bg-popover p-3 text-popover-foreground shadow-md transition-[opacity,scale] duration-200 ease-out data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-95 motion-safe:data-starting-style:scale-95",
        className,
      )}
      {...props}
    />
  );
}

function PopoverTitle({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof PopoverTitlePrimitive>>) {
  return <PopoverTitlePrimitive className={cn("px-2 pt-1 type-title", className)} {...props} />;
}

export { Popover, PopoverTrigger } from "@ui-sdk/react/popover";
export { PopoverContent, PopoverTitle };
