"use client";

import type { ReactNode } from "react";

import { Cancel01Icon, MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useMemo, useState } from "react";

import type { HistoricalIconId } from "@workspace/answer/icons";
import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { HistoricalIcon, readHistoricalIcon } from "./icon-map";
import { usePlayback } from "./playback";
import {
  DetailBar,
  VisualPanel,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
} from "./shared";

type CellState = "yes" | "no" | "partial" | "neutral";

interface MatrixCell {
  readonly text: string;
  readonly state: CellState;
}

interface MatrixRow {
  readonly label: string;
  readonly icon?: HistoricalIconId;
  readonly cells: readonly MatrixCell[];
}

interface FlowNode {
  readonly id: string;
  readonly label: string;
  readonly icon?: HistoricalIconId;
  readonly group: "origin" | "hub" | "destination";
  readonly highlight: boolean;
}

interface FlowEdge {
  readonly from: string;
  readonly to: string;
  readonly label?: string;
  readonly weight: number;
}

function parseCellState(raw: unknown): CellState {
  if (raw === "yes" || raw === "no" || raw === "partial") {
    return raw;
  }
  return "neutral";
}

function parseMatrixCell(raw: unknown): MatrixCell | null {
  if (!isRecord(raw)) {
    return null;
  }
  const text = readText(raw["text"]);
  if (!text) {
    return null;
  }
  return {
    text,
    state: parseCellState(raw["state"]),
  };
}

function parseMatrixRow(raw: unknown): MatrixRow | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readText(raw["label"]);
  if (!label) {
    return null;
  }
  return {
    label,
    icon: readHistoricalIcon(raw["icon"]),
    cells: readArray(raw["cells"], parseMatrixCell),
  };
}

function parseFlowNode(raw: unknown): FlowNode | null {
  if (!isRecord(raw)) {
    return null;
  }
  const id = readText(raw["id"]);
  const label = readText(raw["label"]);
  if (!id || !label) {
    return null;
  }
  const rawGroup = raw["group"];
  const group = rawGroup === "origin" || rawGroup === "destination" ? rawGroup : "hub";
  return {
    id,
    label,
    icon: readHistoricalIcon(raw["icon"]),
    group,
    highlight: readBoolean(raw["highlight"]),
  };
}

function parseFlowEdge(raw: unknown): FlowEdge | null {
  if (!isRecord(raw)) {
    return null;
  }
  const from = readText(raw["from"]);
  const to = readText(raw["to"]);
  if (!from || !to) {
    return null;
  }
  const weight = readNumber(raw["weight"]);
  return {
    from,
    to,
    label: readText(raw["label"]),
    weight: weight !== undefined && weight > 0 ? weight : 1,
  };
}

function StateGlyph({ state }: { readonly state: CellState }): ReactNode {
  if (state === "yes") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-chart-4/18 text-chart-4">
        <HugeiconsIcon icon={Tick02Icon} size={10} strokeWidth={2.5} aria-hidden />
      </span>
    );
  }
  if (state === "no") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive/18 text-destructive">
        <HugeiconsIcon icon={Cancel01Icon} size={10} strokeWidth={2.5} aria-hidden />
      </span>
    );
  }
  if (state === "partial") {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-chart-3/20 text-chart-3">
        <HugeiconsIcon icon={MinusSignIcon} size={10} strokeWidth={2.5} aria-hidden />
      </span>
    );
  }
  return <span className="size-1.5 shrink-0 rounded-full bg-muted-foreground/50" aria-hidden />;
}

