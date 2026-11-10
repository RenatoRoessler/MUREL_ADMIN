import { describe, expect, it } from "vitest";
import { formatCnpj } from "./cnpj";

describe("formatCnpj", () => {
  it("aplica a máscara em 14 dígitos", () => {
    expect(formatCnpj("11222333000181")).toBe("11.222.333/0001-81");
  });

  it("aceita valor já mascarado", () => {
    expect(formatCnpj("11.222.333/0001-81")).toBe("11.222.333/0001-81");
  });

  it("devolve o valor original quando o tamanho não bate", () => {
    expect(formatCnpj("123")).toBe("123");
  });

  it("devolve traço para vazio", () => {
    expect(formatCnpj(null)).toBe("—");
    expect(formatCnpj("")).toBe("—");
  });
});
