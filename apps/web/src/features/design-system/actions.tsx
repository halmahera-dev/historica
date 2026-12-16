"use client";

import type { ReactNode } from "react";

import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Block, Frame, Row, Section } from "@/features/design-system/parts";
import { StateMatrix } from "@/features/design-system/state-matrix";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { HoldButton } from "@workspace/ui/components/hold-button";
import { Spinner } from "@workspace/ui/components/spinner";

const variants = [
  "default",
  "brand",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

const labels = {
  default: "Open timeline",
  brand: "Save event",
  secondary: "Edit date",
  outline: "View source",
  ghost: "Dismiss",
  destructive: "Delete event",
  link: "Citation",
};

const badges = [
  { variant: "brand", label: "Verified" },
  { variant: "secondary", label: "Disputed" },
  { variant: "destructive", label: "Lost" },
  { variant: "count", label: "3" },
  { variant: "default", label: "New" },
  { variant: "outline", label: "Ancient" },
  { variant: "ghost", label: "Draft" },
  { variant: "link", label: "Herodotus 7.33" },
] as const;

function Hold(): ReactNode {
  const [run, setRun] = useState(0);

  return (
    <Row>
      <HoldButton
        key={run}
        label="Hold to delete"
        confirmedLabel="Deleted"
        onConfirm={() => undefined}
      />
      <Button variant="link" size="sm" onClick={() => setRun(run + 1)}>
        Reset
      </Button>
    </Row>
  );
}

export function Actions(): ReactNode {
  return (
    <Section
      id="actions"
      title="Actions"
      note="The ink pill is the main action. Rose is for one hero or confirm action per screen."
    >
      <Block name="Button" use="Every variant in every state, pinned so you can compare them.">
        <Frame>
          <StateMatrix
            rows={variants}
            states={["default", "hover", "focus", "disabled"]}
            render={(variant, props) => (
              <Button variant={variant} {...props}>
                {labels[variant]}
              </Button>
            )}
          />
        </Frame>
      </Block>

      <Block
        name="Sizes and icons"
        use="24, 28, 32 and 44px. One leading icon at most, never a trailing arrow."
      >
        <Frame>
          <Row>
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
          </Row>
          <Row>
            <Button variant="secondary">
              <HugeiconsIcon icon={Search01Icon} data-icon="inline-start" />
              Find an event
            </Button>
            <Button variant="outline" size="icon" aria-label="Close">
              <HugeiconsIcon icon={Cancel01Icon} />
            </Button>
            <Button disabled>
              <Spinner data-icon="inline-start" />
              Loading
            </Button>
          </Row>
          <div className="w-full max-w-sm">
            <Button wide>Long label: open the fall of Constantinople, 1453</Button>
          </div>
        </Frame>
      </Block>

      <Block name="HoldButton" use="A destructive action that needs a deliberate press.">
        <Frame>
          <Hold />
        </Frame>
      </Block>

      <Block
        name="Badge"
        use="A 20px status pill. A red badge always carries a word, never color alone."
      >
        <Frame>
          <Row>
            {badges.map((badge) => (
              <Badge key={badge.variant} variant={badge.variant}>
                {badge.label}
              </Badge>
            ))}
          </Row>
        </Frame>
      </Block>
    </Section>
  );
}
