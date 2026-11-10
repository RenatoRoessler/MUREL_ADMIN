import { describe, expect, it } from "vitest";
import { formatPhone } from "./phone";

describe("formatPhone", () => {
  it("formata celular de 11 dígitos", () => {
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321");
  });

  it("formata fixo de 10 dígitos", () => {
    expect(formatPhone("1132654321")).toBe("(11) 3265-4321");
  });

  it("devolve o original em outros tamanhos", () => {
    expect(formatPhone("12345")).toBe("12345");
  });

  it("devolve traço para vazio", () => {
    expect(formatPhone(null)).toBe("—");
  });
});
