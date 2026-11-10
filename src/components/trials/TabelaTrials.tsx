"use client";

import Link from "next/link";
import { useState } from "react";
import { EstenderTrialDialog } from "@/components/assinaturas/EstenderTrialDialog";
import { Button } from "@/components/ui/Button";
import { CopiarBotao } from "@/components/ui/CopiarBotao";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCnpj } from "@/lib/format/cnpj";
import { formatDate, formatDateTime } from "@/lib/format/date";
import { formatPhone } from "@/lib/format/phone";
import { classificarTrial, ordenarPorFim, semUsoRecente } from "@/lib/trials";
import type { TrialAdmin } from "@/types/admin";

const nome = (trial: TrialAdmin) => trial.nomeFantasia || trial.razaoSocial;

export function TabelaTrials({ trials, loading }: { trials: TrialAdmin[]; loading?: boolean }) {
  const [estendendo, setEstendendo] = useState<TrialAdmin | null>(null);

  const colunas: Column<TrialAdmin>[] = [
    {
      key: "empresa",
      header: "Empresa",
      cell: (t) => (
        <div>
          <Link href={`/empresas/${t.empresaGuid}`}>{nome(t)}</Link>
          <div>
            <Mono>{formatCnpj(t.cnpj)}</Mono>
          </div>
        </div>
      ),
    },
    { key: "inicio", header: "Início", cell: (t) => formatDate(t.dataInicio) },
    { key: "fim", header: "Fim do trial", cell: (t) => formatDate(t.dataFimTrial) },
    {
      key: "dias",
      header: "Restam",
      cell: (t) => {
        const c = classificarTrial(t);
        return <StatusBadge label={c.rotulo} tone={c.tom} />;
      },
    },
    {
      key: "responsavel",
      header: "Responsável",
      cell: (t) => (
        <div>
          <div>{t.administradorNome}</div>
          <Mutado>{t.administradorEmail}</Mutado>
          <div>
            <Mutado>{formatPhone(t.administradorCelular)}</Mutado>
          </div>
        </div>
      ),
    },
    {
      key: "uso",
      header: "Uso (30 dias)",
      align: "right",
      cell: (t) => (
        <div>
          <Mono>{t.entradasUltimos30Dias}</Mono>
          {semUsoRecente(t) ? <StatusBadge label="Sem uso recente" tone="aviso" /> : null}
        </div>
      ),
    },
    {
      key: "ultima",
      header: "Última entrada",
      cell: (t) => (t.ultimaEntrada ? formatDateTime(t.ultimaEntrada) : <Mutado>Sem uso</Mutado>),
    },
    {
      key: "acoes",
      header: "Ações",
      cell: (t) => (
        <span>
          <CopiarBotao texto={t.administradorEmail} rotulo="Copiar e-mail" descricao={`e-mail de ${t.administradorNome}`} />
          <CopiarBotao texto={t.administradorCelular} rotulo="Copiar celular" descricao={`celular de ${t.administradorNome}`} />
          <Button variant="ghost" onClick={() => setEstendendo(t)} aria-label={`Estender trial de ${nome(t)}`}>
            Estender trial
          </Button>
        </span>
      ),
    },
  ];

  return (
    <>
      <DataTable
        caption="Trials"
        columns={colunas}
        rows={ordenarPorFim(trials)}
        getRowKey={(t) => t.empresaGuid}
        loading={loading}
        empty={<EmptyState title="Nenhum trial neste filtro" description="Tente outro período ou veja todos." />}
      />
      <EstenderTrialDialog
        open={estendendo !== null}
        empresaGuid={estendendo?.empresaGuid ?? ""}
        nomeEmpresa={estendendo ? nome(estendendo) : ""}
        dataFimTrial={estendendo?.dataFimTrial ?? null}
        onClose={() => setEstendendo(null)}
      />
    </>
  );
}
