import { describe, expect, it } from "vitest";
import {
  codigoSchema,
  definirSenhaSchema,
  errosPorCampo,
  loginSchema,
  primeiroAcessoSchema,
} from "./autenticacao";

describe("loginSchema", () => {
  it("aceita e-mail e senha", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", senha: "x" }).success).toBe(true);
  });

  it("rejeita e-mail inválido e senha vazia com mensagens em português", () => {
    const resultado = loginSchema.safeParse({ email: "abc", senha: "" });
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(errosPorCampo(resultado.error)).toEqual({
        email: "Informe um e-mail válido.",
        senha: "Informe a senha.",
      });
    }
  });
});

describe("primeiroAcessoSchema", () => {
  it("exige e-mail válido", () => {
    expect(primeiroAcessoSchema.safeParse({ email: "" }).success).toBe(false);
    expect(primeiroAcessoSchema.safeParse({ email: "a@b.com" }).success).toBe(true);
  });
});

describe("codigoSchema", () => {
  it("aceita exatamente 6 dígitos", () => {
    expect(codigoSchema.safeParse({ codigo: "123456" }).success).toBe(true);
    expect(codigoSchema.safeParse({ codigo: "12345" }).success).toBe(false);
    expect(codigoSchema.safeParse({ codigo: "1234567" }).success).toBe(false);
    expect(codigoSchema.safeParse({ codigo: "12345a" }).success).toBe(false);
  });
});

describe("definirSenhaSchema", () => {
  it("aceita senha forte com confirmação igual", () => {
    expect(definirSenhaSchema.safeParse({ novaSenha: "Abcdef1!", confirmacao: "Abcdef1!" }).success).toBe(true);
  });

  it("lista o que falta na senha", () => {
    const resultado = definirSenhaSchema.safeParse({ novaSenha: "abc", confirmacao: "abc" });
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      const mensagem = errosPorCampo(resultado.error).novaSenha;
      expect(mensagem).toContain("8 caracteres");
      expect(mensagem).toContain("uma letra maiúscula");
      expect(mensagem).toContain("um número");
      expect(mensagem).toContain("um símbolo");
      expect(mensagem).not.toContain("minúscula");
    }
  });

  it("rejeita confirmação diferente", () => {
    const resultado = definirSenhaSchema.safeParse({ novaSenha: "Abcdef1!", confirmacao: "Abcdef1?" });
    expect(resultado.success).toBe(false);
    if (!resultado.success) expect(errosPorCampo(resultado.error).confirmacao).toBe("As senhas não conferem.");
  });
});
