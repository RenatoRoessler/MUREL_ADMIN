"use client";

import Link from "next/link";
import { useState } from "react";
import styled from "styled-components";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useProspect } from "@/hooks/admin/useDados";
import { formatCnpj } from "@/lib/format/cnpj";
import { formatDate } from "@/lib/format/date";
import { formatPhone } from "@/lib/format/phone";
import { statusProspectInfo } from "@/lib/format/status";
import { FormProspect } from "./FormProspect";
import { InteracaoForm } from "./InteracaoForm";
import { LinhaDoTempo } from "./LinhaDoTempo";
import { MudarEtapaDialog } from "./MudarEtapaDialog";

const Voltar = styled(Link)`
  display: inline-block;
  margin-bottom: ${({ theme }) => theme.space[3]}px;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const Topo = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]}px;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

const Dados = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
  margin: 0 0 ${({ theme }) => theme.space[5]}px;

  dt {
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.colors.nevoa};
  }

  dd {
    margin: 2px 0 0;
    overflow-wrap: anywhere;
  }
`;

const Subtitulo = styled.h2`
  margin: 0 0 ${({ theme }) => theme.space[3]}px;
  font-size: 1.0625rem;
`;

const vazio = <Mutado>—</Mutado>;

export function FichaProspect({ prospectId }: { prospectId: number }) {
  const consulta = useProspect(prospectId);
  const [editando, setEditando] = useState(false);
  const [mudando, setMudando] = useState(false);

  if (consulta.isPending) return <Skeleton height="12rem" />;

  if (consulta.isError) {
    if (consulta.error.kind === "not_found") {
      return (
        <EmptyState
          title="Prospect não encontrado"
          action={<Link href="/prospeccao">Voltar para prospecção</Link>}
        />
      );
    }
    return <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />;
  }

  const p = consulta.data;
  const etapa = statusProspectInfo(p.status);

  return (
    <>
      <Voltar href="/prospeccao">← Prospecção</Voltar>
      <PageHeader title={p.nome} />
      <Topo>
        <StatusBadge label={etapa.label} tone={etapa.tone} />
        <Button variant="secondary" onClick={() => setMudando(true)}>
          Mudar etapa
        </Button>
        <Button variant="secondary" onClick={() => setEditando(true)}>
          Editar dados
        </Button>
        {p.empresaGuid ? (
          <Link href={`/empresas/${p.empresaGuid}`}>Empresa cliente: {p.empresaRazaoSocial ?? "ver ficha"}</Link>
        ) : null}
      </Topo>

      <Dados>
        <div>
          <dt>CNPJ</dt>
          <dd>{p.cnpj ? <Mono>{formatCnpj(p.cnpj)}</Mono> : vazio}</dd>
        </div>
        <div>
          <dt>Contato</dt>
          <dd>{p.contatoNome || vazio}</dd>
        </div>
        <div>
          <dt>E-mail</dt>
          <dd>{p.email || vazio}</dd>
        </div>
        <div>
          <dt>Telefone</dt>
          <dd>{p.telefone ? formatPhone(p.telefone) : vazio}</dd>
        </div>
        <div>
          <dt>Cidade/UF</dt>
          <dd>{[p.cidade, p.uf].filter(Boolean).join("/") || vazio}</dd>
        </div>
        <div>
          <dt>Cadastrado por</dt>
          <dd>
            {p.adminNome} em {formatDate(p.dataCriacao)}
          </dd>
        </div>
        <div>
          <dt>Observação</dt>
          <dd>{p.observacao || vazio}</dd>
        </div>
      </Dados>

      <Subtitulo>Interações</Subtitulo>
      <InteracaoForm prospectId={p.prospectId} />
      <LinhaDoTempo interacoes={p.interacoes ?? []} />

      <FormProspect open={editando} prospect={p} onClose={() => setEditando(false)} />
      <MudarEtapaDialog prospect={mudando ? p : null} onClose={() => setMudando(false)} />
    </>
  );
}
