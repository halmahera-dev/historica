"use client";

import type { ReactNode } from "react";

import { ClientError } from "eve/client";
import { latestData } from "eve/events";
import { useEveAgent } from "eve/react";
import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";

import type * as AnswerModule from "@/features/answer/answer";
import { isTyping } from "@/components/theme";
import { useAccount } from "@/features/auth/account";
import { showChatAddress } from "@/features/chat/address";
import { toMessage } from "@/features/chat/attachments";
import { dropDraft, keepDraft, useKeptDraft } from "@/features/chat/draft";
import { useSetStarted } from "@/features/chat/horizon";
import { TimeTravel } from "@/features/chat/time-travel";
import type { Trip } from "@/features/chat/time-travel";
import { latestQuestion, latestReply, replyTexts } from "@/features/chat/transcript";
import type { Reply } from "@/features/chat/transcript";

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert";
import { Composer } from "@workspace/ui/components/composer";
import { Spinner } from "@workspace/ui/components/spinner";
import { cn } from "@workspace/ui/lib/utils";

type RepairData = {
  readonly "openui-repair": {
    readonly status: string;
    readonly turnId: string;
  };
};

/** A question to start from, with a drawing of the kind of answer it gets. */
export interface Example {
  readonly kind: string;
  readonly prompt: string;
  readonly year: number;
  readonly preview: ReactNode;
}

const loadAnswer = async (): Promise<typeof AnswerModule> => import("@/features/answer/answer");
const Answer = lazy(async () => ({ default: (await loadAnswer()).Answer }));
const SignInDialog = lazy(async () => ({
  default: (await import("@/features/auth/sign-in-dialog")).SignInDialog,
}));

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

function Trail({
  trip,
  question,
  reply,
  replies,
  failed,
  opening,
  lost,
  onArrive,
  onFollowUp,
}: {
  readonly trip: Trip;
  readonly question: string | null;
  readonly reply: Reply | null;
  readonly replies: readonly string[];
  readonly failed: boolean;
  readonly opening: boolean;
  readonly lost: boolean;
  readonly onArrive: () => void;
  readonly onFollowUp: (prompt: string) => void;
}): ReactNode {
  if (lost) {
    return (
      <Alert variant="destructive">
        <AlertTitle>This chat couldn't be opened</AlertTitle>
        <AlertDescription>
          Its messages can't be read. Start a new chat to ask again.
        </AlertDescription>
      </Alert>
    );
  }
  if (trip.status === "arrived" && (failed || reply)) {
    return (
      <Suspense fallback={null}>
        <Answer
          question={question}
          replies={replies}
          isStreaming={!failed && !!reply?.isStreaming}
          failed={failed}
          onFollowUp={onFollowUp}
        />
      </Suspense>
    );
  }
  return (
    <div className="my-auto">
      {opening ? (
        <Spinner className="mx-auto size-6" />
      ) : (
        <TimeTravel trip={trip} onArrive={onArrive} />
      )}
    </div>
  );
}

const settled: Trip = { status: "arrived", year: null };
const noExamples: readonly Example[] = [];

/**
 * The chat screen. A new chat shows the welcome, the composer and the examples. Once a question is
 * sent, or for a saved chat, the answer takes the page and the composer sits at the bottom.
 */
