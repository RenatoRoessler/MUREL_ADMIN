import { describe, expect, it } from "vitest";
import { cnpjValido } from "./cnpj";

describe("cnpjValido", () => {
  it("aceita CNPJs reais (com e sem máscara)", () => {
    expect(cnpjValido("11222333000181")).toBe(true);
    expect(cnpjValido("11.222.333/0001-81")).toBe(true);
    // CNPJs vistos na base de prospecção real.
    expect(cnpjValido("58168871000107")).toBe(true);
    expect(cnpjValido("33233645000123")).toBe(true);
  });

  it("recusa dígito verificador errado, tamanho errado e repetidos", () => {
    expect(cnpjValido("11222333000182")).toBe(false);
    expect(cnpjValido("1122233300018")).toBe(false);
    expect(cnpjValido("00000000000000")).toBe(false);
    expect(cnpjValido("")).toBe(false);
  });
});
