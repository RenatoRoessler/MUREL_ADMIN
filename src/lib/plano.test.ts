import { describe, expect, it } from "vitest";
import type { Plano } from "@/types/admin";
import { planoLabel, planosOrdenados } from "./plano";

// Formato observado na API real.
const mensal: Plano = {
  planoAdesaoId: 2,
  plano: "MENSAL",
  tipoPeriodoPlano: 1,
  tipoPeriodoPlanoDescricao: "Mensal",
  validadeDuracaoMeses: 1,
  valor: 99.9,
  valorPromocional: 69.9,
  emPromocao: true,
  valorAtual: 69.9,
  ordemExibicao: 2,
};
const trial: Plano = { ...mensal, planoAdesaoId: 1, plano: "TESTE GRATUITO", valor: 0, valorPromocional: null, emPromocao: false, valorAtual: 0, ordemExibicao: 1 };

describe("planoLabel", () => {
  it("mostra nome, valor atual e promoção", () => {
    expect(planoLabel(mensal)).toBe("MENSAL · R$ 69,90 (promoção)");
  });

  it("plano gratuito não mostra preço", () => {
    expect(planoLabel(trial)).toBe("TESTE GRATUITO");
  });

  it("sem promoção mostra só o valor", () => {
    expect(planoLabel({ ...mensal, emPromocao: false, valorAtual: 99.9 })).toBe("MENSAL · R$ 99,90");
  });
});

describe("planosOrdenados", () => {
  it("segue a ordem de exibição sem alterar a lista original", () => {
    const lista = [mensal, trial];
    expect(planosOrdenados(lista).map((p) => p.plano)).toEqual(["TESTE GRATUITO", "MENSAL"]);
    expect(lista[0]).toBe(mensal);
  });
});
