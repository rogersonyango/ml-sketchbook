"use client";

import { createContext, useContext } from "react";
import type { ProviderId } from "@/lib/server/env";

interface Accounts {
  /** False when this copy of the site has no database or sign-in keys: progress stays in the browser. */
  enabled: boolean;
  providers: ProviderId[];
}

const AccountsContext = createContext<Accounts>({ enabled: false, providers: [] });

export function AccountsProvider({ value, children }: { value: Accounts; children: React.ReactNode }) {
  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

export function useAccounts() {
  return useContext(AccountsContext);
}
