import { describe, expect, it } from "vitest";
import type { TrialAdmin } from "@/types/admin";
import { classificarTrial, estaVencido, ordenarPorFim, semUsoRecente } from "./trials";

const agora = new Date("2026-11-10T12:00:00");

// Formato observado na API real.
const base: TrialAdmin = {
  empresaGuid: "55be51c6-e40b-4e25-9e7d-449a32fda51f",
  razaoSocial: "Empresa de Teste",
  nomeFantasia: "empresa teste",
  cnpj: "33233645000123",
  dataInicio: "2026-11-07T10:41:11.468282",
  dataFimTrial: "2026-12-07T23:59:59",
  diasRestantes: 27,
  administradorNome: "Renato",
  administradorEmail: "r@murel.com.br",
  administradorCelular: "54996384949",
  entradasUltimos30Dias: 17,
  ultimaEntrada: "2026-11-10T13:02:38.650376",
};

describe("classificarTrial", () => {
  it("trial longe do fim é neutro", () => {
    expect(classificarTrial(base, agora)).toEqual({ rotulo: "Em 27 d", tom: "neutro", vencido: false });
  });

  it("até 7 dias é atenção; até 3 é alerta", () => {
    expect(classificarTrial({ ...base, diasRestantes: 7 }, agora).tom).toBe("aviso");
    expect(classificarTrial({ ...base, diasRestantes: 4 }, agora).tom).toBe("aviso");
    expect(classificarTrial({ ...base, diasRestantes: 3 }, agora).tom).toBe("alerta");
  });

  it("vence hoje tem rótulo próprio", () => {
    expect(classificarTrial({ ...base, diasRestantes: 0, dataFimTrial: "2026-11-10T23:59:59" }, agora).rotulo).toBe("Vence hoje");
  });

  it("vencido (dias negativos) mostra há quantos dias", () => {
    const c = classificarTrial({ ...base, diasRestantes: -5, dataFimTrial: "2026-11-05T23:59:59" }, agora);
    expect(c).toEqual({ rotulo: "Vencido há 5 d", tom: "alerta", vencido: true });
  });

  it("vencido pela data mesmo se o back mandar dias não negativos", () => {
    expect(estaVencido({ diasRestantes: 0, dataFimTrial: "2026-11-09T23:59:59" }, agora)).toBe(true);
    expect(classificarTrial({ ...base, diasRestantes: 0, dataFimTrial: "2026-11-09T23:59:59" }, agora).rotulo).toBe("Vencido");
  });
});

describe("semUsoRecente e ordenarPorFim", () => {
  it("marca quem não teve entradas em 30 dias", () => {
    expect(semUsoRecente({ ...base, entradasUltimos30Dias: 0 })).toBe(true);
    expect(semUsoRecente(base)).toBe(false);
  });

  it("ordena do mais urgente ao menos, sem alterar a lista original", () => {
    const lista = [
      { ...base, empresaGuid: "a", diasRestantes: 20 },
      { ...base, empresaGuid: "b", diasRestantes: -3 },
      { ...base, empresaGuid: "c", diasRestantes: 2 },
    ];
    expect(ordenarPorFim(lista).map((t) => t.empresaGuid)).toEqual(["b", "c", "a"]);
    expect(lista[0].empresaGuid).toBe("a");
  });
});
