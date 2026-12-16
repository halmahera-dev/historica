import type * as React from "react";

import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator";
import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: StyledProps<React.ComponentProps<typeof SeparatorPrimitive>>) {
  return (
    <SeparatorPrimitive
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
}

export { Separator };
