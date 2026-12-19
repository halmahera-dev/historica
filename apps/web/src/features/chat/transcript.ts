/** The part of an agent message that a reply is read from. */
export interface TranscriptMessage {
  readonly role: string;
  readonly parts: readonly { readonly type: string; readonly text?: string }[];
  readonly metadata?: { readonly status?: string; readonly turnId?: string };
}

/** The agent's reply to the latest question, so far. */
export interface Reply {
  readonly text: string;
  readonly isStreaming: boolean;
}

function isDelivered(message: TranscriptMessage): boolean {
  return message.metadata?.status !== "failed";
}

function textOf(message: TranscriptMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("");
}

/** The text of the last message when the agent wrote it, or `null` while it has none or is being repaired. */
export function latestReply(
  messages: readonly TranscriptMessage[],
  isBusy: boolean,
  repairedTurnId?: string,
): Reply | null {
  const last = messages.findLast(isDelivered);
  if (last?.role !== "assistant") return null;
  if (repairedTurnId !== undefined && last.metadata?.turnId === repairedTurnId) {
    return null;
  }

  const text = textOf(last);
  if (text === "") return null;

  return { text, isStreaming: isBusy || last.metadata?.status === "streaming" };
}

/** The text of the last delivered user prompt, or `null` when none exists yet. */
export function latestQuestion(messages: readonly TranscriptMessage[]): string | null {
  const lastUser = messages.findLast(
    (message) => message.role === "user" && isDelivered(message) && textOf(message).trim() !== "",
  );
  return lastUser ? textOf(lastUser).trim() : null;
}

/** Every reply the agent has written, oldest first. */
export function replyTexts(messages: readonly TranscriptMessage[]): readonly string[] {
  return messages
    .filter((message) => message.role === "assistant" && isDelivered(message))
    .map(textOf)
    .filter((text) => text !== "");
}
