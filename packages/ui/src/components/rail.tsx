"use client";

import type * as React from "react";

import { Button } from "@workspace/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useIsMobile } from "@workspace/ui/hooks/use-mobile";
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
  tooltip,
  shortcut,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "variant" | "size"> & {
  readonly tooltip: string;
  readonly shortcut?: string;
}) {
  const mobile = useIsMobile();
  const expanded = props["aria-expanded"];

  return (
    <Tooltip
      type="label"
      delay={500}
      disabled={expanded === true || expanded === "true"}
      {...(shortcut ? { shortcut } : {})}
    >
      <TooltipTrigger
        render={
          <Button
            variant="nav"
            size="icon-lg"
            className={cn("data-open:bg-accent [&_svg:not([class*='size-'])]:size-5", className)}
            {...props}
          />
        }
      />
      <TooltipContent side={mobile ? "bottom" : "right"} sideOffset={12}>
        {tooltip}
        {shortcut ? <TooltipShortcut className="text-background/60" /> : null}
      </TooltipContent>
    </Tooltip>
  );
}

export { Rail, RailButton };
