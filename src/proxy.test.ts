// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

function chamar(caminho: string, cookies: Record<string, string> = {}) {
  const request = new NextRequest(`http://localhost:3000${caminho}`, {
    headers: { cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join("; ") },
  });
  return proxy(request);
}

const location = (resposta: Response) => resposta.headers.get("location");

describe("proxy de autenticação", () => {
  it("sem sessão, rota protegida redireciona ao login guardando o destino", () => {
    const resposta = chamar("/empresas?busca=acme");
    expect(resposta.status).toBe(307);
    expect(location(resposta)).toBe("http://localhost:3000/login?next=%2Fempresas%3Fbusca%3Dacme");
  });

  it("sem sessão, a raiz vai ao login sem 'next'", () => {
    expect(location(chamar("/"))).toBe("http://localhost:3000/login");
  });

  it("com access token deixa passar", () => {
    expect(chamar("/empresas", { murel_admin_token: "a" }).headers.get("location")).toBeNull();
  });

  it("só com o refresh token também deixa passar (o access vence antes)", () => {
    expect(chamar("/empresas", { murel_admin_refresh: "r" }).headers.get("location")).toBeNull();
  });

  it("com sessão, o login redireciona para o painel", () => {
    expect(location(chamar("/login", { murel_admin_token: "a" }))).toBe("http://localhost:3000/");
    expect(location(chamar("/login/2fa", { murel_admin_refresh: "r" }))).toBe("http://localhost:3000/");
  });

  it("sem sessão, login e primeiro acesso ficam abertos", () => {
    expect(chamar("/login").headers.get("location")).toBeNull();
    expect(chamar("/login/2fa/configurar").headers.get("location")).toBeNull();
    expect(chamar("/primeiro-acesso/definir-senha").headers.get("location")).toBeNull();
  });

  it("com sessão, o primeiro acesso continua aberto", () => {
    expect(chamar("/primeiro-acesso", { murel_admin_token: "a" }).headers.get("location")).toBeNull();
  });
});
