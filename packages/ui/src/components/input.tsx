import type * as React from "react";

import { Input as InputPrimitive } from "@ui-sdk/react/input";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Input({ className, ...props }: StyledProps<React.ComponentProps<typeof InputPrimitive>>) {
  return (
    <InputPrimitive
      className={cn(
        "h-8 w-full min-w-0 rounded-full border border-transparent bg-input/50 px-4 py-1 text-base transition-[color,box-shadow,background-color] outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground hover:bg-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:pointer-fine:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
