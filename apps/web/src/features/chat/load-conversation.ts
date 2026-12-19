import type * as ConversationModule from "@/features/chat/conversation";

/** Loads the code that draws answers. Call it early, so it is ready when the answer is. */
export async function loadConversation(): Promise<typeof ConversationModule> {
  return import("@/features/chat/conversation");
}
