import type { AxiosAdapter, InternalAxiosRequestConfig } from "axios";
import { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { refreshSession, encerrarSessaoExpirada } = vi.hoisted(() => ({
  refreshSession: vi.fn(),
  encerrarSessaoExpirada: vi.fn(),
}));

vi.mock("./refresh", () => ({ refreshSession, encerrarSessaoExpirada }));

import { saveTokens, clearTokens } from "@/lib/auth";
import { api } from "./client";

function resposta(config: InternalAxiosRequestConfig, status: number, data: unknown = {}) {
  const res = { data, status, statusText: "", headers: {}, config };
  if (status >= 200 && status < 300) return Promise.resolve(res);
  return Promise.reject(new AxiosError("falhou", String(status), config, null, res));
}

// Adaptador de teste: só aceita o token "novo"; qualquer outro recebe 401.
const adaptador: AxiosAdapter = (config) => {
  const autorizado = config.headers.get("Authorization") === "Bearer novo";
  return resposta(config, autorizado ? 200 : 401, { ok: autorizado });
};

beforeEach(() => {
  clearTokens();
  refreshSession.mockReset();
  encerrarSessaoExpirada.mockReset();
  api.defaults.adapter = adaptador;
});

describe("interceptor de sessão", () => {
  it("anexa o access token da sessão", async () => {
    saveTokens({ accessToken: "novo", refreshToken: "r" });
    const { data } = await api.get("/admin/dashboard");
    expect(data).toEqual({ ok: true });
    expect(refreshSession).not.toHaveBeenCalled();
  });

  it("401 renova a sessão e repete a requisição com o token novo", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r" });
    refreshSession.mockResolvedValue("novo");

    const { data } = await api.get("/admin/dashboard");
    expect(data).toEqual({ ok: true });
    expect(refreshSession).toHaveBeenCalledTimes(1);
    expect(encerrarSessaoExpirada).not.toHaveBeenCalled();
  });

  it("se a renovação falha, encerra a sessão e rejeita como não autorizado", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r" });
    refreshSession.mockResolvedValue(null);

    await expect(api.get("/admin/dashboard")).rejects.toMatchObject({ kind: "unauthorized" });
    expect(encerrarSessaoExpirada).toHaveBeenCalledTimes(1);
  });

  it("tenta renovar só uma vez por requisição (sem laço)", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r" });
    // Renova, mas o servidor continua recusando o token.
    refreshSession.mockResolvedValue("ainda-invalido");

    await expect(api.get("/admin/dashboard")).rejects.toMatchObject({ kind: "unauthorized" });
    expect(refreshSession).toHaveBeenCalledTimes(1);
  });

  it.each([
    "/admin/autenticacao/login",
    "/admin/autenticacao/2fa",
    "/admin/autenticacao/2fa/configurar",
    "/admin/autenticacao/2fa/confirmar",
    "/admin/autenticacao/refresh",
    "/admin/autenticacao/logout",
  ])("401 em %s não dispara renovação", async (url) => {
    saveTokens({ accessToken: "velho", refreshToken: "r" });
    await expect(api.post(url)).rejects.toMatchObject({ kind: "unauthorized" });
    expect(refreshSession).not.toHaveBeenCalled();
    expect(encerrarSessaoExpirada).not.toHaveBeenCalled();
  });

  it("a rota 'eu' pode renovar (não está na lista de exceções)", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r" });
    refreshSession.mockResolvedValue("novo");
    await api.get("/admin/autenticacao/eu");
    expect(refreshSession).toHaveBeenCalledTimes(1);
  });

  it("cada requisição com 401 pede a renovação e todas se recuperam", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r" });
    refreshSession.mockResolvedValue("novo");
    const respostas = await Promise.all([api.get("/a"), api.get("/b"), api.get("/c")]);
    expect(respostas.map((r) => r.data)).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    // O compartilhamento de uma única chamada ao servidor é testado em refresh.test.ts.
    expect(refreshSession).toHaveBeenCalledTimes(3);
  });

  it("respeita um Authorization definido na chamada (token da etapa)", async () => {
    saveTokens({ accessToken: "sessao", refreshToken: "r" });
    const { data } = await api.post("/admin/autenticacao/2fa", {}, { headers: { Authorization: "Bearer novo" } });
    expect(data).toEqual({ ok: true });
  });
});
