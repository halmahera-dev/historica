"use client";

import type { ReactNode } from "react";

import { UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { useAccount } from "@/features/auth/account";
import { signOut } from "@/features/auth/actions";
import { SignInButton } from "@/features/auth/sign-in-button";

import { useIsMobile } from "@workspace/ui/hooks/use-mobile";

import { Button } from "@workspace/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@workspace/ui/components/popover";
import { RailButton } from "@workspace/ui/components/rail";

/** The rail button for signing in and out. */
export function AccountButton(): ReactNode {
  const account = useAccount();
  const mobile = useIsMobile();

  return (
    <Popover>
      <PopoverTrigger render={<RailButton tooltip={account ? "Account" : "Sign in"} />}>
        <HugeiconsIcon icon={UserIcon} strokeWidth={1.8} />
      </PopoverTrigger>
      <PopoverContent
        side={mobile ? "bottom" : "right"}
        align={mobile ? "start" : "end"}
        sideOffset={12}
        collisionPadding={12}
      >
        <PopoverTitle>{account ? account.name : "Sign in"}</PopoverTitle>
        <p className="truncate px-2 pt-1 pb-3 text-sm text-muted-foreground">
          {account ? account.email : "Sign in to keep your chats."}
        </p>
        {account ? (
          <form action={signOut}>
            <Button type="submit" variant="secondary" className="w-full">
              Sign out
            </Button>
          </form>
        ) : (
          <SignInButton />
        )}
      </PopoverContent>
    </Popover>
  );
}
