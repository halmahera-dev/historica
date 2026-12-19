/** The part of an agent message that a conversation is read from. */
export interface TranscriptMessage {
  readonly role: string;
  readonly parts: readonly { readonly type: string; readonly text?: string }[];
  readonly metadata?: { readonly status?: string; readonly turnId?: string };
}

/** One attempt by the agent at answering, so far. */
export interface Reply {
  readonly text: string;
  readonly isStreaming: boolean;
}

/**
 * A question and every attempt at its answer, oldest first. Repairs add attempts. The question is
 * `null` when only files were sent.
 */
export interface Exchange {
  readonly id: number;
  readonly question: string | null;
  readonly replies: readonly Reply[];
}

function textOf(message: TranscriptMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("");
}

/**
 * The conversation as questions and their answers. Questions that never reached the agent are left
 * out. The turns in `repairTurnIds` were started by the server to fix an answer, so their replies
 * belong to the question before them.
 */
export function toExchanges(
  messages: readonly TranscriptMessage[],
  repairTurnIds: ReadonlySet<string>,
): readonly Exchange[] {
  const exchanges: Exchange[] = [];
  for (const message of messages) {
    const { status, turnId } = message.metadata ?? {};
    if (status === "failed") continue;
    const text = textOf(message);
    const current = exchanges.at(-1);
    if (message.role === "user") {
      if (turnId !== undefined && repairTurnIds.has(turnId)) continue;
      exchanges.push({ id: exchanges.length, question: text.trim() || null, replies: [] });
    } else if (text !== "" && current) {
      const reply = { text, isStreaming: status === "streaming" };
      exchanges[current.id] = { ...current, replies: [...current.replies, reply] };
    }
  }
  return exchanges;
}

const headlinePattern = /Spread\(\s*"(?:[^"\\]|\\.)+"/;

/** Whether a reply has reached its headline, the first thing an answer draws. */
export function hasHeadline({ text, isStreaming }: Reply): boolean {
  return !isStreaming || headlinePattern.test(text);
}
