import { currentAccount } from "@/features/auth/server";
import { listChats } from "@workspace/db/chat";

const headers = { "Cache-Control": "private, no-store" };

/** The signed-in person's chats, most recently used first. */
export async function GET(): Promise<Response> {
  const account = await currentAccount();
  if (!account) return Response.json(null, { status: 401, headers });
  return Response.json(await listChats(account.id), { headers });
}
