import { describe, expect, it } from "vitest";
import { formatMoney } from "./money";

describe("formatMoney", () => {
  it("formata em reais com separadores brasileiros", () => {
    expect(formatMoney(1234.56)).toBe("R$ 1.234,56");
    expect(formatMoney(0)).toBe("R$ 0,00");
  });

  it("formata valores negativos", () => {
    expect(formatMoney(-10)).toBe("-R$ 10,00");
  });

  it("devolve traço para valor ausente", () => {
    expect(formatMoney(null)).toBe("—");
    expect(formatMoney(undefined)).toBe("—");
    expect(formatMoney(Number.NaN)).toBe("—");
  });
});

import { parseMoney } from "./money";

describe("parseMoney", () => {
  it("entende o formato brasileiro e o simples", () => {
    expect(parseMoney("1.234,56")).toBe(1234.56);
    expect(parseMoney("R$ 10,00")).toBe(10);
    expect(parseMoney("1234,5")).toBe(1234.5);
    expect(parseMoney("10.5")).toBe(10.5);
    expect(parseMoney("100")).toBe(100);
  });

  it("arredonda a 2 casas sem erro de ponto flutuante", () => {
    expect(parseMoney("0,1")).toBe(0.1);
    expect(parseMoney("1,005")).toBe(1.01);
  });

  it("devolve NaN para texto que não é valor", () => {
    expect(parseMoney("")).toBeNaN();
    expect(parseMoney("abc")).toBeNaN();
    expect(parseMoney("1,2,3")).toBeNaN();
  });

  it("ida e volta com a formatação", () => {
    expect(parseMoney("R$ 1.234,56")).toBe(1234.56);
  });
});
