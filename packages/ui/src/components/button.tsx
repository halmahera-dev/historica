import type * as React from "react";

import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 pressable items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-button duration-150 ease-press outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 aria-haspopup:active:scale-100 aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary sheen text-primary-foreground hover:bg-foreground",
        brand: "bg-brand sheen text-brand-foreground hover:bg-brand/90",
        secondary:
          "bg-secondary sheen text-secondary-foreground inset-ring-1 inset-ring-border hover:inset-ring-input",
        outline: "border text-foreground hover:bg-accent",
        ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
        destructive: "bg-destructive sheen text-white hover:bg-destructive/90",
        link: "text-muted-foreground hover:text-foreground",
        nav: "text-foreground hover:bg-accent hover:text-foreground",
        navActive: "bg-brand sheen text-brand-foreground",
      },
      size: {
        default: "h-8 px-3.5 text-sm pointer-coarse:min-h-11",
        xs: "h-6 px-2.5 text-xs",
        sm: "h-7 px-3 text-sm pointer-coarse:min-h-11",
        lg: "h-11 px-5 text-base",
        nav: "h-8 px-3.5 text-sm max-sm:px-2 max-sm:text-xs",
        icon: "size-8 pointer-coarse:size-11",
        "icon-xs": "size-6",
        "icon-sm": "size-7 pointer-coarse:size-11",
        "icon-lg": "size-11",
      },
      wide: {
        true: "w-full motion-safe:active:scale-99",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      wide: false,
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  wide = false,
  ...props
}: StyledProps<React.ComponentProps<typeof ButtonPrimitive>> &
  VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size, wide, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
