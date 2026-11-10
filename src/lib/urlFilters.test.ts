import { describe, expect, it } from "vitest";
import { z } from "zod";
import { buildQuery, parseFilters } from "./urlFilters";

const schema = z.object({
  busca: z.string().optional(),
  pagina: z.coerce.number().int().min(1).default(1),
  inadimplente: z.stringbool().optional(),
});

describe("parseFilters", () => {
  it("converte os parâmetros pelo schema", () => {
    const filtros = parseFilters(schema, new URLSearchParams("busca=acme&pagina=3&inadimplente=true"));
    expect(filtros).toEqual({ busca: "acme", pagina: 3, inadimplente: true });
  });

  it("aplica os padrões quando não há parâmetros", () => {
    expect(parseFilters(schema, new URLSearchParams())).toEqual({ pagina: 1 });
  });

  it("valor inválido cai nos padrões em vez de quebrar a tela", () => {
    expect(parseFilters(schema, new URLSearchParams("pagina=abc"))).toEqual({ pagina: 1 });
  });
});

describe("buildQuery", () => {
  it("grava o filtro e zera a página", () => {
    const query = buildQuery(new URLSearchParams("pagina=4&busca=a"), { busca: "acme" });
    expect(new URLSearchParams(query).get("busca")).toBe("acme");
    expect(new URLSearchParams(query).has("pagina")).toBe(false);
  });

  it("mudar só a página preserva os filtros", () => {
    const query = buildQuery(new URLSearchParams("busca=acme"), { pagina: 2 });
    expect(new URLSearchParams(query).get("busca")).toBe("acme");
    expect(new URLSearchParams(query).get("pagina")).toBe("2");
  });

  it("remove da URL vazio, nulo, indefinido e false", () => {
    const query = buildQuery(new URLSearchParams("busca=a&inadimplente=true&x=1&y=2"), {
      busca: "",
      inadimplente: false,
      x: null,
      y: undefined,
    });
    expect(query).toBe("");
  });

  it("não altera a query original", () => {
    const original = new URLSearchParams("busca=a");
    buildQuery(original, { busca: "b" });
    expect(original.get("busca")).toBe("a");
  });
});
