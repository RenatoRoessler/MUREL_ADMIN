"use client";

import { useContext } from "react";
import { SessionContext, type SessionValue } from "@/contexts/SessionContext";

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession precisa estar dentro de <SessionProvider>.");
  return value;
}
