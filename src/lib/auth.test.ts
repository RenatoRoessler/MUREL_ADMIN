import { afterEach, describe, expect, it } from "vitest";
import {
  clearStep,
  clearTokens,
  getRefreshToken,
  getStep,
  getToken,
  hasSession,
  saveStep,
  saveTokens,
} from "./auth";

afterEach(() => {
  clearTokens();
  sessionStorage.clear();
});

describe("tokens de sessão", () => {
  it("guarda e lê access e refresh", () => {
    saveTokens({ accessToken: "acc", refreshToken: "ref", refreshExpiresAt: new Date(Date.now() + 3600_000).toISOString() });
    expect(getToken()).toBe("acc");
    expect(getRefreshToken()).toBe("ref");
    expect(hasSession()).toBe(true);
  });

  it("sem refresh novo mantém o anterior", () => {
    saveTokens({ accessToken: "a1", refreshToken: "r1" });
    saveTokens({ accessToken: "a2" });
    expect(getToken()).toBe("a2");
    expect(getRefreshToken()).toBe("r1");
  });

  it("refresh já vencido não deixa cookie vivo", () => {
    saveTokens({ accessToken: "acc", refreshToken: "ref", refreshExpiresAt: new Date(Date.now() - 1000).toISOString() });
    expect(getToken()).toBeNull();
    expect(hasSession()).toBe(false);
  });

  it("clearTokens limpa access, refresh e a etapa", () => {
    saveTokens({ accessToken: "acc", refreshToken: "ref" });
    saveStep({ token: "step", kind: "2fa" });
    clearTokens();
    expect(getToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
    expect(getStep()).toBeNull();
    expect(hasSession()).toBe(false);
  });
});

describe("etapa do login", () => {
  it("guarda token e tipo em sessionStorage, não em cookie", () => {
    saveStep({ token: "abc", kind: "setup" });
    expect(getStep()).toEqual({ token: "abc", kind: "setup", expiresAt: null });
    expect(document.cookie).not.toContain("abc");
  });

  it("etapa vencida é tratada como inexistente", () => {
    saveStep({ token: "abc", kind: "2fa", expiresAt: new Date(Date.now() - 1000).toISOString() });
    expect(getStep()).toBeNull();
    saveStep({ token: "abc", kind: "2fa", expiresAt: new Date(Date.now() + 60_000).toISOString() });
    expect(getStep()?.token).toBe("abc");
  });

  it("clearStep apaga", () => {
    saveStep({ token: "abc", kind: "2fa" });
    clearStep();
    expect(getStep()).toBeNull();
  });

  it("ignora conteúdo corrompido ou de tipo inválido", () => {
    sessionStorage.setItem("murel_admin_step", "{não é json");
    expect(getStep()).toBeNull();
    sessionStorage.setItem("murel_admin_step", JSON.stringify({ token: "x", kind: "outro" }));
    expect(getStep()).toBeNull();
  });
});
