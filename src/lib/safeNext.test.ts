import { describe, expect, it } from "vitest";
import { safeNext } from "./safeNext";

describe("safeNext", () => {
  it("aceita caminhos internos, com query", () => {
    expect(safeNext("/empresas?busca=acme")).toBe("/empresas?busca=acme");
  });

  it("recusa endereços externos e esquemas", () => {
    expect(safeNext("https://evil.com")).toBe("/");
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("/\\evil.com")).toBe("/");
    expect(safeNext("javascript:alert(1)")).toBe("/");
  });

  it("recusa vazio e telas de login", () => {
    expect(safeNext(null)).toBe("/");
    expect(safeNext("")).toBe("/");
    expect(safeNext("/login")).toBe("/");
    expect(safeNext("/primeiro-acesso/definir-senha")).toBe("/");
  });

  it("usa o fallback informado", () => {
    expect(safeNext("x", "/trials")).toBe("/trials");
  });
});
