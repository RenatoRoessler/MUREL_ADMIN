"use client";

import Link from "next/link";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDateTime } from "@/lib/format/date";
import { resumirDetalhe, rotuloDaAcao } from "@/lib/format/auditoria";
import type { AuditoriaAdmin } from "@/types/admin";
import { DetalheExpansivel } from "./DetalheExpansivel";

const COLUNAS: Column<AuditoriaAdmin>[] = [
  { key: "data", header: "Data e hora", cell: (a) => formatDateTime(a.data) },
  { key: "admin", header: "Admin", cell: (a) => a.adminNome },
  { key: "acao", header: "Ação", cell: (a) => <StatusBadge label={rotuloDaAcao(a.acao)} tone="info" /> },
  {
    key: "entidade",
    header: "Entidade",
    cell: (a) => (
      <span>
        {a.entidade} <Mono>#{a.entidadeId}</Mono>
      </span>
    ),
  },
  {
    key: "empresa",
    header: "Empresa",
    cell: (a) =>
      a.empresaGuid ? <Link href={`/empresas/${a.empresaGuid}`}>{a.razaoSocial ?? a.empresaGuid}</Link> : <Mutado>—</Mutado>,
  },
  {
    key: "detalhe",
    header: "Detalhe",
    cell: (a) => <DetalheExpansivel texto={a.detalhe ? resumirDetalhe(a.detalhe) : null} rotulo={`detalhe do registro ${a.adminAuditoriaId}`} />,
  },
  {
    key: "motivo",
    header: "Motivo",
    cell: (a) => <DetalheExpansivel texto={a.motivo} rotulo={`motivo do registro ${a.adminAuditoriaId}`} />,
  },
  { key: "ip", header: "IP", cell: (a) => <Mono>{a.ip || "—"}</Mono> },
];

// Somente leitura: não há nenhum controle de edição ou exclusão por desenho.
export function TabelaAuditoria({ registros, loading }: { registros: AuditoriaAdmin[]; loading?: boolean }) {
  return (
    <DataTable
      caption="Registros de auditoria"
      columns={COLUNAS}
      rows={registros}
      getRowKey={(a) => a.adminAuditoriaId}
      loading={loading}
      empty={<EmptyState title="Nenhum registro de auditoria" description="As ações dos administradores aparecem aqui." />}
    />
  );
}
