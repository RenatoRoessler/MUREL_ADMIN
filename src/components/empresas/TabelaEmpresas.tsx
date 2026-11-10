"use client";

import Link from "next/link";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCnpj } from "@/lib/format/cnpj";
import { formatDate } from "@/lib/format/date";
import { formatMoney } from "@/lib/format/money";
import { statusAssinaturaInfo } from "@/lib/format/status";
import type { EmpresaResumo } from "@/types/admin";

const nome = (empresa: EmpresaResumo) => empresa.nomeFantasia || empresa.razaoSocial;

function Vencimento({ dias }: { dias: number | null }) {
  if (dias === null) return <Mutado>—</Mutado>;
  if (dias < 0) return <StatusBadge label={`Vencida há ${-dias} d`} tone="alerta" />;
  if (dias <= 7) return <StatusBadge label={`Em ${dias} d`} tone="aviso" />;
  return <span>{`Em ${dias} d`}</span>;
}

const COLUNAS: Column<EmpresaResumo>[] = [
  {
    key: "empresa",
    header: "Empresa",
    cell: (e) => (
      <div>
        <Link href={`/empresas/${e.empresaGuid}`}>{nome(e)}</Link>
        <div>
          <Mutado>{e.razaoSocial !== nome(e) ? e.razaoSocial : ""}</Mutado>
        </div>
      </div>
    ),
  },
  { key: "cnpj", header: "CNPJ", cell: (e) => <Mono>{formatCnpj(e.cnpj)}</Mono> },
  { key: "local", header: "Cidade/UF", cell: (e) => [e.cidade, e.estado].filter(Boolean).join("/") || "—" },
  {
    key: "situacao",
    header: "Assinatura",
    cell: (e) => {
      const info = statusAssinaturaInfo(e.statusAssinatura);
      return <StatusBadge label={info.label} tone={info.tone} />;
    },
  },
  { key: "plano", header: "Plano", cell: (e) => e.plano ?? <Mutado>—</Mutado> },
  { key: "valor", header: "Valor", align: "right", cell: (e) => <Mono>{formatMoney(e.valorContratado)}</Mono> },
  { key: "fimTrial", header: "Fim do trial", cell: (e) => formatDate(e.dataFimTrial) },
  { key: "proxima", header: "Próxima cobrança", cell: (e) => formatDate(e.dataProximaCobranca) },
  { key: "dias", header: "Vence", cell: (e) => <Vencimento dias={e.diasParaVencer} /> },
  {
    key: "atraso",
    header: "Em atraso",
    align: "right",
    cell: (e) =>
      e.quantidadeEmAtraso > 0 ? (
        <StatusBadge label={`${e.quantidadeEmAtraso} · ${formatMoney(e.valorEmAtraso)}`} tone="alerta" />
      ) : (
        <Mutado>Em dia</Mutado>
      ),
  },
  { key: "ultimo", header: "Último pagamento", cell: (e) => formatDate(e.dataUltimoPagamento) },
];

export function TabelaEmpresas({ empresas, loading }: { empresas: EmpresaResumo[]; loading?: boolean }) {
  return (
    <DataTable
      caption="Empresas clientes"
      columns={COLUNAS}
      rows={empresas}
      getRowKey={(e) => e.empresaGuid}
      loading={loading}
      empty={<EmptyState title="Nenhuma empresa encontrada" description="Ajuste a busca ou os filtros." />}
    />
  );
}
