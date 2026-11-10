"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/ui/ErrorState";
import { Mutado } from "@/components/ui/FiltrosBar";
import { Pagination } from "@/components/ui/Pagination";
import { useEmpresas } from "@/hooks/admin/useDados";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { empresasFiltrosSchema } from "@/lib/schemas/filtros";
import { FiltrosEmpresas } from "./FiltrosEmpresas";
import { TabelaEmpresas } from "./TabelaEmpresas";

export function EmpresasView() {
  const { filtros, atualizar, limpar } = useUrlFilters(empresasFiltrosSchema);
  const consulta = useEmpresas(filtros);
  const pagina = consulta.data;

  return (
    <>
      <PageHeader title="Empresas" description="Clientes do GIPE: assinatura, cobrança e uso." />
      <FiltrosEmpresas filtros={filtros} onChange={atualizar} onLimpar={limpar} />
      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : (
        <>
          <TabelaEmpresas empresas={pagina?.items ?? []} loading={consulta.isPending} />
          {pagina ? (
            <Pagination
              page={pagina.page}
              pageSize={pagina.pageSize}
              totalRecords={pagina.totalRecords}
              totalPages={pagina.totalPages}
              onPageChange={(p) => atualizar({ pagina: p })}
              onPageSizeChange={(tamanhoPagina) => atualizar({ tamanhoPagina, pagina: 1 })}
            />
          ) : (
            <Mutado>&nbsp;</Mutado>
          )}
        </>
      )}
    </>
  );
}
