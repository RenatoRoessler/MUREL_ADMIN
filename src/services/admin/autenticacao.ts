import { api } from "@/lib/api";
import type {
  AdminCodigoRequest,
  AdminDefinirSenhaRequest,
  AdminLoginRequest,
  AdminLoginResponse,
  AdminPrimeiroAcessoRequest,
  AdminRefreshRequest,
  AdminSessao,
  Configurar2faResponse,
} from "@/types/admin";

const BASE = "/admin/autenticacao";

// As chamadas de 2FA usam o token da etapa (login em andamento), não o da sessão.
const comEtapa = (stepToken: string) => ({ headers: { Authorization: `Bearer ${stepToken}` } });

export const adminAutenticacao = {
  primeiroAcesso: (body: AdminPrimeiroAcessoRequest) => api.post(`${BASE}/primeiro-acesso`, body).then((r) => r.data),
  definirSenha: (body: AdminDefinirSenhaRequest) => api.post(`${BASE}/definir-senha`, body).then((r) => r.data),
  login: (body: AdminLoginRequest) => api.post<AdminLoginResponse>(`${BASE}/login`, body).then((r) => r.data),
  verificar2fa: (body: AdminCodigoRequest, stepToken: string) =>
    api.post<AdminLoginResponse>(`${BASE}/2fa`, body, comEtapa(stepToken)).then((r) => r.data),
  configurar2fa: (stepToken: string) =>
    api.post<Configurar2faResponse>(`${BASE}/2fa/configurar`, undefined, comEtapa(stepToken)).then((r) => r.data),
  confirmar2fa: (body: AdminCodigoRequest, stepToken: string) =>
    api.post<AdminLoginResponse>(`${BASE}/2fa/confirmar`, body, comEtapa(stepToken)).then((r) => r.data),
  refresh: (body: AdminRefreshRequest) => api.post<AdminLoginResponse>(`${BASE}/refresh`, body).then((r) => r.data),
  logout: () => api.post(`${BASE}/logout`).then((r) => r.data),
  eu: () => api.get<AdminSessao>(`${BASE}/eu`).then((r) => r.data),
};