/** Compact icon-and-status matrix comparing historical states, treaties, or civilizations. */
export function ComparisonMatrixView({
  props,
}: {
  readonly props: Record<string, unknown>;
}): ReactNode {
  const title = readText(props["title"]);
  const columns = useMemo(
    () => readArray(props["columns"], (entry) => readText(entry) ?? null).slice(0, 4),
    [props],
  );
  const rows = useMemo(() => readArray(props["rows"], parseMatrixRow).slice(0, 6), [props]);

  if (columns.length === 0 || rows.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-24 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  return (
    <VisualPanel
      title={title}
      action={
        <Badge variant="secondary">
          <span className="tabular-nums">{`${rows.length} traits`}</span>
        </Badge>
      }
    >
      <div className="overflow-x-auto rounded-3xl bg-accent p-2">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2 pr-3 pl-2 font-medium">Criterion</th>
              {columns.map((column, index) => (
                <th
                  key={`${column}-${index}`}
                  className={cn(
                    "px-2.5 py-2 font-medium",
                    index === columns.length - 1 ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.map((row, rowIndex) => (
              <tr key={`${row.label}-${rowIndex}`}>
                <th className="py-2.5 pr-3 pl-2 font-medium text-foreground">
                  <span className="inline-flex items-center gap-2">
                    {row.icon ? (
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-card text-brand-text shadow-card">
                        <HistoricalIcon name={row.icon} size={13} />
                      </span>
                    ) : null}
                    <span className="text-balance">{row.label}</span>
                  </span>
                </th>
                {columns.map((column, colIndex) => {
                  const cell = row.cells[colIndex];
                  return (
                    <td key={`${row.label}-${column}-${colIndex}`} className="px-2.5 py-2.5">
                      {cell ? (
                        <span className="inline-flex items-center gap-1.5 text-foreground">
                          <StateGlyph state={cell.state} />
                          <span className="tabular-nums">{cell.text}</span>
                        </span>
                      ) : (
                        <span className="text-faint-foreground">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </VisualPanel>
  );
}

interface PositionedNode {
  readonly node: FlowNode;
  readonly x: number;
  readonly y: number;
}

const graphWidth = 560;
const graphHeight = 276;

function layoutFlowNodes(nodes: readonly FlowNode[]): readonly PositionedNode[] {
  const hasGroups = new Set(nodes.map((node) => node.group)).size > 1;
  if (!hasGroups) {
    const cx = graphWidth / 2;
    const cy = graphHeight / 2;
    const rx = nodes.length <= 3 ? 165 : 196;
    const ry = nodes.length <= 3 ? 76 : 88;
    return nodes.map((node, index) => {
      const angle = -Math.PI / 2 + (index / Math.max(1, nodes.length)) * Math.PI * 2;
      return {
        node,
        x: Math.round(cx + Math.cos(angle) * rx),
        y: Math.round(cy + Math.sin(angle) * ry),
      };
    });
  }

  const columns: Record<FlowNode["group"], number> = {
    origin: 82,
    hub: graphWidth / 2,
    destination: graphWidth - 82,
  };
  const grouped = new Map<FlowNode["group"], FlowNode[]>([
    ["origin", []],
    ["hub", []],
    ["destination", []],
  ]);
  for (const node of nodes) {
    grouped.get(node.group)?.push(node);
  }
  const out: PositionedNode[] = [];
  for (const [group, list] of grouped.entries()) {
    const x = columns[group];
    const padY = list.length >= 2 ? 64 : graphHeight / 2;
    const span = graphHeight - padY * 2;
    for (const [index, node] of list.entries()) {
      const y =
        list.length === 1 ? graphHeight / 2 : Math.round(padY + (index / (list.length - 1)) * span);
      out.push({ node, x, y });
    }
  }
  return out;
}

function edgePath(
  from: PositionedNode,
  to: PositionedNode,
  curveOffset: number,
): { readonly d: string; readonly labelX: number; readonly labelY: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const padStart = 28;
  const padEnd = 30;
  const sx = from.x + (dx / len) * padStart;
  const sy = from.y + (dy / len) * padStart;
  const ex = to.x - (dx / len) * padEnd;
  const ey = to.y - (dy / len) * padEnd;
  const cx = (sx + ex) / 2 + nx * curveOffset;
  const cy = (sy + ey) / 2 + ny * curveOffset;
  const labelX = 0.25 * sx + 0.5 * cx + 0.25 * ex;
  const labelY = 0.25 * sy + 0.5 * cy + 0.25 * ey;
  return {
    d: `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    labelX,
    labelY,
  };
}

const edgeStepMs = 600;

/** Interactive directional node-link diagram for trade webs, alliances, or migrations. */
export function FlowDiagramView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const nodes = useMemo(() => readArray(props["nodes"], parseFlowNode).slice(0, 6), [props]);
  const edges = useMemo(() => {
    const validIds = new Set(nodes.map((node) => node.id));
    return readArray(props["edges"], parseFlowEdge).filter(
      (edge) => validIds.has(edge.from) && validIds.has(edge.to) && edge.from !== edge.to,
    );
  }, [props, nodes]);
  const positioned = useMemo(() => layoutFlowNodes(nodes), [nodes]);
  const byId = useMemo(
    () => new Map(positioned.map((entry) => [entry.node.id, entry])),
    [positioned],
  );
  const maxWeight = Math.max(1, ...edges.map((edge) => edge.weight));
  const playback = usePlayback(Math.max(1, edges.length), edgeStepMs);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const markerId = useId().replace(/:/g, "");

  if (nodes.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-44 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const activeNode =
    positioned.find((entry) => entry.node.id === selectedId) ??
    positioned.find((entry) => entry.node.highlight) ??
    positioned[0];
  const activeEdges = activeNode
    ? edges.filter((edge) => edge.from === activeNode.node.id || edge.to === activeNode.node.id)
    : [];

  return (
    <VisualPanel
      title={title}
      view={playback}
      action={
        <Badge variant="secondary">
          <span className="tabular-nums">{`${nodes.length} nodes`}</span>
        </Badge>
      }
    >
      <div className="overflow-hidden rounded-3xl bg-accent p-3">
        <svg
          viewBox={`0 0 ${graphWidth} ${graphHeight}`}
          role="img"
          aria-label={title ?? "Historical flow diagram"}
          className="w-full"
        >
          <defs>
            <marker
              id={`${markerId}-arrow`}
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M0,0.5 L6.5,3.5 L0,6.5 z" fill="var(--brand)" />
            </marker>
            <marker
              id={`${markerId}-muted`}
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0.5 L5.5,3 L0,5.5 z" fill="var(--muted-foreground)" />
            </marker>
          </defs>

          {edges.map((edge, index) => {
            const from = byId.get(edge.from);
            const to = byId.get(edge.to);
            if (!from || !to) return null;
            const hasReverse = edges.some(
              (other) => other.from === edge.to && other.to === edge.from,
            );
            const curve = hasReverse ? 22 : index % 2 === 0 ? -14 : 14;
            const { d, labelX, labelY } = edgePath(from, to, curve);
            const related =
              selectedId === null
                ? index <= playback.step
                : edge.from === selectedId || edge.to === selectedId;
            const strokeWidth = 1.6 + (edge.weight / maxWeight) * 2.8;
            return (
              <g
                key={`${edge.from}-${edge.to}-${index}`}
                opacity={related ? 0.96 : 0.3}
                className="transition-opacity duration-200"
              >
                <path
                  d={d}
                  fill="none"
                  stroke={related ? "var(--brand)" : "var(--muted-foreground)"}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  markerEnd={`url(#${markerId}-${related ? "arrow" : "muted"})`}
                />
                {edge.label ? (
                  <g transform={`translate(${labelX.toFixed(1)}, ${labelY.toFixed(1)})`}>
                    <rect
                      x={-Math.max(20, edge.label.length * 3.3 + 6)}
                      y={-9}
                      width={Math.max(40, edge.label.length * 6.6 + 12)}
                      height={18}
                      rx={9}
                      fill="var(--card)"
                      stroke={related ? "var(--brand)" : "var(--border)"}
                      strokeOpacity={related ? 0.25 : 0.8}
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="9.5"
                      fontWeight="500"
                      fill="var(--foreground)"
                    >
                      {edge.label}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {positioned.map((entry) => {
            const active = entry.node.id === activeNode?.node.id;
            const accented = active || entry.node.highlight;
            return (
              <g
                key={entry.node.id}
                transform={`translate(${entry.x}, ${entry.y})`}
                onClick={() => {
                  setSelectedId(entry.node.id);
                  playback.finish();
                }}
                className="cursor-pointer"
              >
                {accented ? (
                  <circle r="28" fill="var(--brand)" opacity={active ? 0.16 : 0.09} />
                ) : null}
                <circle
                  r="20"
                  fill="var(--card)"
                  stroke={accented ? "var(--brand)" : "var(--foreground)"}
                  strokeOpacity={accented ? 0.95 : 0.35}
                  strokeWidth={active ? 2.4 : 1.5}
                />
                {entry.node.icon ? (
                  <foreignObject
                    x="-9"
                    y="-9"
                    width="18"
                    height="18"
                    className="pointer-events-none"
                  >
                    <div
                      className={cn(
                        "flex size-4.5 items-center justify-center",
                        accented ? "text-brand-text" : "text-foreground",
                      )}
                    >
                      <HistoricalIcon name={entry.node.icon} size={14} />
                    </div>
                  </foreignObject>
                ) : (
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="10"
                    fontWeight="600"
                    fill={accented ? "var(--brand-text)" : "var(--foreground)"}
                  >
                    {entry.node.label.slice(0, 2).toUpperCase()}
                  </text>
                )}
                <text
                  y={entry.node.group === "hub" && entry.y < graphHeight / 2 ? -30 : 34}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={accented ? "600" : "500"}
                  fill="var(--foreground)"
                >
                  {entry.node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activeNode ? (
        <DetailBar
          eyebrow={`${activeEdges.length} ${activeEdges.length === 1 ? "link" : "links"}`}
          title={activeNode.node.label}
          note={activeEdges
            .map((edge) => {
              const otherId = edge.from === activeNode.node.id ? edge.to : edge.from;
              const other = byId.get(otherId)?.node.label ?? otherId;
              const direction = edge.from === activeNode.node.id ? "to" : "from";
              return edge.label ? `${edge.label} ${direction} ${other}` : `${direction} ${other}`;
            })
            .slice(0, 3)
            .join(", ")}
        />
      ) : null}
    </VisualPanel>
  );
}
