"use client";

import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { acoesDisponiveis, nomeDaEmpresa, type AcaoCobranca } from "@/lib/cobrancas";
import { formatDate } from "@/lib/format/date";
import { formatMoney } from "@/lib/format/money";
import { metodoPagamentoLabel, statusPagamentoInfo } from "@/lib/format/status";
import type { Cobranca } from "@/types/admin";

const ROTULO: Record<AcaoCobranca, string> = { baixar: "Dar baixa", cancelar: "Cancelar", estornar: "Estornar" };

type TabelaCobrancasProps = {
  cobrancas: Cobranca[];
  loading?: boolean;
  ocultarEmpresa?: boolean;
  onAcao: (acao: AcaoCobranca, cobranca: Cobranca) => void;
};

export function TabelaCobrancas({ cobrancas, loading, ocultarEmpresa, onAcao }: TabelaCobrancasProps) {
  const colunas: Column<Cobranca>[] = [
    ...(ocultarEmpresa ? [] : [{ key: "empresa", header: "Empresa", cell: (c: Cobranca) => nomeDaEmpresa(c) }]),
    { key: "valor", header: "Valor", align: "right", cell: (c) => <Mono>{formatMoney(c.valor)}</Mono> },
    { key: "vencimento", header: "Vencimento", cell: (c) => formatDate(c.vencimento) },
    {
      key: "pagamento",
      header: "Pagamento",
      cell: (c) => (c.dataPagamento ? formatDate(c.dataPagamento) : <Mutado>—</Mutado>),
    },
    {
      key: "metodo",
      header: "Método",
      cell: (c) => (c.metodoPagamento ? metodoPagamentoLabel(c.metodoPagamento) : <Mutado>—</Mutado>),
    },
    {
      key: "status",
      header: "Situação",
      cell: (c) => {
        const info = statusPagamentoInfo(c.status);
        return <StatusBadge label={info.label} tone={info.tone} />;
      },
    },
    { key: "obs", header: "Observação", cell: (c) => c.observacao || <Mutado>—</Mutado> },
    {
      key: "acoes",
      header: "Ações",
      cell: (c) => (
        <span>
          {acoesDisponiveis(c.status).map((acao) => (
            <Button
              key={acao}
              variant="ghost"
              onClick={() => onAcao(acao, c)}
              aria-label={`${ROTULO[acao]} cobrança de ${formatMoney(c.valor)} com vencimento em ${formatDate(c.vencimento)}`}
            >
              {ROTULO[acao]}
            </Button>
          ))}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      caption="Cobranças"
      columns={colunas}
      rows={cobrancas}
      getRowKey={(c) => c.cobrancaId}
      loading={loading}
      empty={<EmptyState title="Nenhuma cobrança encontrada" description="Ajuste os filtros ou lance uma nova cobrança." />}
    />
  );
}
