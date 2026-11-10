"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/ui/ErrorState";
import { useTrials } from "@/hooks/admin/useDados";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { trialsFiltrosSchema } from "@/lib/schemas/filtros";
import { FiltrosTrials } from "./FiltrosTrials";
import { TabelaTrials } from "./TabelaTrials";

export function TrialsView() {
  const { filtros, atualizar } = useUrlFilters(trialsFiltrosSchema);
  const consulta = useTrials(filtros);

  return (
    <>
      <PageHeader title="Trials" description="Empresas em período de teste: quem vence logo e quem não está usando." />
      <FiltrosTrials filtros={filtros} onChange={atualizar} />
      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : (
        <TabelaTrials trials={consulta.data ?? []} loading={consulta.isPending} />
      )}
    </>
  );
}
