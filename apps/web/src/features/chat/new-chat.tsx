import type { ReactNode } from "react";

import { Backdrop } from "@/features/chat/backdrop";
import { BackdropLayer, HorizonProvider } from "@/features/chat/horizon";
import {
  LifespansPreview,
  MapPreview,
  ScalePreview,
  TimelinePreview,
} from "@/features/chat/previews";
import { Starter } from "@/features/chat/starter";
import type { Example } from "@/features/chat/starter";

const examples: readonly Example[] = [
  { kind: "Map", prompt: "Which way did Magellan go?", year: 1519, preview: <MapPreview /> },
  {
    kind: "Timeline",
    prompt: "How fast did Pompeii disappear?",
    year: 79,
    preview: <TimelinePreview />,
  },
  {
    kind: "To scale",
    prompt: "How tiny am I next to the Colossus?",
    year: -280,
    preview: <ScalePreview />,
  },
  {
    kind: "Lifespans",
    prompt: "Who could Cleopatra have met?",
    year: -48,
    preview: <LifespansPreview />,
  },
];

/** The empty state of a chat: a welcome, the composer, and questions with a look at their answers. */
export function NewChat(): ReactNode {
  return (
    <HorizonProvider>
      <div className="flex flex-1 flex-col">
        <BackdropLayer>
          <Backdrop />
        </BackdropLayer>
        <Starter
          examples={examples}
          welcome={
            <div className="mx-auto w-full max-w-3xl">
              <h1 className="blur-in text-center type-display text-balance stagger-0">
                What do you wish you'd seen?
              </h1>
              <p className="mx-auto mt-4 max-w-xl blur-in text-center type-lead text-balance text-muted-foreground stagger-1">
                Ask me anything about history. I'll show you the answer on a map, on a timeline or
                to scale.
              </p>
            </div>
          }
        />
      </div>
    </HorizonProvider>
  );
}
