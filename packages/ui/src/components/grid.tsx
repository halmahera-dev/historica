"use client";

import type { RenderProps } from "@workspace/ui/lib/render";
import type * as React from "react";

import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import * as ReactModule from "react";

import { mergeProps, renderPart } from "@workspace/ui/lib/render";
import { cn } from "@workspace/ui/lib/utils";

type Breakpoint = "base" | "sm" | "md" | "lg" | "xl";
type ResponsiveValue<TValue> = TValue | Partial<Record<Breakpoint, TValue>>;
type CrosshairCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

interface GridContextValue {
  readonly insideSystem: boolean;
  readonly guideWidth: number;
  readonly debug: boolean;
}

const GridContext = ReactModule.createContext<GridContextValue>({
  insideSystem: false,
  guideWidth: 1,
  debug: false,
});

const BREAKPOINTS: readonly Breakpoint[] = ["base", "sm", "md", "lg", "xl"];

function resolveResponsive<TValue>(
  value: ResponsiveValue<TValue> | undefined,
  fallback: TValue,
): Record<Breakpoint, TValue> {
  if (value === undefined) {
    return { base: fallback, sm: fallback, md: fallback, lg: fallback, xl: fallback };
  }
  if (typeof value !== "object" || value === null) {
    return { base: value, sm: value, md: value, lg: value, xl: value };
  }
  const map = value as Partial<Record<Breakpoint, TValue>>;
  const base = map.base ?? fallback;
  const sm = map.sm ?? base;
  const md = map.md ?? sm;
  const lg = map.lg ?? md;
  const xl = map.xl ?? lg;
  return { base, sm, md, lg, xl };
}

function resolveOptionalResponsive<TValue>(
  value: ResponsiveValue<TValue> | undefined,
): Partial<Record<Breakpoint, TValue>> | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "object" || value === null) {
    return { base: value, sm: value, md: value, lg: value, xl: value };
  }
  const map = value as Partial<Record<Breakpoint, TValue>>;
  const resolved: Partial<Record<Breakpoint, TValue>> = {};
  let current: TValue | undefined;
  for (const bp of BREAKPOINTS) {
    if (map[bp] !== undefined) {
      current = map[bp];
    }
    if (current !== undefined) {
      resolved[bp] = current;
    }
  }
  return resolved;
}

function dividerVisibilityClasses(dividerIndex: number, cols: Record<Breakpoint, number>): string {
  const showAt = (bp: Breakpoint) => dividerIndex < cols[bp] - 1;
  const classes: string[] = [showAt("base") ? "block" : "hidden"];
  let prev = showAt("base");
  const prefixed: readonly [Exclude<Breakpoint, "base">, string, string][] = [
    ["sm", "sm:block", "sm:hidden"],
    ["md", "md:block", "md:hidden"],
    ["lg", "lg:block", "lg:hidden"],
    ["xl", "xl:block", "xl:hidden"],
  ];
  for (const [bp, blockClass, hiddenClass] of prefixed) {
    const next = showAt(bp);
    if (next !== prev) {
      classes.push(next ? blockClass : hiddenClass);
      prev = next;
    }
  }
  return classes.join(" ");
}

const gridColumnsClass =
  "grid-cols-[repeat(var(--grid-cols,1),minmax(0,1fr))] sm:grid-cols-[repeat(var(--grid-cols-sm,1),minmax(0,1fr))] md:grid-cols-[repeat(var(--grid-cols-md,1),minmax(0,1fr))] lg:grid-cols-[repeat(var(--grid-cols-lg,1),minmax(0,1fr))] xl:grid-cols-[repeat(var(--grid-cols-xl,1),minmax(0,1fr))]";

