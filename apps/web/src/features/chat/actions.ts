"use server";

import { currentAccount } from "@/features/auth/server";
import { listChats } from "@workspace/db/chat";
import type { ChatRecord } from "@workspace/db/chat";

/** The signed-in person's chats, or `null` when the session has ended. */
export async function loadChats(): Promise<readonly ChatRecord[] | null> {
  const account = await currentAccount();
  return account ? listChats(account.id) : null;
}
