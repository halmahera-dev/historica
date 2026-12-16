import * as React from "react";

import {
  DialogBackdrop,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  Dialog as DialogRoot,
  DialogTitle as DialogTitlePrimitive,
} from "@ui-sdk/react/dialog";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Dialog(props: React.ComponentProps<typeof DialogRoot>) {
  return <DialogRoot {...props} />;
}

function DialogContent({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof DialogContentPrimitive>>) {
  return (
    <>
      <DialogBackdrop className="fixed inset-0 bg-black/30 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-sm" />
      <DialogContentPrimitive
        className={cn(
          "fixed top-1/2 left-1/2 m-0 flex max-h-[calc(100dvh-2rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto overscroll-contain rounded-4xl border-0 bg-popover surface-lit p-6 text-sm text-popover-foreground shadow-lg transition duration-150 ease-out outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-95 motion-safe:data-starting-style:scale-95",
          className,
        )}
        {...props}
      />
    </>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cn("flex flex-col gap-2", className)} {...props} />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-wrap justify-end gap-2", className)}
      {...props}
    />
  );
}

function DialogTitle({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof DialogTitlePrimitive>>) {
  return <DialogTitlePrimitive className={cn("type-title", className)} {...props} />;
}

function DialogDescription({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof DialogDescriptionPrimitive>>) {
  return (
    <DialogDescriptionPrimitive className={cn("text-muted-foreground", className)} {...props} />
  );
}

export { DialogClose, DialogTrigger } from "@ui-sdk/react/dialog";
export { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle };
