import type * as React from "react";

import { Radio, RadioGroup } from "@ui-sdk/react/radio";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Segmented<TValue extends string>({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof RadioGroup<TValue>>>) {
  return (
    <RadioGroup<TValue>
      data-slot="segmented"
      className={cn(
        "inline-flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-full bg-accent p-0.5",
        className,
      )}
      {...props}
    />
  );
}

function SegmentedItem({ className, ...props }: StyledProps<React.ComponentProps<typeof Radio>>) {
  return (
    <Radio
      data-slot="segmented-item"
      className={cn(
        "inline-flex h-7 pressable items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 data-checked:bg-card data-checked:text-foreground data-checked:shadow-card data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Segmented, SegmentedItem };