export function Starter({
  welcome,
  examples = noExamples,
  chatId,
}: {
  readonly welcome?: ReactNode;
  readonly examples?: readonly Example[];
  readonly chatId?: string;
}): ReactNode {
  const account = useAccount();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const kept = useKeptDraft();
  const [typed, setDraft] = useState<string | null>(null);
  const draft = typed ?? (chatId === undefined ? kept : "");
  const [files, setFiles] = useState<readonly File[]>([]);
  const [trip, setTrip] = useState<Trip | null>(chatId === undefined ? null : settled);
  const [outcome, setOutcome] = useState<"pending" | "answered" | "failed" | "undelivered">(
    chatId === undefined ? "pending" : "answered",
  );
  const [signIn, setSignIn] = useState<"unasked" | "open" | "closed">("unasked");
  const setStarted = useSetStarted();
  const sent = useRef<{ readonly text: string; readonly files: readonly File[] } | null>(null);
  const agent = useEveAgent({
    ...(chatId === undefined
      ? {}
      : { initialSession: { sessionId: chatId, streamIndex: 0 }, resume: true }),
    onError: () => {
      if (sent.current) giveBack(sent.current.text, sent.current.files);
    },
  });
  const broken = agent.error !== undefined && agent.status !== "resuming";
  const repair = latestData<RepairData>(agent.view, "openui-repair");
  const repairingTurnId = repair?.status === "repairing" && !broken ? repair.turnId : undefined;
  const asking = agent.status !== "idle" || repairingTurnId !== undefined;
  const reply = latestReply(agent.messages, asking, repairingTurnId);
  const undelivered = outcome === "undelivered";
  const failed =
    undelivered ||
    (!reply && (outcome === "failed" || (outcome === "answered" && (!asking || broken))));

  const startedId = chatId === undefined && reply ? agent.session?.sessionId : undefined;

  useEffect(() => {
    if (startedId !== undefined) showChatAddress(startedId);
  }, [startedId]);

  useEffect(() => {
    if (!account && typed !== null) keepDraft(typed);
  }, [account, typed]);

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

  const giveBack = (text: string, attached: readonly File[]): void => {
    setDraft((current) => current || text);
    setFiles((current) => (current.length > 0 ? current : attached));
  };

  const ask = async (text: string, attached: readonly File[]): Promise<void> => {
    let delivered = false;
    sent.current = { text, files: attached };
    try {
      const delivery = await agent.send(await toMessage(text, attached));
      delivered = true;
      const result = await delivery.result();
      if (result.status === "failed" || !result.reply) {
        giveBack(text, attached);
        setOutcome("failed");
        return;
      }
      setOutcome("answered");
    } catch (error) {
      if (ClientError.is(error) && error.status === 401) {
        startTransition(() => {
          setStarted(false);
          setTrip(chatId === undefined ? null : settled);
        });
        setDraft(text);
        setFiles(attached);
        keepDraft(text);
        setSignIn("open");
        return;
      }
      giveBack(text, attached);
      setOutcome(delivered ? "failed" : "undelivered");
    }
  };

  const submitPrompt = (rawText: string, attached: readonly File[]): void => {
    if (asking || trip?.status === "traveling") return;
    const text = rawText.trim();
    if (!text && attached.length === 0) return;
    if (!account) {
      keepDraft(text);
      setDraft(text);
      setSignIn("open");
      return;
    }
    const asked = examples.find((example) => example.prompt === text);
    dropDraft();
    void loadAnswer();
    startTransition(() => {
      setStarted(true);
      setOutcome("pending");
      setTrip({ status: "traveling", year: asked?.year ?? null });
    });
    void ask(text, attached);
    setDraft("");
    setFiles([]);
  };

  const send = (): void => {
    submitPrompt(draft, files);
  };

  const followUp = (prompt: string): void => {
    submitPrompt(prompt, []);
  };

  const pick = (prompt: string): void => {
    setDraft(prompt);
    textarea.current?.focus();
  };

  return (
    <main
      className={cn(
        "mx-auto flex w-full max-w-5xl flex-1 flex-col px-6",
        trip ? "pt-14 md:pt-20" : "justify-center pt-16 above-horizon",
      )}
    >
      <div
        data-horizon-anchor={trip ? undefined : true}
        className={cn(trip && "flex flex-1 flex-col")}
      >
        {trip ? (
          <ViewTransition key="answer" default="none" enter="stage-enter">
            <div className="flex flex-1 flex-col pb-8">
              <Trail
                trip={trip}
                question={latestQuestion(agent.messages)}
                reply={reply}
                replies={replyTexts(agent.messages)}
                failed={failed}
                opening={agent.status === "resuming"}
                lost={chatId !== undefined && broken && agent.events.length === 0}
                onArrive={() => setTrip({ ...trip, status: "arrived" })}
                onFollowUp={followUp}
              />
            </div>
          </ViewTransition>
        ) : (
          <ViewTransition key="welcome" default="none" enter="stage-return" exit="stage-leave">
            {welcome}
          </ViewTransition>
        )}
        <ViewTransition name="composer" default="none" update="composer-glide">
          <div className={trip ? "sticky bottom-0 pt-2 pb-safe-4" : "mt-10"}>
            {trip && (
              <ViewTransition default="none" enter="stage-enter">
                <div aria-hidden className="dock-fade absolute inset-0 -z-10 bg-background" />
              </ViewTransition>
            )}
            <div className="mx-auto w-full max-w-3xl">
              <Composer
                textareaRef={textarea}
                label="Message"
                placeholder="Show me..."
                suggestions={daydreams}
                value={draft}
                onValueChange={setDraft}
                files={files}
                onFilesChange={setFiles}
                onSubmit={send}
              />
            </div>
          </div>
        </ViewTransition>
        {trip ? null : (
          <ViewTransition default="none" enter="stage-return" exit="stage-leave">
            <div className="mx-auto mt-6 grid w-full max-w-3xl grid-cols-2 gap-3 *:rise-in sm:grid-cols-4">
              {examples.map((example) => (
                <ExampleCard key={example.prompt} example={example} onPick={pick} />
              ))}
            </div>
          </ViewTransition>
        )}
      </div>
      {signIn !== "unasked" && (
        <Suspense fallback={null}>
          <SignInDialog
            open={signIn === "open"}
            onOpenChange={(open) => setSignIn(open ? "open" : "closed")}
          />
        </Suspense>
      )}
    </main>
  );
}
