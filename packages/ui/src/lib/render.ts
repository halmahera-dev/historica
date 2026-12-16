import type { RenderProp } from "@ui-sdk/react/primitive";
import type * as React from "react";

import { mergeProps, renderElement } from "@ui-sdk/react/primitive";

type StateValue = string | boolean | null | undefined;

/** Props for a part that renders `TTag`, or the element passed as `render`. */
export type RenderProps<TTag extends keyof React.JSX.IntrinsicElements> =
  React.ComponentProps<TTag> & {
    readonly render?: RenderProp;
  };

interface RenderPartOptions {
  readonly defaultTagName: keyof React.JSX.IntrinsicElements;
  readonly props: Record<string, unknown>;
  readonly render?: RenderProp;
  readonly state: Readonly<Record<string, StateValue>>;
}

function dataAttributes(state: RenderPartOptions["state"]): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const [key, value] of Object.entries(state)) {
    if (typeof value === "string") {
      attributes[`data-${key}`] = value;
    } else if (value === true) {
      attributes[`data-${key}`] = "";
    }
  }
  return attributes;
}

/** Renders a styled part on ui-sdk's `renderElement`, writing each state entry as a `data-*` attribute. */
export function renderPart({
  defaultTagName,
  props,
  render,
  state,
}: RenderPartOptions): React.ReactElement {
  return renderElement(defaultTagName, mergeProps(dataAttributes(state), props), render, state);
}

export { mergeProps };
