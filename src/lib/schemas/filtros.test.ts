import { describe, expect, it } from "vitest";
import {
  auditoriaFiltrosSchema,
  cobrancasFiltrosSchema,
  empresaAbaSchema,
  empresasFiltrosSchema,
  prospectFiltrosSchema,
  trialsFiltrosSchema,
} from "./filtros";

describe("empresasFiltrosSchema", () => {
  it("converte os parâmetros da URL", () => {
    const f = empresasFiltrosSchema.parse({ busca: "acme", status: "999", inadimplente: "true", pagina: "2" });
    expect(f).toMatchObject({ busca: "acme", status: 999, inadimplente: true, pagina: 2, tamanhoPagina: 20 });
  });

  it("rejeita situação desconhecida", () => {
    expect(empresasFiltrosSchema.safeParse({ status: "7" }).success).toBe(false);
  });
});

describe("trialsFiltrosSchema", () => {
  it("'vencidos' prevalece sobre 'vencendoEmDias'", () => {
    expect(trialsFiltrosSchema.parse({ vencidos: "true", vencendoEmDias: "7" })).toEqual({ vencidos: true });
  });

  it("aceita só vencendoEmDias", () => {
    expect(trialsFiltrosSchema.parse({ vencendoEmDias: "3" })).toEqual({ vencendoEmDias: 3 });
  });
});

describe("cobrancasFiltrosSchema", () => {
  it("aceita filtros válidos", () => {
    const f = cobrancasFiltrosSchema.parse({ status: "0", metodo: "1", emAtraso: "true", vencimentoDe: "2026-11-01" });
    expect(f).toMatchObject({ status: 0, metodo: 1, emAtraso: true, vencimentoDe: "2026-11-01" });
  });

  it("não descarta os filtros quando o intervalo está invertido (a tela mostra o erro)", () => {
    const f = cobrancasFiltrosSchema.parse({ vencimentoDe: "2026-11-10", vencimentoAte: "2026-11-01", emAtraso: "true" });
    expect(f).toMatchObject({ vencimentoDe: "2026-11-10", vencimentoAte: "2026-11-01", emAtraso: true });
  });

  it("rejeita GUID inválido", () => {
    expect(cobrancasFiltrosSchema.safeParse({ empresaGuid: "x" }).success).toBe(false);
  });
});

describe("prospectFiltrosSchema e demais", () => {
  it("visão padrão é lista", () => {
    expect(prospectFiltrosSchema.parse({}).visao).toBe("lista");
    expect(prospectFiltrosSchema.parse({ visao: "quadro" }).visao).toBe("quadro");
  });

  it("auditoria aceita empresaGuid uuid", () => {
    expect(auditoriaFiltrosSchema.parse({ empresaGuid: "a41f79ee-658b-4f99-aa98-28be41814bf3" }).pagina).toBe(1);
  });

  it("aba da ficha tem padrão", () => {
    expect(empresaAbaSchema.parse({}).aba).toBe("resumo");
  });
});
