"use client";

import type { ComponentProps } from "react";

import { Button } from "@ui-sdk/react/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@ui-sdk/react/menu";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@ui-sdk/react/number-input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@workspace/ui/lib/utils";

const sdkButtonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-[transform,background-color,color,border-color,opacity] duration-150 ease-press outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand sheen text-brand-foreground hover:opacity-92",
        default: "bg-primary sheen text-primary-foreground hover:bg-primary/90",
        outline: "border bg-card text-foreground hover:bg-accent/60 hover:text-foreground",
        ghost: "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/16",
      },
      size: {
        xs: "h-7 px-2.5 text-xs",
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-3.5 text-sm",
        icon: "size-7 p-0",
      },
      pressScale: {
        true: "active:scale-[0.97] motion-reduce:active:scale-100",
        false: "",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "sm",
      pressScale: true,
    },
  },
);

function SdkButton({
  className,
  variant,
  size,
  ...props
}: ComponentProps<typeof Button> & VariantProps<typeof sdkButtonVariants>) {
  return <Button className={cn(sdkButtonVariants({ variant, size }), className)} {...props} />;
}

function SdkSegmentedControl<T extends string = string>({
  className,
  ...props
}: ComponentProps<typeof SegmentedControl<T>>) {
  return (
    <SegmentedControl
      className={cn(
        "relative inline-flex w-fit items-center gap-0.5 rounded-full bg-secondary p-0.5 inset-ring-1 inset-ring-border",
        className,
      )}
      {...props}
    />
  );
}

