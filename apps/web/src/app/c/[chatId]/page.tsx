import type { ReactNode } from "react";

import { SavedChat } from "@/features/chat/saved-chat";

export default async function Page({
  params,
}: {
  readonly params: Promise<{ readonly chatId: string }>;
}): Promise<ReactNode> {
  const { chatId } = await params;
  return <SavedChat chatId={chatId} />;
}
