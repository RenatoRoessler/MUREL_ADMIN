"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { clearTokens, hasSession } from "@/lib/auth";
import { queryKeys } from "@/lib/queryKeys";
import { adminAutenticacao } from "@/services/admin";
import type { AdminSessao } from "@/types/admin";

export type SessionStatus = "carregando" | "autenticado" | "anonimo";

export type SessionValue = {
  status: SessionStatus;
  admin: AdminSessao | null;
  sair: () => Promise<void>;
};

export const SessionContext = createContext<SessionValue | null>(null);

const semAssinatura = () => () => {};

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Cookies só existem no navegador: no servidor (e na hidratação) o estado é "ainda não sei".
  const hidratado = useSyncExternalStore(semAssinatura, () => true, () => false);
  const temSessao = useSyncExternalStore(semAssinatura, hasSession, () => false);

  const eu = useQuery({
    queryKey: queryKeys.sessao,
    queryFn: adminAutenticacao.eu,
    enabled: hidratado && temSessao,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const sair = useCallback(async () => {
    try {
      await adminAutenticacao.logout();
    } catch {
      // Mesmo que o servidor não responda, a sessão local precisa acabar.
    }
    clearTokens();
    queryClient.clear();
    router.replace("/login");
  }, [queryClient, router]);

  const value = useMemo<SessionValue>(() => {
    let status: SessionStatus;
    if (!hidratado) status = "carregando";
    else if (!temSessao) status = "anonimo";
    else if (eu.isPending) status = "carregando";
    else if (eu.isError) status = "anonimo";
    else status = "autenticado";
    return { status, admin: eu.data ?? null, sair };
  }, [hidratado, temSessao, eu.isPending, eu.isError, eu.data, sair]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
