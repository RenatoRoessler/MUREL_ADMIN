"use client";

import Link from "next/link";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatMoney } from "@/lib/format/money";
import type { Inadimplente } from "@/types/admin";

const nome = (i: Inadimplente) => i.nomeFantasia || i.razaoSocial || i.empresaGuid;

// Maior valor em atraso primeiro: é quem mais pesa no caixa.
export function ordenarPorValor(lista: Inadimplente[]): Inadimplente[] {
  return [...lista].sort((a, b) => b.valorEmAtraso - a.valorEmAtraso);
}

const COLUNAS: Column<Inadimplente>[] = [
  { key: "empresa", header: "Empresa", cell: (i) => nome(i) },
  { key: "qtd", header: "Cobranças em atraso", align: "right", cell: (i) => <StatusBadge label={String(i.quantidadeEmAtraso)} tone="alerta" /> },
  { key: "valor", header: "Valor em atraso", align: "right", cell: (i) => <Mono>{formatMoney(i.valorEmAtraso)}</Mono> },
  {
    key: "acoes",
    header: "Ações",
    cell: (i) => (
      <span>
        <Link href={`/empresas/${i.empresaGuid}`}>Ver empresa</Link>
        {" · "}
        <Link href={`/cobrancas?empresaGuid=${i.empresaGuid}&emAtraso=true`}>Ver cobranças em atraso</Link>
      </span>
    ),
  },
];

export function TabelaInadimplentes({ inadimplentes, loading }: { inadimplentes: Inadimplente[]; loading?: boolean }) {
  return (
    <DataTable
      caption="Empresas inadimplentes"
      columns={COLUNAS}
      rows={ordenarPorValor(inadimplentes)}
      getRowKey={(i) => i.empresaGuid}
      loading={loading}
      empty={<EmptyState title="Nenhuma empresa inadimplente" description="Todas as cobranças vencidas foram pagas." />}
    />
  );
}
