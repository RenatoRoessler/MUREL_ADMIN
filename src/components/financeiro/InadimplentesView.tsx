"use client";

import { ErrorState } from "@/components/ui/ErrorState";
import { useInadimplentes } from "@/hooks/admin/useDados";
import { TabelaInadimplentes } from "./TabelaInadimplentes";

export function InadimplentesView() {
  const consulta = useInadimplentes();
  if (consulta.isError) return <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />;
  return <TabelaInadimplentes inadimplentes={consulta.data ?? []} loading={consulta.isPending} />;
}
