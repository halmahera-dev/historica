import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import type { RenderProps } from "@workspace/ui/lib/render";

import { mergeProps, renderPart } from "@workspace/ui/lib/render";
import { cn } from "@workspace/ui/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        brand: "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24",
        secondary: "bg-secondary text-secondary-foreground inset-ring-1 inset-ring-border",
        destructive: "bg-destructive/10 text-destructive",
        count: "badge-pop min-w-5 bg-destructive px-1.5 text-white tabular-nums",
        outline: "border-border text-foreground",
        ghost: "text-muted-foreground",
        link: "text-muted-foreground underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: RenderProps<"span"> & VariantProps<typeof badgeVariants>) {
  return renderPart({
    defaultTagName: "span",
    props: mergeProps(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
