import { describe, expect, it } from "vitest";
import { paraPontos, somaIgualAoTotal, somar, ticketMedio } from "./series";

describe("paraPontos", () => {
  it("lê rótulo, valor e quantidade pelos nomes prováveis", () => {
    expect(paraPontos([{ periodo: "2026-10", total: 100.5, quantidade: 2 }])).toEqual([
      { rotulo: "2026-10", valor: 100.5, quantidade: 2 },
    ]);
    expect(paraPontos([{ mes: "nov/26", valorPrevisto: "300" }])).toEqual([
      { rotulo: "nov/26", valor: 300, quantidade: null },
    ]);
  });

  it("campo ausente ou inválido vira traço/zero, sem quebrar", () => {
    expect(paraPontos([{}])).toEqual([{ rotulo: "—", valor: 0, quantidade: null }]);
    expect(paraPontos([{ periodo: "x", total: "abc" }])[0].valor).toBe(0);
  });

  it("lista vazia dá lista vazia", () => {
    expect(paraPontos([])).toEqual([]);
  });
});

describe("somas", () => {
  const pontos = [
    { rotulo: "a", valor: 0.1, quantidade: 1 },
    { rotulo: "b", valor: 0.2, quantidade: 1 },
  ];

  it("soma e compara em centavos (0,1 + 0,2 = 0,3)", () => {
    expect(somar(pontos)).toBeCloseTo(0.3);
    expect(somaIgualAoTotal(pontos, 0.3)).toBe(true);
    expect(somaIgualAoTotal(pontos, 0.31)).toBe(false);
  });

  it("ticket médio trata quantidade zero", () => {
    expect(ticketMedio(300, 3)).toBe(100);
    expect(ticketMedio(100, 3)).toBe(33.33);
    expect(ticketMedio(0, 0)).toBeNull();
  });
});
