"use client";

import type { ReactNode } from "react";

import { createContext, useContext } from "react";

/** The signed-in person. */
export interface Account {
  readonly id: string;
  readonly name: string;
  readonly email: string;
}

const AccountContext = createContext<Account | null>(null);

/** Shares the account the server read with the components below it. */
export function AccountProvider({
  account,
  children,
}: {
  readonly account: Account | null;
  readonly children: ReactNode;
}): ReactNode {
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}

/** The signed-in person, or `null` when signed out. */
export function useAccount(): Account | null {
  return useContext(AccountContext);
}