const cellPlacementClass =
  "[grid-column:var(--cell-col,auto)] sm:[grid-column:var(--cell-col-sm,auto)] md:[grid-column:var(--cell-col-md,auto)] lg:[grid-column:var(--cell-col-lg,auto)] xl:[grid-column:var(--cell-col-xl,auto)] [grid-row:var(--cell-row,auto)] sm:[grid-row:var(--cell-row-sm,auto)] md:[grid-row:var(--cell-row-md,auto)] lg:[grid-row:var(--cell-row-lg,auto)] xl:[grid-row:var(--cell-row-xl,auto)]";

function GridSystem({
  guideWidth = 1,
  debug = false,
  framed = true,
  className,
  style,
  render,
  children,
  ...props
}: RenderProps<"div"> & {
  guideWidth?: number;
  debug?: boolean;
  framed?: boolean;
}) {
  const contextValue = ReactModule.useMemo(
    () => ({ insideSystem: true, guideWidth, debug }),
    [guideWidth, debug],
  );

  const cssVars = {
    "--guide-width": `${guideWidth}px`,
    ...style,
  } as React.CSSProperties;

  return (
    <GridContext value={contextValue}>
      {renderPart({
        defaultTagName: "div",
        props: mergeProps(
          {
            className: cn(
              "relative flex flex-col",
              framed ? "border-x border-t border-border" : "overflow-x-clip",
              className,
            ),
            style: cssVars,
            children,
          },
          props,
        ),
        render,
        state: {
          slot: "grid-system",
          debug,
          framed,
        },
      })}
    </GridContext>
  );
}

function GridRoot({
  columns = 1,
  guides = true,
  crosshairs,
  className,
  style,
  render,
  children,
  ...props
}: RenderProps<"div"> & {
  columns?: ResponsiveValue<number>;
  guides?: boolean;
  crosshairs?: "corners" | "top" | "none";
}) {
  const { insideSystem, debug } = ReactModule.use(GridContext);
  const resolvedCols = resolveResponsive(columns, 1);
  const maxCols = Math.max(
    resolvedCols.base,
    resolvedCols.sm,
    resolvedCols.md,
    resolvedCols.lg,
    resolvedCols.xl,
  );

  const cssVars = {
    "--grid-cols": String(resolvedCols.base),
    "--grid-cols-sm": String(resolvedCols.sm),
    "--grid-cols-md": String(resolvedCols.md),
    "--grid-cols-lg": String(resolvedCols.lg),
    "--grid-cols-xl": String(resolvedCols.xl),
    ...style,
  } as React.CSSProperties;

  const crosshairSet =
    crosshairs === "corners"
      ? (["top-left", "top-right", "bottom-left", "bottom-right"] as const)
      : crosshairs === "top"
        ? (["top-left", "top-right"] as const)
        : ([] as const);

  const content = (
    <>
      {guides && maxCols > 1 ? (
        <div
          aria-hidden="true"
          data-slot="grid-guides"
          className={cn("pointer-events-none absolute inset-0 z-0 grid", gridColumnsClass)}
        >
          {Array.from({ length: maxCols - 1 }, (_, index) => (
            <div
              key={index}
              className={cn(
                "h-full border-r border-border",
                dividerVisibilityClasses(index, resolvedCols),
              )}
            />
          ))}
        </div>
      ) : null}
      {crosshairSet.map((corner) => (
        <GridCross key={corner} corner={corner} />
      ))}
      {children}
    </>
  );

  return renderPart({
    defaultTagName: "div",
    props: mergeProps(
      {
        className: cn(
          "relative grid",
          gridColumnsClass,
          insideSystem ? "border-b border-border" : "border border-border",
          debug && "outline-1 -outline-offset-1 outline-brand/30",
          className,
        ),
        style: cssVars,
        children: content,
      },
      props,
    ),
    render,
    state: {
      slot: "grid",
      guides,
      debug,
    },
  });
}

