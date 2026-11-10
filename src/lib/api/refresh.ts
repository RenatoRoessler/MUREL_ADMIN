import axios from "axios";
import { clearTokens, getRefreshToken, saveTokens } from "@/lib/auth";
import type { AdminLoginResponse } from "@/types/admin";
import { baseURL } from "./baseUrl";
import { env } from "./env";

// Cliente sem interceptors: o refresh não pode disparar a si mesmo nem anexar o access token vencido.
const refreshClient = axios.create({ baseURL, timeout: env.TIMEOUT_MS, headers: { Accept: "application/json" } });

let emAndamento: Promise<string | null> | null = null;

// Renova a sessão. Chamadas simultâneas compartilham a mesma requisição (single-flight), porque o refresh
// token pode ser de uso único e uma segunda renovação invalidaria a primeira.
// Devolve o novo access token, ou null se não foi possível renovar.
export function refreshSession(): Promise<string | null> {
  if (emAndamento) return emAndamento;

  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.resolve(null);

  emAndamento = refreshClient
    .post<AdminLoginResponse>("/admin/autenticacao/refresh", { refreshToken })
    .then(({ data }) => {
      if (!data.accessToken) return null;
      saveTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        refreshExpiresAt: data.refreshExpiresAt,
      });
      return data.accessToken;
    })
    .catch(() => null)
    .finally(() => {
      emAndamento = null;
    });

  return emAndamento;
}

// Sessão perdida de vez: limpa tudo e volta ao login guardando a página de origem. A navegação é completa
// (não pelo router) de propósito: zera o estado em memória, como o cache do React Query.
export function encerrarSessaoExpirada(): void {
  clearTokens();
  if (typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (pathname.startsWith("/login") || pathname.startsWith("/primeiro-acesso")) return;
  window.location.replace(`/login?next=${encodeURIComponent(pathname + search)}`);
}
