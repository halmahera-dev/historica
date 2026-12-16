import type { ReactNode } from "react";

interface PinnedProps {
  readonly disabled?: boolean;
  readonly "aria-invalid"?: boolean;
  readonly "data-preview"?: string;
}

function pin(state: string): PinnedProps {
  if (state === "disabled") {
    return { disabled: true };
  }
  if (state === "invalid") {
    return { "aria-invalid": true };
  }
  return state === "default" ? {} : { "data-preview": state };
}

export function StateMatrix<TRow extends string>({
  rows,
  states,
  render,
}: {
  readonly rows: readonly TRow[];
  readonly states: readonly string[];
  readonly render: (row: TRow, props: PinnedProps) => ReactNode;
}): ReactNode {
  return (
    <div className="w-full overflow-x-auto">
      <table className="border-separate border-spacing-x-3 border-spacing-y-3">
        <thead>
          <tr>
            <th aria-label="Variant" />
            {states.map((state) => (
              <th
                key={state}
                scope="col"
                className="text-left font-mono text-xs font-normal text-muted-foreground"
              >
                {state}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row}>
              <th
                scope="row"
                className="pr-2 text-left font-mono text-xs font-normal text-muted-foreground"
              >
                {row}
              </th>
              {states.map((state) => (
                <td key={state}>{render(row, pin(state))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
