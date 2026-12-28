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
  it("aba padrão é Em contato e aceita só as abas da tela", () => {
    expect(prospectFiltrosSchema.parse({}).status).toBe(2);
    expect(prospectFiltrosSchema.parse({ status: "6" }).status).toBe(6);
    expect(prospectFiltrosSchema.parse({ status: "4" }).status).toBe(2); // Convertido só existe no placar
    expect(prospectFiltrosSchema.parse({ status: "xx" }).status).toBe(2);
  });

  it("carteira e ficha vêm da URL e valores inválidos são ignorados", () => {
    const guid = "a41f79ee-658b-4f99-aa98-28be41814bf3";
    expect(prospectFiltrosSchema.parse({ responsavelGuid: guid, ficha: "12", uf: "sp" })).toMatchObject({
      responsavelGuid: guid,
      ficha: 12,
    });
    const f = prospectFiltrosSchema.parse({ responsavelGuid: "x", ficha: "abc" });
    expect(f.responsavelGuid).toBeUndefined();
    expect(f.ficha).toBeUndefined();
  });

  it("auditoria aceita empresaGuid uuid", () => {
    expect(auditoriaFiltrosSchema.parse({ empresaGuid: "a41f79ee-658b-4f99-aa98-28be41814bf3" }).pagina).toBe(1);
  });

  it("aba da ficha tem padrão", () => {
    expect(empresaAbaSchema.parse({}).aba).toBe("resumo");
  });
});
