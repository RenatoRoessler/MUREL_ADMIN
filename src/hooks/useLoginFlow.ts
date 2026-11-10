"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ApiError } from "@/lib/api/errors";
import { clearStep, getStep, saveStep, saveTokens, type StepKind } from "@/lib/auth";
import { safeNext } from "@/lib/safeNext";
import { adminAutenticacao } from "@/services/admin";
import { useEspera } from "./useEspera";
import type { AdminLoginResponse, Configurar2faResponse } from "@/types/admin";

// A API não informa quanto esperar no 429; meio minuto desencoraja o martelar sem prender o usuário.
const ESPERA_LIMITE_S = 30;

function comNext(caminho: string, next: string | null): string {
  return next ? `${caminho}?next=${encodeURIComponent(next)}` : caminho;
}

// Orquestra o login em etapas: senha → (configurar 2FA | código 2FA) → painel.
// As etapas são rotas diferentes; o que liga uma à outra é o token da etapa em sessionStorage.
export function useLoginFlow(next: string | null) {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string>();
  const espera = useEspera();

  const destino = safeNext(next);

  const etapaExpirou = useCallback(() => {
    clearStep();
    const query = new URLSearchParams({ aviso: "etapa-expirada" });
    if (next) query.set("next", next);
    router.replace(`/login?${query.toString()}`);
  }, [next, router]);

  const concluir = useCallback(
    (resposta: AdminLoginResponse) => {
      if (!resposta.accessToken) throw new ApiError("unauthorized", resposta.message);
      saveTokens({
        accessToken: resposta.accessToken,
        refreshToken: resposta.refreshToken,
        refreshExpiresAt: resposta.refreshExpiresAt,
      });
      clearStep();
      router.replace(destino);
    },
    [destino, router],
  );

  const executar = useCallback(
    // Devolve true quando a ação terminou sem erro (a tela decide o que limpar).
    async (acao: () => Promise<void>, etapaEsperada?: StepKind): Promise<boolean> => {
      setErro(undefined);
      if (etapaEsperada && getStep()?.kind !== etapaEsperada) {
        etapaExpirou();
        return false;
      }
      setCarregando(true);
      try {
        await acao();
        return true;
      } catch (error) {
        if (error instanceof ApiError && error.kind === "rate_limited") {
          espera.iniciar(ESPERA_LIMITE_S);
          setErro(error.message);
        } else if (etapaEsperada && getStep() === null) {
          // 401 com a etapa vencida: não é "código errado", é hora de recomeçar.
          etapaExpirou();
        } else {
          setErro(error instanceof ApiError ? error.message : "Ocorreu um erro inesperado.");
        }
        return false;
      } finally {
        setCarregando(false);
      }
    },
    [espera, etapaExpirou],
  );

  const entrar = useCallback(
    (email: string, senha: string) =>
      executar(async () => {
        const resposta = await adminAutenticacao.login({ email, senha });
        if (resposta.accessToken) return concluir(resposta);

        const kind: StepKind | null = resposta.requiresTwoFactorSetup ? "setup" : resposta.requiresTwoFactor ? "2fa" : null;
        if (!kind || !resposta.stepToken) throw new ApiError("unauthorized", resposta.message);

        saveStep({ token: resposta.stepToken, kind, expiresAt: resposta.expiresAt });
        router.push(comNext(kind === "setup" ? "/login/2fa/configurar" : "/login/2fa", next));
      }),
    [concluir, executar, next, router],
  );

  const verificarCodigo = useCallback(
    (codigo: string) =>
      executar(async () => {
        const step = getStep();
        if (!step) return etapaExpirou();
        concluir(await adminAutenticacao.verificar2fa({ codigo }, step.token));
      }, "2fa"),
    [concluir, etapaExpirou, executar],
  );

  const confirmarConfiguracao = useCallback(
    (codigo: string) =>
      executar(async () => {
        const step = getStep();
        if (!step) return etapaExpirou();
        concluir(await adminAutenticacao.confirmar2fa({ codigo }, step.token));
      }, "setup"),
    [concluir, etapaExpirou, executar],
  );

  // Gera o segredo do app autenticador. Cada chamada cria um segredo novo: quem usa deve chamar uma só vez
  // (a tela guarda o resultado em cache), senão o QR mostrado deixa de valer.
  const carregarConfiguracao = useCallback(async (): Promise<Configurar2faResponse> => {
    const step = getStep();
    if (!step || step.kind !== "setup") {
      etapaExpirou();
      throw new ApiError("unauthorized");
    }
    try {
      return await adminAutenticacao.configurar2fa(step.token);
    } catch (error) {
      if (getStep() === null) etapaExpirou();
      throw error;
    }
  }, [etapaExpirou]);

  return {
    entrar,
    verificarCodigo,
    confirmarConfiguracao,
    carregarConfiguracao,
    carregando,
    erro,
    esperaRestante: espera.restante,
  };
}
