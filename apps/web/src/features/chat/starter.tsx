"use client";

import type { ReactNode } from "react";

import { useEffect, useRef, useState } from "react";

import { isTyping } from "@/components/theme";
import { TimeTravel } from "@/features/chat/time-travel";
import type { Trip } from "@/features/chat/time-travel";

import { Composer } from "@workspace/ui/components/composer";

/** A question to start from, with a drawing of the kind of answer it gets. */
export interface Example {
  readonly kind: string;
  readonly prompt: string;
  readonly year: number;
  readonly preview: ReactNode;
}

const daydreams = [
  "What did Rome smell like?",
  "Could Cleopatra have eaten pizza?",
  "How long does it take to build a pyramid?",
  "Did samurai and cowboys ever overlap?",
  "What was on TV when the Berlin Wall fell?",
];

function ExampleCard({
  example,
  onPick,
}: {
  readonly example: Example;
  readonly onPick: (prompt: string) => void;
}): ReactNode {
  return (
    <button
      type="button"
      data-plays
      className="flex pressable flex-col gap-3 rounded-4xl surface-interactive bg-card surface-lit p-2 pb-3 text-left shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      onClick={() => onPick(example.prompt)}
    >
      <span className="block w-full overflow-hidden rounded-xl bg-accent p-2">
        {example.preview}
      </span>
      <span className="flex flex-col gap-1 px-1">
        <span className="type-label text-muted-foreground">{example.kind}</span>
        <span className="text-sm text-pretty">{example.prompt}</span>
      </span>
    </button>
  );
}

/** The composer and the example prompts that fill it. */
export function Starter({ examples }: { readonly examples: readonly Example[] }): ReactNode {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<readonly File[]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const modified = event.metaKey || event.ctrlKey || event.altKey || event.repeat;
      if (event.key !== "/" || modified || isTyping(event.target)) return;
      event.preventDefault();
      textarea.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const edit = (value: string): void => {
    setDraft(value);
    setTrip(null);
  };

  const send = (): void => {
    if (trip?.status === "traveling") return;
    const asked = examples.find((example) => example.prompt === draft.trim());
    setTrip({ status: "traveling", year: asked?.year ?? null });
  };

  const pick = (prompt: string): void => {
    setDraft(prompt);
    textarea.current?.focus();
  };

  return (
    <>
      <div className="mt-10">
        <Composer
          textareaRef={textarea}
          label="Message"
          placeholder="Show me..."
          suggestions={daydreams}
          value={draft}
          onValueChange={edit}
          files={files}
          onFilesChange={setFiles}
          onSubmit={send}
        />
      </div>
      {trip ? (
        <div className="mt-6 appear">
          <TimeTravel trip={trip} onArrive={() => setTrip({ ...trip, status: "arrived" })} />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 *:rise-in sm:grid-cols-4">
          {examples.map((example) => (
            <ExampleCard key={example.prompt} example={example} onPick={pick} />
          ))}
        </div>
      )}
    </>
  );
}
