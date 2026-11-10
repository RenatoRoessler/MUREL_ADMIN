"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCnpj } from "@/lib/format/cnpj";
import { formatDate } from "@/lib/format/date";
import { formatPhone } from "@/lib/format/phone";
import { statusProspectInfo } from "@/lib/format/status";
import type { Prospect } from "@/types/admin";

type ListaProspectsProps = {
  prospects: Prospect[];
  loading?: boolean;
  onMudarEtapa: (prospect: Prospect) => void;
};

export function ListaProspects({ prospects, loading, onMudarEtapa }: ListaProspectsProps) {
  const colunas: Column<Prospect>[] = [
    {
      key: "nome",
      header: "Empresa",
      cell: (p) => (
        <div>
          <Link href={`/prospeccao/${p.prospectId}`}>{p.nome}</Link>
          <div>{p.cnpj ? <Mono>{formatCnpj(p.cnpj)}</Mono> : null}</div>
        </div>
      ),
    },
    {
      key: "contato",
      header: "Contato",
      cell: (p) => (
        <div>
          <div>{p.contatoNome || <Mutado>—</Mutado>}</div>
          <Mutado>{p.telefone ? formatPhone(p.telefone) : p.email || ""}</Mutado>
        </div>
      ),
    },
    { key: "local", header: "Cidade/UF", cell: (p) => [p.cidade, p.uf].filter(Boolean).join("/") || "—" },
    {
      key: "etapa",
      header: "Etapa",
      cell: (p) => {
        const info = statusProspectInfo(p.status);
        return <StatusBadge label={info.label} tone={info.tone} />;
      },
    },
    { key: "responsavel", header: "Cadastrado por", cell: (p) => p.adminNome },
    {
      key: "interacao",
      header: "Última interação",
      cell: (p) => (p.dataUltimaInteracao ? formatDate(p.dataUltimaInteracao) : <Mutado>Nenhuma</Mutado>),
    },
    {
      key: "acoes",
      header: "Ações",
      cell: (p) => (
        <Button variant="ghost" onClick={() => onMudarEtapa(p)} aria-label={`Mudar etapa de ${p.nome}`}>
          Mudar etapa
        </Button>
      ),
    },
  ];

  return (
    <DataTable
      caption="Prospects"
      columns={colunas}
      rows={prospects}
      getRowKey={(p) => p.prospectId}
      loading={loading}
      empty={<EmptyState title="Nenhum prospect encontrado" description="Cadastre uma empresa para começar o funil." />}
    />
  );
}
