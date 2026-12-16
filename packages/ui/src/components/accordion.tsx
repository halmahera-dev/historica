import type * as React from "react";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AccordionHeader,
  AccordionItem as AccordionItemPrimitive,
  AccordionPanel,
  Accordion as AccordionRoot,
  AccordionTrigger as AccordionTriggerPrimitive,
} from "@ui-sdk/react/accordion";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Accordion({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof AccordionRoot>>) {
  return (
    <AccordionRoot
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-4xl bg-card surface-lit px-6 shadow-card",
        className,
      )}
      {...props}
    />
  );
}

function AccordionItem({
  className,
  ...props
}: StyledProps<React.ComponentProps<typeof AccordionItemPrimitive>>) {
  return <AccordionItemPrimitive className={cn("not-last:border-b", className)} {...props} />;
}

function AccordionTrigger({
  className,
  children,
  ...props
}: StyledProps<React.ComponentProps<typeof AccordionTriggerPrimitive>>) {
  return (
    <AccordionHeader className="flex">
      <AccordionTriggerPrimitive
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between gap-6 rounded-md py-4 text-left text-sm font-medium transition-[color,box-shadow] outline-none hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40 data-disabled:pointer-events-none data-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          strokeWidth={2}
          className="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-open/accordion-trigger:rotate-180 motion-reduce:transition-none"
        />
      </AccordionTriggerPrimitive>
    </AccordionHeader>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: StyledProps<React.ComponentProps<typeof AccordionPanel>>) {
  return (
    <AccordionPanel
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        className={cn(
          "pt-0 pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPanel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
