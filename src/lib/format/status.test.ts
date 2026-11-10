import { describe, expect, it } from "vitest";
import {
  metodoPagamentoLabel,
  statusAssinaturaInfo,
  statusPagamentoInfo,
  statusProspectInfo,
} from "./status";

describe("status", () => {
  it("mapeia a situação da assinatura", () => {
    expect(statusAssinaturaInfo(1)).toEqual({ label: "Ativa", tone: "ok" });
    expect(statusAssinaturaInfo(999)).toEqual({ label: "Trial", tone: "info" });
    expect(statusAssinaturaInfo(4).tone).toBe("alerta");
  });

  it("trata assinatura ausente como 'Sem assinatura'", () => {
    expect(statusAssinaturaInfo(null)).toEqual({ label: "Sem assinatura", tone: "neutro" });
    expect(statusAssinaturaInfo(undefined).label).toBe("Sem assinatura");
  });

  it("mapeia a situação da cobrança", () => {
    expect(statusPagamentoInfo(1).label).toBe("Pago");
    expect(statusPagamentoInfo(2).tone).toBe("alerta");
  });

  it("mapeia a etapa do prospect", () => {
    expect(statusProspectInfo(4)).toEqual({ label: "Convertido", tone: "ok" });
    expect(statusProspectInfo(5).label).toBe("Perdido");
  });

  it("nomeia o método de pagamento", () => {
    expect(metodoPagamentoLabel(1)).toBe("Pix");
    expect(metodoPagamentoLabel(2)).toBe("Cartão de crédito");
    expect(metodoPagamentoLabel(3)).toBe("Boleto");
  });

  it("não quebra com código desconhecido vindo da API", () => {
    expect(statusAssinaturaInfo(42 as never).label).toBe("Situação 42");
  });
});
