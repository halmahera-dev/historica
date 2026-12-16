import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  Drawer as DrawerRoot,
  DrawerTitle,
} from "@ui-sdk/react/drawer";
import * as React from "react";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

const horizontalSides = new Set(["left", "right", "start", "end"]);

function Sheet({ side = "right", ...props }: React.ComponentProps<typeof DrawerRoot>) {
  return <DrawerRoot side={side} preventEdgeSwipe={horizontalSides.has(side)} {...props} />;
}

function SheetContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: StyledProps<React.ComponentProps<typeof DrawerContent>> & {
  readonly showCloseButton?: boolean;
}) {
  return (
    <>
      <DrawerBackdrop className="fixed inset-0 bg-black/30 supports-backdrop-filter:backdrop-blur-sm" />
      <DrawerContent
        className={cn(
          "m-0 flex flex-col border-0 bg-popover bg-clip-padding p-0 text-sm text-popover-foreground shadow-xl data-[side=bottom]:h-auto data-[side=bottom]:w-full data-[side=bottom]:border-t data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:pl-[env(safe-area-inset-left,0px)] data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:pr-[env(safe-area-inset-right,0px)] data-[side=top]:h-auto data-[side=top]:w-full data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DrawerClose
            render={
              <Button
                variant="ghost"
                className="absolute top-[max(--spacing(4),env(safe-area-inset-top,0px))] right-[max(--spacing(4),env(safe-area-inset-right,0px))] bg-secondary"
                size="icon-sm"
              />
            }
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
            <span className="sr-only">Close</span>
          </DrawerClose>
        ) : null}
      </DrawerContent>
    </>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-6 pt-safe-6", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-6 pb-safe-6", className)}
      {...props}
    />
  );
}

function SheetTitle({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof DrawerTitle>>) {
  return (
    <DrawerTitle
      className={cn("font-heading text-base font-medium text-foreground", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof DrawerDescription>>) {
  return (
    <DrawerDescription className={cn("text-sm text-muted-foreground", className)} {...props} />
  );
}

export { DrawerClose as SheetClose, DrawerTrigger as SheetTrigger } from "@ui-sdk/react/drawer";
export { Sheet, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription };
