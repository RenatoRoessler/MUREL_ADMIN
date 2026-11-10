"use client";

import { SeletorEmpresa } from "@/components/cobrancas/SeletorEmpresa";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/ui/ErrorState";
import { FiltrosBar } from "@/components/ui/FiltrosBar";
import { Pagination } from "@/components/ui/Pagination";
import { useAuditoria } from "@/hooks/admin/useDados";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { auditoriaFiltrosSchema } from "@/lib/schemas/filtros";
import { TabelaAuditoria } from "./TabelaAuditoria";

export function AuditoriaView() {
  const { filtros, atualizar } = useUrlFilters(auditoriaFiltrosSchema);
  const consulta = useAuditoria(filtros);
  const pagina = consulta.data;

  return (
    <>
      <PageHeader title="Auditoria" description="Registro das ações dos administradores, do mais recente ao mais antigo." />
      <FiltrosBar>
        <SeletorEmpresa
          label="Filtrar por empresa"
          value={filtros.empresaGuid}
          onChange={(empresaGuid) => atualizar({ empresaGuid })}
        />
      </FiltrosBar>
      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : (
        <>
          <TabelaAuditoria registros={pagina?.items ?? []} loading={consulta.isPending} />
          {pagina ? (
            <Pagination
              page={pagina.page}
              pageSize={pagina.pageSize}
              totalRecords={pagina.totalRecords}
              totalPages={pagina.totalPages}
              onPageChange={(p) => atualizar({ pagina: p })}
              onPageSizeChange={(tamanhoPagina) => atualizar({ tamanhoPagina, pagina: 1 })}
            />
          ) : null}
        </>
      )}
    </>
  );
}