function SdkSegmentedIndicator({
  className,
  ...props
}: ComponentProps<typeof SegmentedControlIndicator>) {
  return (
    <SegmentedControlIndicator
      className={cn(
        "pointer-events-none absolute top-0.5 left-0 h-[calc(100%-4px)] w-[var(--segmented-control-indicator-width)] translate-x-[var(--segmented-control-indicator-left)] rounded-full bg-primary sheen transition-[transform,width] duration-200 ease-press motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

function SdkSegmentedItem({ className, ...props }: ComponentProps<typeof SegmentedControlItem>) {
  return (
    <SegmentedControlItem
      className={cn(
        "relative z-1 inline-flex h-7 items-center justify-center rounded-full px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 ease-out outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 pointer-coarse:min-h-10 data-checked:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

const popupMotion =
  "origin-(--transform-origin) transition-[transform,opacity] duration-150 ease-press data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

function SdkPopoverTrigger({
  className,
  variant = "outline",
  size = "sm",
  ...props
}: ComponentProps<typeof PopoverTrigger> & VariantProps<typeof sdkButtonVariants>) {
  return (
    <PopoverTrigger
      className={cn(sdkButtonVariants({ variant, size, pressScale: false }), className)}
      {...props}
    />
  );
}

function SdkPopoverContent({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof PopoverContent>) {
  return (
    <PopoverContent
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-80 rounded-3xl border glass p-4 text-sm text-popover-foreground shadow-lg outline-none",
        popupMotion,
        className,
      )}
      {...props}
    />
  );
}

function SdkPopoverTitle({ className, ...props }: ComponentProps<typeof PopoverTitle>) {
  return <PopoverTitle className={cn("type-title text-foreground", className)} {...props} />;
}

function SdkPopoverDescription({ className, ...props }: ComponentProps<typeof PopoverDescription>) {
  return (
    <PopoverDescription
      className={cn("mt-0.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function SdkPopoverClose({
  className,
  variant = "ghost",
  size = "sm",
  ...props
}: ComponentProps<typeof PopoverClose> & VariantProps<typeof sdkButtonVariants>) {
  return (
    <PopoverClose className={cn(sdkButtonVariants({ variant, size }), className)} {...props} />
  );
}

function SdkMenuTrigger({
  className,
  variant = "ghost",
  size = "icon",
  ...props
}: ComponentProps<typeof MenuTrigger> & VariantProps<typeof sdkButtonVariants>) {
  return (
    <MenuTrigger
      className={cn(sdkButtonVariants({ variant, size, pressScale: false }), className)}
      {...props}
    />
  );
}

function SdkMenuContent({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof MenuContent>) {
  return (
    <MenuContent
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-44 rounded-2xl border glass p-1.5 text-sm text-popover-foreground shadow-lg outline-none",
        popupMotion,
        className,
      )}
      {...props}
    />
  );
}

function SdkMenuItem({ className, ...props }: ComponentProps<typeof MenuItem>) {
  return (
    <MenuItem
      className={cn(
        "flex cursor-default items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium transition-colors duration-100 outline-none select-none data-destructive:text-destructive data-highlighted:bg-accent data-highlighted:text-foreground data-highlighted:data-destructive:bg-destructive/10",
        className,
      )}
      {...props}
    />
  );
}

function SdkMenuSeparator({ className, ...props }: ComponentProps<typeof MenuSeparator>) {
  return <MenuSeparator className={cn("my-1 h-px bg-border", className)} {...props} />;
}

function SdkTooltipTrigger({
  fullWidth = false,
  className,
  ...props
}: ComponentProps<typeof TooltipTrigger> & { fullWidth?: boolean }) {
  return (
    <TooltipTrigger
      className={cn(
        "inline-flex items-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        fullWidth && "w-full justify-center",
        className,
      )}
      {...props}
    />
  );
}

function SdkTooltipContent({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof TooltipContent>) {
  return (
    <TooltipContent
      sideOffset={sideOffset}
      className={cn(
        "z-50 max-w-64 rounded-xl border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg outline-none data-instant:transition-none",
        popupMotion,
        className,
      )}
      {...props}
    />
  );
}

function SdkField({ className, ...props }: ComponentProps<typeof Field>) {
  return <Field className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

function SdkFieldLabel({ className, ...props }: ComponentProps<typeof FieldLabel>) {
  return (
    <FieldLabel
      className={cn("type-caption font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function SdkFieldDescription({ className, ...props }: ComponentProps<typeof FieldDescription>) {
  return (
    <FieldDescription className={cn("type-caption text-muted-foreground", className)} {...props} />
  );
}

function SdkFieldError({ className, ...props }: ComponentProps<typeof FieldError>) {
  return <FieldError className={cn("text-xs text-destructive", className)} {...props} />;
}

function SdkInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn(
        "h-9 w-full rounded-xl border bg-background px-3 text-sm text-foreground transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function SdkNumberInputGroup({ className, ...props }: ComponentProps<typeof NumberInputGroup>) {
  return (
    <NumberInputGroup
      className={cn(
        "flex h-9 w-full items-center overflow-hidden rounded-xl border bg-background text-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40",
        className,
      )}
      {...props}
    />
  );
}

function SdkNumberInputControl({ className, ...props }: ComponentProps<typeof NumberInputControl>) {
  return (
    <NumberInputControl
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground tabular-nums outline-none placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function SdkNumberInputDecrement({
  className,
  ...props
}: ComponentProps<typeof NumberInputDecrement>) {
  return (
    <NumberInputDecrement
      className={cn(
        "flex h-full w-8 shrink-0 items-center justify-center border-r text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground active:scale-95",
        className,
      )}
      {...props}
    />
  );
}

function SdkNumberInputIncrement({
  className,
  ...props
}: ComponentProps<typeof NumberInputIncrement>) {
  return (
    <NumberInputIncrement
      className={cn(
        "flex h-full w-8 shrink-0 items-center justify-center border-l text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground active:scale-95",
        className,
      )}
      {...props}
    />
  );
}

export {
  Menu as SdkMenu,
  NumberInput as SdkNumberInput,
  Popover as SdkPopover,
  SdkButton,
  SdkField,
  SdkFieldDescription,
  SdkFieldError,
  SdkFieldLabel,
  SdkInput,
  SdkMenuContent,
  SdkMenuItem,
  SdkMenuSeparator,
  SdkMenuTrigger,
  SdkNumberInputControl,
  SdkNumberInputDecrement,
  SdkNumberInputGroup,
  SdkNumberInputIncrement,
  SdkPopoverClose,
  SdkPopoverContent,
  SdkPopoverDescription,
  SdkPopoverTitle,
  SdkPopoverTrigger,
  SdkSegmentedControl,
  SdkSegmentedIndicator,
  SdkSegmentedItem,
  SdkTooltipContent,
  SdkTooltipTrigger,
  Tooltip as SdkTooltip,
};
