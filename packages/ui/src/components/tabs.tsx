"use client";

import {
  TabsList as TabsListPrimitive,
  TabsPanel,
  Tabs as TabsRoot,
  TabsTab,
} from "@ui-sdk/react/tabs";
import * as React from "react";

import type { StyledProps } from "@workspace/ui/lib/utils";

import { cn } from "@workspace/ui/lib/utils";

function Tabs(props: React.ComponentProps<typeof TabsRoot>) {
  return <TabsRoot {...props} />;
}

type TabsVariant = "pill" | "line";

const TabsVariantContext = React.createContext<TabsVariant>("pill");

const LIST = {
  pill: "inline-flex w-fit shrink-0 items-center gap-0.5 rounded-full bg-secondary p-1 inset-ring-1 inset-ring-border",
  line: "flex w-full shrink-0 items-center gap-5 border-b px-4 sm:px-6",
} satisfies Record<TabsVariant, string>;

const TRIGGER = {
  pill: "h-6 rounded-full px-3 active:bg-accent pointer-coarse:min-h-10 data-selected:bg-primary data-selected:sheen data-selected:text-primary-foreground data-selected:hover:text-primary-foreground data-selected:active:bg-primary",
  line: "-mb-px h-11 border-b-2 border-transparent active:text-foreground data-selected:border-foreground data-selected:text-foreground",
} satisfies Record<TabsVariant, string>;

function TabsList({
  className,
  variant = "pill",
  ...props
}: StyledProps<React.ComponentProps<typeof TabsListPrimitive>> & {
  readonly variant?: TabsVariant;
}) {
  return (
    <TabsVariantContext value={variant}>
      <TabsListPrimitive
        data-variant={variant}
        className={cn(LIST[variant], className)}
        {...props}
      />
    </TabsVariantContext>
  );
}

function TabsTrigger({ className, ...props }: StyledProps<React.ComponentProps<typeof TabsTab>>) {
  const variant = React.use(TabsVariantContext);
  return (
    <TabsTab
      className={cn(
        "inline-flex items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40",
        TRIGGER[variant],
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: StyledProps<React.ComponentProps<typeof TabsPanel>>) {
  return <TabsPanel className={cn("outline-none", className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
