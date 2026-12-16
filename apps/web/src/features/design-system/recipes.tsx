import type { ReactNode } from "react";

import { Section } from "@/features/design-system/parts";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";

function Pair({
  rule,
  good,
  bad,
}: {
  readonly rule: string;
  readonly good: ReactNode;
  readonly bad: ReactNode;
}): ReactNode {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">{rule}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex min-h-28 flex-col justify-between gap-4 rounded-4xl bg-card p-4 shadow-card">
          <p className="type-label text-muted-foreground">Do</p>
          <div className="flex flex-wrap items-center gap-2">{good}</div>
        </div>
        <div className="flex min-h-28 flex-col justify-between gap-4 rounded-4xl bg-card p-4 shadow-card">
          <p className="type-label text-destructive">{"Don't"}</p>
          <div className="flex flex-wrap items-center gap-2">{bad}</div>
        </div>
      </div>
    </div>
  );
}

export function Recipes(): ReactNode {
  return (
    <>
      <Section id="rules" title="Do and don't" note="The three rules that are easiest to break.">
        <Pair
          rule="One rose action per screen."
          good={
            <>
              <Button variant="brand">Save event</Button>
              <Button variant="secondary">Edit date</Button>
            </>
          }
          bad={
            <>
              <Button variant="brand">Save event</Button>
              <Button variant="brand">Edit date</Button>
            </>
          }
        />
        <Pair
          rule="Red always carries a word, because it sits close to rose."
          good={<Badge variant="destructive">2 days left</Badge>}
          bad={<Badge variant="destructive">2</Badge>}
        />
        <Pair
          rule="A duration has its unit."
          good={<span className="text-sm">The siege lasted 53 days.</span>}
          bad={<span className="text-sm">The siege lasted 53.</span>}
        />
      </Section>
    </>
  );
}
