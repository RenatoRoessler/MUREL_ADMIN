import { describe, expect, it } from "vitest";
import { acoesDisponiveis, errosDeIntervalo, filtrosParaParams, nomeDaEmpresa } from "./cobrancas";

describe("acoesDisponiveis", () => {
  it("pendente → baixar e cancelar; paga → estornar; demais nada", () => {
    expect(acoesDisponiveis(0)).toEqual(["baixar", "cancelar"]);
    expect(acoesDisponiveis(1)).toEqual(["estornar"]);
    expect(acoesDisponiveis(2)).toEqual([]);
    expect(acoesDisponiveis(3)).toEqual([]);
    expect(acoesDisponiveis(4)).toEqual([]);
  });
});

describe("filtrosParaParams", () => {
  it("converte dias de calendário em instantes (início e fim do dia)", () => {
    const params = filtrosParaParams({ vencimentoDe: "2026-11-01", vencimentoAte: "2026-11-30", emAtraso: true, pagina: 2 });
    expect(new Date(params.vencimentoDe ?? "").getHours()).toBe(0);
    expect(new Date(params.vencimentoAte ?? "").getHours()).toBe(23);
    expect(params).toMatchObject({ emAtraso: true, pagina: 2 });
    expect(params.pagamentoDe).toBeUndefined();
  });
});

describe("nomeDaEmpresa", () => {
  it("prefere o nome fantasia, depois a razão social, senão traço", () => {
    expect(nomeDaEmpresa({ nomeFantasia: "Acme", razaoSocial: "Acme LTDA" })).toBe("Acme");
    expect(nomeDaEmpresa({ nomeFantasia: " ", razaoSocial: "Acme LTDA" })).toBe("Acme LTDA");
    expect(nomeDaEmpresa({})).toBe("—");
  });
});

describe("errosDeIntervalo", () => {
  it("aponta o campo 'até' quando o intervalo está invertido", () => {
    expect(errosDeIntervalo({ vencimentoDe: "2026-11-10", vencimentoAte: "2026-11-01" })).toEqual({
      vencimentoAte: "O fim deve ser depois do início.",
    });
    expect(errosDeIntervalo({ pagamentoDe: "2026-11-10", pagamentoAte: "2026-11-01" })).toHaveProperty("pagamentoAte");
  });

  it("intervalo válido, igual ou incompleto não tem erro", () => {
    expect(errosDeIntervalo({ vencimentoDe: "2026-11-01", vencimentoAte: "2026-11-01" })).toEqual({});
    expect(errosDeIntervalo({ vencimentoDe: "2026-11-01" })).toEqual({});
    expect(errosDeIntervalo({})).toEqual({});
  });
});
