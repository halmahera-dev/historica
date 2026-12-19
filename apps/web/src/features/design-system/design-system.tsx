import type { ReactNode } from "react";

import { Actions } from "@/features/design-system/actions";
import { AnswerVisuals } from "@/features/design-system/answer-visuals";
import { Display } from "@/features/design-system/display";
import { Feedback } from "@/features/design-system/feedback";
import { Foundations } from "@/features/design-system/foundations";
import { Inputs } from "@/features/design-system/inputs";
import { Recipes } from "@/features/design-system/recipes";

const sections = [
  { id: "foundations", label: "Foundations" },
  { id: "actions", label: "Actions" },
  { id: "inputs", label: "Inputs" },
  { id: "navigation", label: "Navigation" },
  { id: "data", label: "Data" },
  { id: "feedback", label: "Feedback" },
  { id: "overlays", label: "Overlays" },
  { id: "conversation", label: "Conversation" },
  { id: "answers", label: "Answer visuals" },
  { id: "rules", label: "Do and don't" },
];

/** Living reference for docs/design.md, rendered from the real tokens and components. */
export function DesignSystem(): ReactNode {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-24 sm:px-8">
      <header className="flex flex-col gap-6 py-16">
        <p className="type-label text-muted-foreground">Themed from docs/design.md</p>
        <h1 className="type-display">The Historica design system</h1>
        <p className="max-w-xl type-lead text-muted-foreground">
          Quiet surfaces, soft shadows, pills, and one rose accent. Press Shift+D to see all of it
          in the other theme.
        </p>
        <nav aria-label="Sections" className="flex flex-wrap gap-x-5 gap-y-2">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {section.label}
            </a>
          ))}
        </nav>
      </header>
      <Foundations />
      <Actions />
      <Inputs />
      <Display />
      <Feedback />
      <AnswerVisuals />
      <Recipes />
    </div>
  );
}
