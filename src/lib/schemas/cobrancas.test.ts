import { describe, expect, it } from "vitest";
import { hojeComoDia } from "@/lib/dateRange";
import {
  baixaCobrancaSchema,
  lancarCobrancaSchema,
  motivoObrigatorioSchema,
  vazioParaUndefined,
} from "./cobrancas";

const guid = "a41f79ee-658b-4f99-aa98-28be41814bf3";

describe("lancarCobrancaSchema", () => {
  it("aceita dados válidos e converte o valor para reais", () => {
    const r = lancarCobrancaSchema.parse({
      empresaGuid: guid,
      valor: "1.234,56",
      vencimento: "2026-12-01",
      metodoPagamento: "1",
    });
    expect(r.valor).toBe(1234.56);
    expect(r.metodoPagamento).toBe(1);
  });

  it("rejeita valor zero, negativo ou ilegível", () => {
    for (const valor of ["0", "-5", "abc", ""]) {
      const r = lancarCobrancaSchema.safeParse({ empresaGuid: guid, valor, vencimento: "2026-12-01", metodoPagamento: "1" });
      expect(r.success).toBe(false);
    }
  });

  it("exige empresa, vencimento e método", () => {
    expect(lancarCobrancaSchema.safeParse({ empresaGuid: "", valor: "10", vencimento: "", metodoPagamento: "9" }).success).toBe(false);
  });
});

describe("baixaCobrancaSchema", () => {
  const base = { metodoPagamento: "2", gerarProxima: true };

  it("campos opcionais ausentes são válidos (a API usa os padrões)", () => {
    const r = baixaCobrancaSchema.parse(base);
    expect(r.dataPagamento).toBeUndefined();
    expect(r.valorPago).toBeUndefined();
    expect(r.gerarProxima).toBe(true);
  });

  it("rejeita data futura e aceita hoje", () => {
    expect(baixaCobrancaSchema.safeParse({ ...base, dataPagamento: "2999-01-01" }).success).toBe(false);
    expect(baixaCobrancaSchema.safeParse({ ...base, dataPagamento: hojeComoDia() }).success).toBe(true);
  });

  it("valorPago informado precisa ser positivo", () => {
    expect(baixaCobrancaSchema.safeParse({ ...base, valorPago: "0" }).success).toBe(false);
    expect(baixaCobrancaSchema.parse({ ...base, valorPago: "99,90" }).valorPago).toBe(99.9);
  });
});

describe("motivoObrigatorioSchema e vazioParaUndefined", () => {
  it("exige texto não vazio", () => {
    expect(motivoObrigatorioSchema.safeParse("   ").success).toBe(false);
    expect(motivoObrigatorioSchema.parse("  erro de lançamento ")).toBe("erro de lançamento");
  });

  it("troca strings vazias por undefined", () => {
    expect(vazioParaUndefined({ a: "", b: "x", c: 1 })).toEqual({ a: undefined, b: "x", c: 1 });
  });
});
