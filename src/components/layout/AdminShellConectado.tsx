"use client";

import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import { AdminShell } from "./AdminShell";

// Liga o shell à sessão: nome do admin no cabeçalho e o botão "Sair".
export function AdminShellConectado({ children }: { children: ReactNode }) {
  const { admin, sair } = useSession();
  return (
    <AdminShell adminNome={admin?.nome} onSair={() => void sair()}>
      {children}
    </AdminShell>
  );
}
