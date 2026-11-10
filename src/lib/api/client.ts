import axios, { isAxiosError, type InternalAxiosRequestConfig } from "axios";
import { getToken } from "@/lib/auth";
import { baseURL } from "./baseUrl";
import { env } from "./env";
import { normalizeError } from "./errors";
import { encerrarSessaoExpirada, refreshSession } from "./refresh";

export const api = axios.create({
  baseURL,
  timeout: env.TIMEOUT_MS,
  headers: { Accept: "application/json" },
});

// Rotas em que 401 significa "credencial ou código errado", não "sessão vencida": não há o que renovar.
const SEM_REFRESH = [
  "/admin/autenticacao/login",
  "/admin/autenticacao/2fa",
  "/admin/autenticacao/2fa/configurar",
  "/admin/autenticacao/2fa/confirmar",
  "/admin/autenticacao/refresh",
  "/admin/autenticacao/logout",
  "/admin/autenticacao/primeiro-acesso",
  "/admin/autenticacao/definir-senha",
];

type ConfigComRetry = InternalAxiosRequestConfig & { _jaRenovada?: boolean };

api.interceptors.request.use((config) => {
  const token = getToken();
  // Um Authorization já definido na chamada (ex.: o token da etapa do 2FA) vale mais que o da sessão.
  if (token && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401 && error.config) {
      const config: ConfigComRetry = error.config;
      const renovavel = !config._jaRenovada && !SEM_REFRESH.includes(config.url ?? "");

      if (renovavel) {
        const novoToken = await refreshSession();
        if (novoToken) {
          config._jaRenovada = true;
          config.headers.set("Authorization", `Bearer ${novoToken}`);
          return api(config);
        }
        encerrarSessaoExpirada();
      }
    }
    return Promise.reject(normalizeError(error));
  },
);
