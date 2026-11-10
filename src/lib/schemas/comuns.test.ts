import { describe, expect, it } from "vitest";
import { z } from "zod";
import { numeroDe, paginacaoShape } from "./comuns";

describe("numeroDe", () => {
  const schema = z.object({ status: numeroDe([1, 2, 999] as const).optional() });

  it("aceita valores do conjunto vindos como texto", () => {
    expect(schema.parse({ status: "999" })).toEqual({ status: 999 });
  });

  it("rejeita valor fora do conjunto", () => {
    expect(schema.safeParse({ status: "7" }).success).toBe(false);
  });

  it("ausente é permitido", () => {
    expect(schema.parse({})).toEqual({});
  });
});

describe("paginacaoShape", () => {
  const schema = z.object(paginacaoShape);

  it("tem padrões", () => {
    expect(schema.parse({})).toEqual({ pagina: 1, tamanhoPagina: 20 });
  });

  it("rejeita página menor que 1 e tamanho acima de 100", () => {
    expect(schema.safeParse({ pagina: "0" }).success).toBe(false);
    expect(schema.safeParse({ tamanhoPagina: "101" }).success).toBe(false);
  });
});
