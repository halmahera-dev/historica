import type * as React from "react";

import { cn } from "@workspace/ui/lib/utils";

const surface = "rounded-4xl bg-card surface-lit shadow-card";

function Panel({
  id,
  title,
  note,
  className,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col overflow-hidden", surface, className)}
    >
      <div className="flex items-baseline justify-between gap-4 border-b px-4 py-3">
        <h2 id={id} className="text-sm font-medium">
          {title}
        </h2>
        {note ? <p className="type-caption text-muted-foreground">{note}</p> : null}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
    </section>
  );
}

function Metric({
  label,
  value,
  detail,
  children,
}: {
  label: string;
  value: string;
  detail?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex h-full min-w-0 flex-col justify-between gap-3 overflow-hidden pt-3",
        surface,
      )}
    >
      <div className="flex flex-col gap-1 px-4">
        <h3 className="type-caption text-muted-foreground">{label}</h3>
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="text-2xl font-medium tracking-tight tabular-nums">{value}</p>
          {detail ? <p className="type-caption text-muted-foreground">{detail}</p> : null}
        </div>
      </div>
      {children ?? <div className="h-3" />}
    </div>
  );
}

const share = (value: number, total: number) => `${(value / Math.max(total, 1)) * 100}%`;

const barWidth = (value: number, total: number) =>
  ({ "--bar-width": share(value, total) }) as React.CSSProperties;

function CountList({ rows }: { rows: { label: string; count: number }[] }) {
  const max = Math.max(...rows.map((row) => row.count), 1);
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => (
        <li key={row.label} className="grid grid-cols-3 items-center gap-4 text-sm">
          <span className="truncate">{row.label}</span>
          <div className="h-1.5 rounded-full bg-muted-foreground/15" aria-hidden="true">
            <div
              className="h-full w-(--bar-width) rounded-full bg-chart-2"
              style={barWidth(row.count, max)}
            />
          </div>
          <span className="text-right tabular-nums">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}

const splitTones = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function SplitRows({ rows }: { rows: { label: string; value: number }[] }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <>
      <div
        className="flex h-2 gap-px overflow-hidden rounded-full bg-muted-foreground/15"
        aria-hidden="true"
      >
        {rows.map((row, index) => (
          <div
            key={row.label}
            className={cn("w-(--bar-width)", splitTones[index % splitTones.length])}
            style={barWidth(row.value, total)}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {rows.map((row, index) => (
          <li key={row.label} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                className={cn("size-2 shrink-0 rounded-sm", splitTones[index % splitTones.length])}
                aria-hidden="true"
              />
              {row.label}
            </span>
            <span className="tabular-nums">{row.value}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export { Panel, Metric, CountList, SplitRows };
