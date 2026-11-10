import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { login, verificar2fa, confirmar2fa, configurar2fa, push, replace } = vi.hoisted(() => ({
  login: vi.fn(),
  verificar2fa: vi.fn(),
  confirmar2fa: vi.fn(),
  configurar2fa: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("@/services/admin", () => ({
  adminAutenticacao: { login, verificar2fa, confirmar2fa, configurar2fa },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace }) }));

import { ApiError } from "@/lib/api/errors";
import { clearTokens, getStep, getToken, saveStep } from "@/lib/auth";
import { useLoginFlow } from "./useLoginFlow";

const baseLogin = {
  authenticated: true,
  message: "",
  requiresTwoFactor: false,
  requiresTwoFactorSetup: false,
  stepToken: null,
  accessToken: null,
  refreshToken: null,
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  refreshExpiresAt: null,
  admin: null,
};

beforeEach(() => {
  for (const fn of [login, verificar2fa, confirmar2fa, configurar2fa, push, replace]) fn.mockReset();
});
afterEach(() => clearTokens());

describe("useLoginFlow — entrar", () => {
  it("conta sem 2FA: guarda a etapa 'setup' e vai à configuração preservando o destino", async () => {
    login.mockResolvedValue({ ...baseLogin, requiresTwoFactorSetup: true, stepToken: "step-setup" });
    const { result } = renderHook(() => useLoginFlow("/empresas"));

    await act(() => result.current.entrar("a@b.com", "senha"));
    expect(getStep()).toMatchObject({ token: "step-setup", kind: "setup" });
    expect(push).toHaveBeenCalledWith("/login/2fa/configurar?next=%2Fempresas");
  });

  it("conta com 2FA: guarda a etapa '2fa' e vai ao código", async () => {
    login.mockResolvedValue({ ...baseLogin, requiresTwoFactor: true, stepToken: "step-2fa" });
    const { result } = renderHook(() => useLoginFlow(null));

    await act(() => result.current.entrar("a@b.com", "senha"));
    expect(getStep()).toMatchObject({ token: "step-2fa", kind: "2fa" });
    expect(push).toHaveBeenCalledWith("/login/2fa");
  });

  it("sessão pronta: grava tokens e vai ao destino seguro", async () => {
    login.mockResolvedValue({ ...baseLogin, accessToken: "acc", refreshToken: "ref" });
    const { result } = renderHook(() => useLoginFlow("/trials"));

    await act(() => result.current.entrar("a@b.com", "senha"));
    expect(getToken()).toBe("acc");
    expect(replace).toHaveBeenCalledWith("/trials");
  });

  it("destino externo é ignorado", async () => {
    login.mockResolvedValue({ ...baseLogin, accessToken: "acc", refreshToken: "ref" });
    const { result } = renderHook(() => useLoginFlow("https://evil.com"));

    await act(() => result.current.entrar("a@b.com", "senha"));
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("credencial recusada mostra o erro e não navega", async () => {
    login.mockRejectedValue(new ApiError("unauthorized", "E-mail ou senha inválidos."));
    const { result } = renderHook(() => useLoginFlow(null));

    await act(() => result.current.entrar("a@b.com", "errada"));
    expect(result.current.erro).toBe("E-mail ou senha inválidos.");
    expect(push).not.toHaveBeenCalled();
    expect(result.current.carregando).toBe(false);
  });

  it("limite de tentativas (429) abre a espera", async () => {
    vi.useFakeTimers();
    login.mockRejectedValue(new ApiError("rate_limited"));
    const { result } = renderHook(() => useLoginFlow(null));

    await act(() => result.current.entrar("a@b.com", "x"));
    expect(result.current.esperaRestante).toBe(30);
    act(() => vi.advanceTimersByTime(31_000));
    expect(result.current.esperaRestante).toBe(0);
    vi.useRealTimers();
  });
});

describe("useLoginFlow — código", () => {
  it("verifica o código com o token da etapa e conclui", async () => {
    saveStep({ token: "step-2fa", kind: "2fa" });
    verificar2fa.mockResolvedValue({ ...baseLogin, accessToken: "acc", refreshToken: "ref" });
    const { result } = renderHook(() => useLoginFlow("/"));

    await act(() => result.current.verificarCodigo("123456"));
    expect(verificar2fa).toHaveBeenCalledWith({ codigo: "123456" }, "step-2fa");
    expect(getToken()).toBe("acc");
    expect(getStep()).toBeNull();
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("código errado com a etapa ainda válida mostra o erro e deixa tentar de novo", async () => {
    saveStep({ token: "step-2fa", kind: "2fa", expiresAt: new Date(Date.now() + 60_000).toISOString() });
    verificar2fa.mockRejectedValue(new ApiError("unauthorized", "Código inválido."));
    const { result } = renderHook(() => useLoginFlow(null));

    await act(() => result.current.verificarCodigo("000000"));
    expect(result.current.erro).toBe("Código inválido.");
    expect(replace).not.toHaveBeenCalled();
    expect(getStep()).not.toBeNull();
  });

  it("sem etapa (ou etapa de outro tipo) volta ao login avisando que expirou", async () => {
    const { result } = renderHook(() => useLoginFlow("/empresas"));
    await act(() => result.current.verificarCodigo("123456"));
    expect(verificar2fa).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith("/login?aviso=etapa-expirada&next=%2Fempresas");

    saveStep({ token: "s", kind: "setup" });
    replace.mockReset();
    await act(() => result.current.verificarCodigo("123456"));
    expect(verificar2fa).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalled();
  });

  it("401 depois de a etapa vencer volta ao login em vez de mostrar 'código inválido'", async () => {
    saveStep({ token: "s", kind: "2fa", expiresAt: new Date(Date.now() + 5).toISOString() });
    verificar2fa.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      throw new ApiError("unauthorized", "Código inválido.");
    });
    const { result } = renderHook(() => useLoginFlow(null));

    await act(() => result.current.verificarCodigo("123456"));
    expect(replace).toHaveBeenCalledWith("/login?aviso=etapa-expirada");
    expect(result.current.erro).toBeUndefined();
  });
});

describe("useLoginFlow — configuração do 2FA", () => {
  it("carrega o segredo com o token da etapa 'setup'", async () => {
    saveStep({ token: "step-setup", kind: "setup" });
    configurar2fa.mockResolvedValue({ segredo: "ABC", otpAuthUri: "otpauth://x" });
    const { result } = renderHook(() => useLoginFlow(null));

    await expect(result.current.carregarConfiguracao()).resolves.toEqual({ segredo: "ABC", otpAuthUri: "otpauth://x" });
    expect(configurar2fa).toHaveBeenCalledWith("step-setup");
  });

  it("sem etapa 'setup' recusa e volta ao login", async () => {
    const { result } = renderHook(() => useLoginFlow(null));
    await expect(result.current.carregarConfiguracao()).rejects.toBeInstanceOf(ApiError);
    expect(configurar2fa).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalled();
  });

  it("confirma o código e conclui o login", async () => {
    saveStep({ token: "step-setup", kind: "setup" });
    confirmar2fa.mockResolvedValue({ ...baseLogin, accessToken: "acc", refreshToken: "ref" });
    const { result } = renderHook(() => useLoginFlow("/"));

    await act(() => result.current.confirmarConfiguracao("123456"));
    expect(confirmar2fa).toHaveBeenCalledWith({ codigo: "123456" }, "step-setup");
    expect(getToken()).toBe("acc");
    expect(replace).toHaveBeenCalledWith("/");
  });
});
