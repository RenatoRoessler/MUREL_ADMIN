import { describe, expect, it } from "vitest";
import type { DashboardAdmin } from "@/types/admin";
import { SECOES, formatarValor, taxaDeConversao } from "./indicadores";

// Resposta real da API (base de teste).
const real: DashboardAdmin = {
  empresasTotal: 1,
  empresasAtivas: 1,
  empresasNovasNoMes: 1,
  empresasConveniadas: 1,
  assinaturasPorStatus: [{ status: 999, statusDescricao: "Trial", quantidade: 1 }],
  trialsAtivos: 1,
  trialsVencendoEm3Dias: 0,
  trialsVencendoEm7Dias: 0,
  trialsVencidos: 0,
  assinaturasAtivas: 0,
  cortesias: 0,
  mrr: 0,
  recebidoNoMes: 0,
  quantidadeRecebidaNoMes: 0,
  aReceberNoMes: 0,
  quantidadeAReceberNoMes: 0,
  emAtraso: 0,
  quantidadeEmAtraso: 0,
  empresasInadimplentes: 0,
  cancelamentosNoMes: 0,
  trialsEncerrados: 0,
  convertidasDoTrial: 0,
  taxaConversaoTrial: 0,
};

const todos = SECOES.flatMap((s) => s.indicadores);

describe("indicadores", () => {
  it("cobrem todos os campos numéricos do dashboard (exceto a taxa, recalculada)", () => {
    const campos = Object.entries(real)
      .filter(([, valor]) => typeof valor === "number")
      .map(([chave]) => chave);
    expect(todos.map((i) => i.id).sort()).toEqual([...campos].sort());
  });

  it("ids são únicos", () => {
    expect(new Set(todos.map((i) => i.id)).size).toBe(todos.length);
  });

  it("cada indicador lê o campo certo", () => {
    const d: DashboardAdmin = { ...real, mrr: 1500.5, emAtraso: 99, trialsVencidos: 4 };
    const valorDe = (id: string) => todos.find((i) => i.id === id)?.valor(d);
    expect(valorDe("mrr")).toBe(1500.5);
    expect(valorDe("emAtraso")).toBe(99);
    expect(valorDe("trialsVencidos")).toBe(4);
  });

  it("os destinos batem com os parâmetros das listas", () => {
    const destino = (id: string) => todos.find((i) => i.id === id)?.destino;
    expect(destino("emAtraso")).toBe("/cobrancas?emAtraso=true");
    expect(destino("trialsVencendoEm3Dias")).toBe("/trials?vencendoEmDias=3");
    expect(destino("trialsVencendoEm7Dias")).toBe("/trials?vencendoEmDias=7");
    expect(destino("trialsVencidos")).toBe("/trials?vencidos=true");
    expect(destino("empresasInadimplentes")).toBe("/financeiro/inadimplentes");
  });

  it("MRR e cancelamentos no mês não são clicáveis", () => {
    expect(todos.find((i) => i.id === "mrr")?.destino).toBeUndefined();
    expect(todos.find((i) => i.id === "cancelamentosNoMes")?.destino).toBeUndefined();
  });
});

describe("formatação e taxa", () => {
  it("formata moeda, inteiro e percentual", () => {
    expect(formatarValor(1234.5, "moeda")).toBe("R$ 1.234,50");
    expect(formatarValor(0, "inteiro")).toBe("0");
    expect(formatarValor(0.5, "percentual")).toBe("50,0%");
    expect(formatarValor(1 / 3, "percentual")).toBe("33,3%");
  });

  it("taxa de conversão vem das contagens e trata zero encerrados", () => {
    expect(taxaDeConversao({ convertidasDoTrial: 3, trialsEncerrados: 12 })).toBe(0.25);
    expect(taxaDeConversao({ convertidasDoTrial: 0, trialsEncerrados: 0 })).toBe(0);
  });
});
