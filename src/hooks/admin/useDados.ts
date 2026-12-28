"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { planos } from "@/services/planos";
import { adminFinanceiro, adminPainel, adminProspeccao } from "@/services/admin";
import type {
  ListarAuditoriaParams,
  ListarCobrancasParams,
  ListarEmpresasParams,
  ListarProspectsParams,
  LocalidadesProspeccaoParams,
  ResumoProspeccaoParams,
  ListarTrialsParams,
  PrevisaoParams,
  RecebimentosParams,
} from "@/types/admin";

// Leituras da API admin. Listas paginadas mantêm a página anterior na tela enquanto a próxima carrega.

export const useDashboard = () =>
  useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: adminPainel.dashboard,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

export const usePlanos = () =>
  useQuery({ queryKey: queryKeys.planos, queryFn: planos.listar, staleTime: 5 * 60_000 });

export const useEmpresas = (filtros: ListarEmpresasParams) =>
  useQuery({
    queryKey: queryKeys.empresas.list(filtros),
    queryFn: () => adminPainel.listarEmpresas(filtros),
    placeholderData: keepPreviousData,
  });

export const useEmpresa = (empresaGuid: string) =>
  useQuery({
    queryKey: queryKeys.empresas.detail(empresaGuid),
    queryFn: () => adminPainel.obterEmpresa(empresaGuid),
  });

export const useTrials = (filtros: ListarTrialsParams) =>
  useQuery({ queryKey: queryKeys.trials.list(filtros), queryFn: () => adminPainel.listarTrials(filtros) });

export const useCobrancas = (filtros: ListarCobrancasParams, enabled = true) =>
  useQuery({
    queryKey: queryKeys.cobrancas.list(filtros),
    queryFn: () => adminFinanceiro.listarCobrancas(filtros),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useInadimplentes = () =>
  useQuery({ queryKey: queryKeys.financeiro.inadimplentes, queryFn: adminFinanceiro.inadimplentes });

export const useRecebimentos = (filtros: RecebimentosParams, enabled = true) =>
  useQuery({
    queryKey: queryKeys.financeiro.recebimentos(filtros),
    queryFn: () => adminFinanceiro.recebimentos(filtros),
    enabled,
  });

export const usePrevisao = (filtros: PrevisaoParams) =>
  useQuery({
    queryKey: queryKeys.financeiro.previsao(filtros),
    queryFn: () => adminFinanceiro.previsao(filtros),
  });

export const useProspects = (filtros: ListarProspectsParams) =>
  useQuery({
    queryKey: queryKeys.prospeccao.list(filtros),
    queryFn: () => adminProspeccao.listar(filtros),
    placeholderData: keepPreviousData,
  });

// Regras e listas de apoio mudam raramente: ficam em cache por mais tempo.
const DEZ_MINUTOS = 10 * 60 * 1000;

export const useOpcoesProspeccao = () =>
  useQuery({
    queryKey: queryKeys.prospeccao.opcoes,
    queryFn: () => adminProspeccao.opcoes(),
    staleTime: DEZ_MINUTOS,
  });

export const useResponsaveisProspeccao = () =>
  useQuery({
    queryKey: queryKeys.prospeccao.responsaveis,
    queryFn: () => adminProspeccao.responsaveis(),
    staleTime: DEZ_MINUTOS,
  });

export const useResumoProspeccao = (filtros: ResumoProspeccaoParams, enabled = true) =>
  useQuery({
    queryKey: queryKeys.prospeccao.resumo(filtros),
    queryFn: () => adminProspeccao.resumo(filtros),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useLocalidadesProspeccao = (filtros: LocalidadesProspeccaoParams, enabled = true) =>
  useQuery({
    queryKey: queryKeys.prospeccao.localidades(filtros),
    queryFn: () => adminProspeccao.localidades(filtros),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useProspect = (prospectId: number) =>
  useQuery({
    queryKey: queryKeys.prospeccao.detail(prospectId),
    queryFn: () => adminProspeccao.obter(prospectId),
  });

export const useAuditoria = (filtros: ListarAuditoriaParams) =>
  useQuery({
    queryKey: queryKeys.auditoria.list(filtros),
    queryFn: () => adminPainel.listarAuditoria(filtros),
    placeholderData: keepPreviousData,
  });
