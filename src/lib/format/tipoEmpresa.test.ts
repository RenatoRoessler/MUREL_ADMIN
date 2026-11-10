import { describe, expect, it } from "vitest";
import { tipoEmpresaLabel } from "./tipoEmpresa";

describe("tipoEmpresaLabel", () => {
  it("nomeia os tipos conhecidos", () => {
    expect(tipoEmpresaLabel(1)).toBe("Estacionamento");
    expect(tipoEmpresaLabel(4)).toBe("Estacionamento + Lava-rápido");
    expect(tipoEmpresaLabel(5)).toBe("Conveniada");
  });

  it("código novo da API não quebra a tela", () => {
    expect(tipoEmpresaLabel(9)).toBe("Tipo 9");
  });
});
