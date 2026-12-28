import { describe, expect, it } from "vitest";
import { formatPhone, maskPhone } from "./phone";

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

describe("maskPhone", () => {
  it("aplica a máscara progressivamente", () => {
    expect(maskPhone("")).toBe("");
    expect(maskPhone("1")).toBe("(1");
    expect(maskPhone("19")).toBe("(19) ");
    expect(maskPhone("199")).toBe("(19) 9");
    expect(maskPhone("1999999")).toBe("(19) 9999-9");
    expect(maskPhone("19999999999")).toBe("(19) 99999-9999");
    expect(maskPhone("1933334444")).toBe("(19) 3333-4444");
  });
  it("ignora não dígitos e limita a 11 dígitos", () => {
    expect(maskPhone("(19) 99999-99999999")).toBe("(19) 99999-9999");
  });
});
