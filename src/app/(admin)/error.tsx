"use client";

import { ErrorState } from "@/components/ui/ErrorState";

// Limite de erro das telas do painel: o menu continua de pé e o usuário pode tentar de novo.
export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState message="Algo deu errado ao abrir esta página." onRetry={reset} />;
}
