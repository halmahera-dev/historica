import type { ReactNode } from "react";

import { notFound } from "next/navigation";

import { currentAccount } from "@/features/auth/server";
import { SignInButton } from "@/features/auth/sign-in-button";
import { hasChat } from "@/features/chat/history";
import { Starter } from "@/features/chat/starter";

/** A past chat, reopened by its owner. */
export async function SavedChat({ chatId }: { readonly chatId: string }): Promise<ReactNode> {
  const account = await currentAccount();
  if (!account) {
    return (
      <main className="mx-auto flex w-full max-w-xs flex-1 flex-col justify-center gap-4 px-6 text-center">
        <h1 className="type-title">Sign in to see your chats</h1>
        <SignInButton />
      </main>
    );
  }
  if (!(await hasChat(account.id, chatId))) notFound();

  return <Starter key={chatId} chatId={chatId} />;
}
