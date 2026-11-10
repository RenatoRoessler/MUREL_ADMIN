"use client";

import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { formatMoney } from "@/lib/format/money";
import type { PontoSerie } from "@/lib/financeiro/series";

type TabelaSerieProps = { caption: string; rotuloPeriodo: string; pontos: PontoSerie[]; vazio: string; loading?: boolean };

// Mesma informação do gráfico, em tabela: alternativa acessível e fonte para conferir os números.
export function TabelaSerie({ caption, rotuloPeriodo, pontos, vazio, loading }: TabelaSerieProps) {
  const colunas: Column<PontoSerie>[] = [
    { key: "periodo", header: rotuloPeriodo, cell: (p) => p.rotulo },
    { key: "valor", header: "Valor", align: "right", cell: (p) => <Mono>{formatMoney(p.valor)}</Mono> },
    { key: "quantidade", header: "Quantidade", align: "right", cell: (p) => (p.quantidade === null ? <Mutado>—</Mutado> : p.quantidade) },
  ];

  return (
    <DataTable
      caption={caption}
      columns={colunas}
      rows={pontos}
      getRowKey={(p) => p.rotulo}
      loading={loading}
      empty={<EmptyState title={vazio} />}
    />
  );
}
