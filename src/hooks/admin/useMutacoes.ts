"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { adminAssinatura, adminFinanceiro, adminProspeccao } from "@/services/admin";
import type {
  AlterarPlanoRequest,
  AlterarStatusProspectRequest,
  BaixaCobrancaRequest,
  EstenderTrialRequest,
  LancarCobrancaRequest,
  LoteProspeccaoParams,
  MotivoRequest,
  ProspectInteracaoRequest,
  ProspectQualificacaoRequest,
  ProspectRequest,
  RegistrarResultadoProspectRequest,
} from "@/types/admin";

// Toda escrita termina invalidando o que ela pode ter mudado, inclusive a auditoria (cada ação gera um registro).

function useInvalidar() {
  const queryClient = useQueryClient();
  return (...chaves: (readonly unknown[])[]) =>
    Promise.all(chaves.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

type AcaoAssinatura = "cancelar" | "cortesia" | "bloquear" | "reativar";

export function useAcoesAssinatura(empresaGuid: string) {
  const invalidar = useInvalidar();
  const aposSucesso = () =>
    invalidar(
      queryKeys.empresas.all,
      queryKeys.trials.all,
      queryKeys.cobrancas.all,
      queryKeys.dashboard,
      queryKeys.auditoria.all,
    );

  return {
    estenderTrial: useMutation({
      mutationFn: (body: EstenderTrialRequest) => adminAssinatura.estenderTrial(empresaGuid, body),
      onSuccess: aposSucesso,
    }),
    alterarPlano: useMutation({
      mutationFn: (body: AlterarPlanoRequest) => adminAssinatura.alterarPlano(empresaGuid, body),
      onSuccess: aposSucesso,
    }),
    comMotivo: useMutation({
      mutationFn: ({ acao, motivo }: { acao: AcaoAssinatura; motivo?: string }) =>
        adminAssinatura[acao](empresaGuid, { motivo: motivo ?? null }),
      onSuccess: aposSucesso,
    }),
  };
}

export function useAcoesCobranca() {
  const invalidar = useInvalidar();
  const aposSucesso = () =>
    invalidar(
      queryKeys.cobrancas.all,
      queryKeys.empresas.all,
      queryKeys.financeiro.all,
      queryKeys.dashboard,
      queryKeys.auditoria.all,
    );

  return {
    lancar: useMutation({
      mutationFn: (body: LancarCobrancaRequest) => adminFinanceiro.lancarCobranca(body),
      onSuccess: aposSucesso,
    }),
    baixar: useMutation({
      mutationFn: ({ cobrancaId, body }: { cobrancaId: number; body: BaixaCobrancaRequest }) =>
        adminFinanceiro.baixarCobranca(cobrancaId, body),
      onSuccess: aposSucesso,
    }),
    cancelar: useMutation({
      mutationFn: ({ cobrancaId, body }: { cobrancaId: number; body: MotivoRequest }) =>
        adminFinanceiro.cancelarCobranca(cobrancaId, body),
      onSuccess: aposSucesso,
    }),
    estornar: useMutation({
      mutationFn: ({ cobrancaId, body }: { cobrancaId: number; body: MotivoRequest }) =>
        adminFinanceiro.estornarCobranca(cobrancaId, body),
      onSuccess: aposSucesso,
    }),
  };
}

export function useAcoesProspect() {
  const invalidar = useInvalidar();
  const aposSucesso = () => invalidar(queryKeys.prospeccao.all, queryKeys.auditoria.all);

  return {
    criar: useMutation({ mutationFn: (body: ProspectRequest) => adminProspeccao.criar(body), onSuccess: aposSucesso }),
    atualizar: useMutation({
      mutationFn: ({ prospectId, body }: { prospectId: number; body: ProspectRequest }) =>
        adminProspeccao.atualizar(prospectId, body),
      onSuccess: aposSucesso,
    }),
    alterarStatus: useMutation({
      mutationFn: ({ prospectId, body }: { prospectId: number; body: AlterarStatusProspectRequest }) =>
        adminProspeccao.alterarStatus(prospectId, body),
      onSuccess: aposSucesso,
    }),
    registrarInteracao: useMutation({
      mutationFn: ({ prospectId, body }: { prospectId: number; body: ProspectInteracaoRequest }) =>
        adminProspeccao.registrarInteracao(prospectId, body),
      onSuccess: aposSucesso,
    }),
    adicionarNaCarteira: useMutation({
      mutationFn: (prospectId: number) => adminProspeccao.adicionarNaCarteira(prospectId),
      onSuccess: aposSucesso,
    }),
    pegarLote: useMutation({
      mutationFn: (filtros: LoteProspeccaoParams) => adminProspeccao.pegarLote(filtros),
      onSuccess: aposSucesso,
    }),
    registrarResultado: useMutation({
      mutationFn: ({ prospectId, body }: { prospectId: number; body: RegistrarResultadoProspectRequest }) =>
        adminProspeccao.registrarResultado(prospectId, body),
      onSuccess: aposSucesso,
    }),
    salvarQualificacao: useMutation({
      mutationFn: ({ prospectId, body }: { prospectId: number; body: ProspectQualificacaoRequest }) =>
        adminProspeccao.salvarQualificacao(prospectId, body),
      onSuccess: aposSucesso,
    }),
  };
}
