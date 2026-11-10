"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import styled from "styled-components";
import { MenuAcoesAssinatura } from "@/components/assinaturas/MenuAcoesAssinatura";
import { CobrancasLista } from "@/components/cobrancas/CobrancasLista";
import { PageHeader } from "@/components/layout/PageHeader";
import { AbasNav } from "@/components/ui/AbasNav";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Mono } from "@/components/ui/FiltrosBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TabelaRegistros } from "@/components/ui/TabelaRegistros";
import { useEmpresa } from "@/hooks/admin/useDados";
import { useFiltrosLocais } from "@/hooks/useFiltrosLocais";
import { formatCnpj } from "@/lib/format/cnpj";
import { statusAssinaturaInfo } from "@/lib/format/status";
import { cobrancasFiltrosSchema, empresaAbaSchema } from "@/lib/schemas/filtros";
import { ResumoEmpresa } from "./ResumoEmpresa";

const Topo = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]}px;
  margin-bottom: ${({ theme }) => theme.space[3]}px;
`;

const Voltar = styled(Link)`
  display: inline-block;
  margin-bottom: ${({ theme }) => theme.space[3]}px;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const ABAS = [
  { aba: "resumo", label: "Resumo" },
  { aba: "cobrancas", label: "Cobranças" },
  { aba: "historico", label: "Histórico" },
  { aba: "administradores", label: "Administradores" },
] as const;

export function FichaEmpresa({ empresaGuid }: { empresaGuid: string }) {
  const params = useSearchParams();
  const consulta = useEmpresa(empresaGuid);
  const { aba } = empresaAbaSchema.catch({ aba: "resumo" }).parse({ aba: params.get("aba") ?? undefined });
  // A aba Cobranças filtra em memória: a URL já carrega `?aba=` e a empresa é fixa.
  const cobrancas = useFiltrosLocais(cobrancasFiltrosSchema);

  if (consulta.isPending) return <Skeleton height="12rem" />;

  if (consulta.isError) {
    if (consulta.error.kind === "not_found") {
      return (
        <EmptyState
          title="Empresa não encontrada"
          description="O endereço não corresponde a nenhuma empresa."
          action={<Link href="/empresas">Voltar para empresas</Link>}
        />
      );
    }
    return <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />;
  }

  const empresa = consulta.data;
  const situacao = statusAssinaturaInfo(empresa.statusAssinatura);

  return (
    <>
      <Voltar href="/empresas">← Empresas</Voltar>
      <PageHeader title={empresa.nomeFantasia || empresa.razaoSocial} />
      <Topo>
        <Mono>{formatCnpj(empresa.cnpj)}</Mono>
        <StatusBadge label={situacao.label} tone={situacao.tone} />
        {empresa.quantidadeEmAtraso > 0 ? <StatusBadge label="Inadimplente" tone="alerta" /> : null}
        <Link href={`/auditoria?empresaGuid=${empresa.empresaGuid}`}>Ver auditoria</Link>
      </Topo>
      <MenuAcoesAssinatura empresa={empresa} />

      <AbasNav
        label="Seções da empresa"
        itens={ABAS.map((item) => ({
          href: `/empresas/${empresaGuid}?aba=${item.aba}`,
          label: item.label,
          ativa: aba === item.aba,
        }))}
      />

      {aba === "resumo" ? <ResumoEmpresa empresa={empresa} /> : null}
      {aba === "cobrancas" ? (
        <CobrancasLista
          empresaFixa={empresaGuid}
          filtros={cobrancas.filtros}
          onChange={cobrancas.atualizar}
          onLimpar={cobrancas.limpar}
        />
      ) : null}
      {aba === "historico" ? (
        <TabelaRegistros caption="Histórico da assinatura" registros={empresa.historico} vazio="Sem histórico de assinatura" />
      ) : null}
      {aba === "administradores" ? (
        <TabelaRegistros caption="Administradores da empresa" registros={empresa.administradores} vazio="Nenhum administrador cadastrado" />
      ) : null}
    </>
  );
}