const gridCellVariants = cva("relative flex min-w-0 flex-col", {
  variants: {
    surface: {
      transparent: "bg-transparent",
      background: "z-[1] bg-background",
      card: "z-[1] bg-card surface-lit",
      raised: "z-[1] bg-surface-raised surface-lit",
    },
    padding: {
      none: "p-0",
      sm: "p-3 sm:p-4",
      default: "p-4 sm:p-5",
      lg: "p-5 sm:p-7",
    },
    interactive: {
      true: "transition-colors duration-150 hover:bg-accent/50 hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brand)_48%,transparent)] focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
      false: "",
    },
  },
  defaultVariants: {
    surface: "transparent",
    padding: "default",
    interactive: false,
  },
});

function formatTrackSpan(
  start: number | string | undefined,
  span: number | "full" | undefined,
): string | undefined {
  if (span === "full") return "1 / -1";
  if (start !== undefined && span !== undefined) return `${start} / span ${span}`;
  if (start !== undefined) return String(start);
  if (span !== undefined) return `span ${span} / span ${span}`;
  return undefined;
}

function hasMultiSpan(value: ResponsiveValue<number | "full"> | undefined): boolean {
  if (value === undefined) return false;
  if (typeof value !== "object") return value === "full" || value > 1;
  return Object.values(value).some((span) => span === "full" || (span !== undefined && span > 1));
}

function GridCell({
  column,
  row,
  colSpan,
  rowSpan,
  solid = false,
  surface,
  padding = "default",
  interactive = false,
  rowDivider = true,
  crosshairs,
  stagger,
  className,
  style,
  render,
  children,
  ...props
}: RenderProps<"div"> &
  VariantProps<typeof gridCellVariants> & {
    column?: ResponsiveValue<number | string>;
    row?: ResponsiveValue<number | string>;
    colSpan?: ResponsiveValue<number | "full">;
    rowSpan?: ResponsiveValue<number>;
    solid?: boolean;
    rowDivider?: boolean;
    crosshairs?: boolean | readonly CrosshairCorner[];
    stagger?: number;
  }) {
  const { debug } = ReactModule.use(GridContext);
  const resolvedSurface =
    surface ?? (solid ? "card" : hasMultiSpan(colSpan) ? "background" : "transparent");

  const colsStart = resolveOptionalResponsive(column);
  const colsSpan = resolveOptionalResponsive(colSpan);
  const rowsStart = resolveOptionalResponsive(row);
  const rowsSpan = resolveOptionalResponsive(rowSpan);

  const trackVars: Record<string, string> = {};
  const colVarNames: Record<Breakpoint, string> = {
    base: "--cell-col",
    sm: "--cell-col-sm",
    md: "--cell-col-md",
    lg: "--cell-col-lg",
    xl: "--cell-col-xl",
  };
  const rowVarNames: Record<Breakpoint, string> = {
    base: "--cell-row",
    sm: "--cell-row-sm",
    md: "--cell-row-md",
    lg: "--cell-row-lg",
    xl: "--cell-row-xl",
  };

  for (const bp of BREAKPOINTS) {
    const colVal = formatTrackSpan(colsStart?.[bp], colsSpan?.[bp]);
    if (colVal !== undefined) trackVars[colVarNames[bp]] = colVal;
    const rowVal = formatTrackSpan(rowsStart?.[bp], rowsSpan?.[bp]);
    if (rowVal !== undefined) trackVars[rowVarNames[bp]] = rowVal;
  }

  if (stagger !== undefined) {
    trackVars["--stagger"] = String(stagger);
  }

  const crosshairCorners: readonly CrosshairCorner[] =
    crosshairs === true
      ? ["top-left", "bottom-right"]
      : Array.isArray(crosshairs)
        ? crosshairs
        : [];

  const debugLabel =
    colsStart?.base !== undefined || colsSpan?.base !== undefined
      ? `c:${formatTrackSpan(colsStart?.base, colsSpan?.base) ?? "auto"}`
      : null;

  const content = (
    <>
      {crosshairCorners.map((corner) => (
        <GridCross key={corner} corner={corner} />
      ))}
      {debug && debugLabel ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 right-1.5 z-30 rounded-sm bg-background/90 px-1 font-mono text-[10px] leading-tight text-brand-text ring-1 ring-brand/30"
        >
          {debugLabel}
        </span>
      ) : null}
      {children}
    </>
  );

  return renderPart({
    defaultTagName: "div",
    props: mergeProps(
      {
        className: cn(
          cellPlacementClass,
          gridCellVariants({ surface: resolvedSurface, padding, interactive }),
          rowDivider && "shadow-[0_1px_0_0_var(--border)]",
          stagger !== undefined && "rise-in",
          debug && "outline-1 -outline-offset-1 outline-brand/25",
          className,
        ),
        style: { ...trackVars, ...style },
        children: content,
      },
      props,
    ),
    render,
    state: {
      slot: "grid-cell",
      solid: resolvedSurface !== "transparent",
      surface: resolvedSurface,
      interactive: Boolean(interactive),
      debug,
    },
  });
}

