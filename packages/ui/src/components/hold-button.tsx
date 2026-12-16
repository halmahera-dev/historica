"use client";

import { createParts } from "@ui-sdk/react/primitive";

import { buttonVariants } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

import { holdButton } from "./hold-button-primitive";

const { Root } = createParts(holdButton, { root: "button" });

function HoldButton({
  label,
  confirmedLabel,
  onConfirm,
  duration = 1200,
}: {
  label: string;
  confirmedLabel: string;
  onConfirm: () => void;
  duration?: number;
}) {
  return (
    <Root
      duration={duration}
      onConfirm={onConfirm}
      className={cn(
        buttonVariants({ variant: "secondary", size: "sm" }),
        "relative overflow-hidden before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-destructive before:transition-transform before:duration-150 before:ease-linear before:content-[''] data-holding:text-white data-holding:before:scale-x-100 data-holding:before:duration-(--hold-duration)",
      )}
    >
      {({ phase, nudged }) => (
        <span className="relative">
          {phase === "confirmed" ? confirmedLabel : nudged ? "Keep holding" : label}
        </span>
      )}
    </Root>
  );
}

export { HoldButton };
