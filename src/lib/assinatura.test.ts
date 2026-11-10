import { describe, expect, it } from "vitest";
import { acoesDisponiveis, novoFimTrial } from "./assinatura";

describe("acoesDisponiveis", () => {
  it("trial oferece estender e as demais", () => {
    expect(acoesDisponiveis(999)).toContain("estender-trial");
    expect(acoesDisponiveis(999)).not.toContain("reativar");
  });

  it("estender trial só existe em trial", () => {
    for (const status of [0, 1, 2, 3, 4, 5, null] as const) {
      expect(acoesDisponiveis(status)).not.toContain("estender-trial");
    }
  });

  it("bloqueada e cancelada só permitem reativar", () => {
    expect(acoesDisponiveis(4)).toEqual(["reativar"]);
    expect(acoesDisponiveis(2)).toEqual(["reativar"]);
  });

  it("sem assinatura só permite escolher um plano", () => {
    expect(acoesDisponiveis(null)).toEqual(["alterar-plano"]);
  });

  it("reativar nunca aparece em assinatura ativa", () => {
    expect(acoesDisponiveis(1)).not.toContain("reativar");
  });
});

describe("novoFimTrial", () => {
  const agora = new Date("2026-11-10T12:00:00Z");

  it("soma ao fim atual quando o trial ainda vale", () => {
    const novo = novoFimTrial("2026-11-15T12:00:00Z", 7, agora);
    expect(novo.toISOString()).toBe("2026-11-22T12:00:00.000Z");
  });

  it("soma a hoje quando o trial já venceu", () => {
    expect(novoFimTrial("2026-11-01T12:00:00Z", 7, agora).toISOString()).toBe("2026-11-17T12:00:00.000Z");
  });

  it("sem fim ou fim inválido soma a hoje", () => {
    expect(novoFimTrial(null, 1, agora).toISOString()).toBe("2026-11-11T12:00:00.000Z");
    expect(novoFimTrial("lixo", 1, agora).toISOString()).toBe("2026-11-11T12:00:00.000Z");
  });

  it("limites 1 e 90 dias", () => {
    expect(novoFimTrial(null, 90, agora).toISOString()).toBe("2027-02-08T12:00:00.000Z");
  });
});
