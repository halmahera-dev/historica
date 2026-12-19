"use client";

import type { ReactNode } from "react";

import { SignInButton } from "@/features/auth/sign-in-button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";

/** Asks a signed-out person to sign in before their question is sent. */
export function SignInDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}): ReactNode {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in to ask Historica</DialogTitle>
          <DialogDescription>
            Your question stays in the box, and your chats are saved to your account.
          </DialogDescription>
        </DialogHeader>
        <SignInButton />
      </DialogContent>
    </Dialog>
  );
}
