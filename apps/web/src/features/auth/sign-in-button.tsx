"use client";

import type { ReactNode } from "react";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { signInWithGoogle } from "@/features/auth/actions";

import { Button } from "@workspace/ui/components/button";
import { Spinner } from "@workspace/ui/components/spinner";

function Submit(): ReactNode {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Spinner /> : <img src="/google.svg" alt="" width={16} height={16} />}
      Continue with Google
    </Button>
  );
}

/** Starts Google sign-in. */
export function SignInButton(): ReactNode {
  const [problem, signIn] = useActionState(signInWithGoogle, null);

  return (
    <form action={signIn}>
      <Submit />
      {problem && (
        <p role="alert" className="mt-2 text-sm text-pretty text-destructive">
          {problem}
        </p>
      )}
    </form>
  );
}
