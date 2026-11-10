"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { cobrancasFiltrosSchema } from "@/lib/schemas/filtros";
import { CobrancasLista } from "./CobrancasLista";

export function CobrancasView() {
  const { filtros, atualizar, limpar } = useUrlFilters(cobrancasFiltrosSchema);

  return (
    <>
      <PageHeader title="Cobranças" description="Mensalidades e cobranças avulsas das empresas clientes." />
      <CobrancasLista filtros={filtros} onChange={atualizar} onLimpar={limpar} />
    </>
  );
}
