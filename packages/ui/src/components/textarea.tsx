import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@workspace/ui/lib/utils";

const textareaVariants = cva(
  "flex field-sizing-content w-full resize-none rounded-2xl border border-transparent bg-input/50 text-base transition-[color,box-shadow,background-color] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:pointer-fine:text-sm",
  {
    variants: {
      density: {
        default: "min-h-16 px-3 py-3",
        compact:
          "max-h-16 min-h-10 overflow-y-auto px-3 py-2 md:pointer-fine:max-h-15 md:pointer-fine:min-h-9",
      },
    },
    defaultVariants: {
      density: "default",
    },
  },
);

function Textarea({
  className,
  density = "default",
  ...props
}: React.ComponentProps<"textarea"> & VariantProps<typeof textareaVariants>) {
  return (
    <textarea
      data-slot="textarea"
      data-density={density}
      className={cn(textareaVariants({ density }), className)}
      {...props}
    />
  );
}

export { Textarea };