function GridSpacer({
  colSpan,
  rowSpan,
  column,
  row,
  rowDivider = true,
  className,
  ...props
}: Omit<React.ComponentProps<typeof GridCell>, "solid" | "surface" | "children">) {
  return (
    <GridCell
      aria-hidden="true"
      surface="transparent"
      padding="none"
      colSpan={colSpan}
      rowSpan={rowSpan}
      column={column}
      row={row}
      rowDivider={rowDivider}
      className={cn("pointer-events-none min-h-8 select-none", className)}
      {...props}
    />
  );
}

const cornerPosition: Record<CrosshairCorner, string> = {
  "top-left": "top-0 left-0 -translate-x-1/2 -translate-y-1/2",
  "top-right": "top-0 right-0 translate-x-1/2 -translate-y-1/2",
  "bottom-left": "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
  "bottom-right": "bottom-0 right-0 translate-x-1/2 translate-y-1/2",
};

function GridCross({
  corner = "top-left",
  column,
  edge = "top",
  className,
}: {
  corner?: CrosshairCorner;
  column?: number;
  edge?: "top" | "bottom";
  className?: string;
}) {
  const isTrackMode = column !== undefined;
  const style = isTrackMode
    ? ({
        "--cross-col": String(column - 1),
      } as React.CSSProperties)
    : undefined;

  return (
    <span
      aria-hidden="true"
      data-slot="grid-cross"
      style={style}
      className={cn(
        "pointer-events-none absolute z-20 flex size-3 items-center justify-center text-muted-foreground/60",
        isTrackMode
          ? cn(
              "left-[calc(var(--cross-col,0)/var(--grid-cols,1)*100%)] sm:left-[calc(var(--cross-col,0)/var(--grid-cols-sm,1)*100%)] md:left-[calc(var(--cross-col,0)/var(--grid-cols-md,1)*100%)] lg:left-[calc(var(--cross-col,0)/var(--grid-cols-lg,1)*100%)] xl:left-[calc(var(--cross-col,0)/var(--grid-cols-xl,1)*100%)]",
              edge === "bottom"
                ? "bottom-0 -translate-x-1/2 translate-y-1/2"
                : "top-0 -translate-x-1/2 -translate-y-1/2",
            )
          : cornerPosition[corner],
        className,
      )}
    >
      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" className="size-2.5">
        <path
          d="M5.5 0V11M0 5.5H11"
          stroke="currentColor"
          strokeWidth="1"
          shapeRendering="crispEdges"
        />
      </svg>
    </span>
  );
}

const Grid = Object.assign(GridRoot, {
  System: GridSystem,
  Cell: GridCell,
  Cross: GridCross,
  Spacer: GridSpacer,
});

export { Grid, GridSystem, GridCell, GridCross, GridSpacer, gridCellVariants };
export type { Breakpoint, CrosshairCorner, ResponsiveValue };
