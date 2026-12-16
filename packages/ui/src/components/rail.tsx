import type * as React from "react";

import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

function Rail({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="rail"
      className={cn("flex w-fit gap-1 rounded-full bg-card p-1.5 shadow-md md:flex-col", className)}
      {...props}
    />
  );
}

function RailButton({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <Button
      variant="nav"
      size="icon-lg"
      className={cn("data-open:bg-accent [&_svg:not([class*='size-'])]:size-5", className)}
      {...props}
    />
  );
}

export { Rail, RailButton };
