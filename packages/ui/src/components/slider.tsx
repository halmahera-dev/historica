import type * as React from "react";

import {
  SliderControl,
  SliderIndicator,
  Slider as SliderRoot,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Slider({
  className,
  defaultValue,
  value,
  ...props
}: StyledProps<React.ComponentProps<typeof SliderRoot>>) {
  const values = value ?? defaultValue ?? 0;
  const thumbs = Array.isArray(values) ? values.length : 1;

  return (
    <SliderRoot
      className={cn(
        "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
        className,
      )}
      defaultValue={defaultValue}
      value={value}
      thumbAlignment="edge"
      {...props}
    >
      <SliderControl className="flex w-full touch-none items-center py-1 select-none data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-disabled:opacity-50">
        <SliderTrack className="relative grow rounded-full bg-input/90 shadow-[inset_0_1px_2px_var(--edge-shade)] select-none data-[orientation=horizontal]:h-2 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2">
          <SliderIndicator className="rounded-full bg-primary select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
          {Array.from({ length: thumbs }, (_, index) => (
            <SliderThumb
              key={index}
              index={index}
              className="block h-4 w-6 shrink-0 rounded-full bg-primary sheen shadow-[0_1px_2px_rgb(0_0_0/0.2)] ring-1 ring-border transition-[color,box-shadow,background-color] select-none not-dark:bg-clip-padding hover:ring-4 hover:ring-ring/40 has-focus-visible:ring-4 has-focus-visible:ring-ring/40 data-[orientation=vertical]:h-6 data-[orientation=vertical]:w-4 data-disabled:pointer-events-none data-disabled:opacity-50"
            />
          ))}
        </SliderTrack>
      </SliderControl>
    </SliderRoot>
  );
}

export { Slider };
