import type { ReactNode } from "react";
import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    classGroups: {
      "type-scale": [
        "type-display",
        "type-headline",
        "type-title",
        "type-lead",
        "type-caption",
        "type-label-mono",
      ],
    },
    conflictingClassGroups: {
      "type-scale": ["font-size", "font-weight", "font-family", "leading", "tracking"],
    },
  },
});

/** A ui-sdk part's props with `className` and `children` narrowed to static values, so a wrapper can merge and compose them. */
export type StyledProps<TProps> = Omit<TProps, "className" | "children"> & {
  readonly className?: string;
  readonly children?: ReactNode;
};
