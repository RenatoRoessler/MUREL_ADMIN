import { describe, expect, it } from "vitest";
import { interacaoSchema, mudarEtapaSchema, prospectSchema } from "./prospect";

describe("prospectSchema", () => {
  it("só o nome é obrigatório", () => {
    expect(prospectSchema.parse({ nome: "  Park Sul " }).nome).toBe("Park Sul");
    expect(prospectSchema.safeParse({}).success).toBe(false);
  });

  it("normaliza CNPJ e telefone para dígitos e UF para maiúsculas", () => {
    const r = prospectSchema.parse({ nome: "X", cnpj: "58.168.871/0001-07", telefone: "(19) 99560-7089", uf: "sp" });
    expect(r).toMatchObject({ cnpj: "58168871000107", telefone: "19995607089", uf: "SP" });
  });

  it("aceita telefone fixo de 10 dígitos", () => {
    expect(prospectSchema.parse({ nome: "X", telefone: "1932892110" }).telefone).toBe("1932892110");
  });

  it("mensagens junto ao campo para CNPJ, e-mail, telefone e UF inválidos", () => {
    const r = prospectSchema.safeParse({ nome: "X", cnpj: "11222333000182", email: "abc", telefone: "123", uf: "ZZ" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const mensagens = Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
      expect(mensagens).toMatchObject({
        cnpj: "CNPJ inválido.",
        email: "E-mail inválido.",
        telefone: "Informe DDD e número (10 ou 11 dígitos).",
        uf: "UF inválida.",
      });
    }
  });
});

describe("interacaoSchema", () => {
  it("exige anotação; data é opcional", () => {
    expect(interacaoSchema.safeParse({ anotacao: "  " }).success).toBe(false);
    expect(interacaoSchema.parse({ anotacao: " Liguei " })).toEqual({ anotacao: "Liguei" });
  });

  it("recusa data futura e aceita passada", () => {
    expect(interacaoSchema.safeParse({ anotacao: "x", data: "2999-01-01T10:00" }).success).toBe(false);
    expect(interacaoSchema.safeParse({ anotacao: "x", data: "2020-01-01T10:00" }).success).toBe(true);
    expect(interacaoSchema.safeParse({ anotacao: "x", data: "lixo" }).success).toBe(false);
  });
});

describe("mudarEtapaSchema", () => {
  const guid = "a41f79ee-658b-4f99-aa98-28be41814bf3";

  it("Convertido exige a empresa", () => {
    expect(mudarEtapaSchema.safeParse({ status: "4" }).success).toBe(false);
    expect(mudarEtapaSchema.safeParse({ status: "4", empresaGuid: "x" }).success).toBe(false);
    expect(mudarEtapaSchema.safeParse({ status: "4", empresaGuid: guid }).success).toBe(true);
  });

  it("Perdido exige o motivo", () => {
    const r = mudarEtapaSchema.safeParse({ status: "5", anotacao: "  " });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe("Informe o motivo da perda.");
    expect(mudarEtapaSchema.safeParse({ status: "5", anotacao: "foi para o concorrente" }).success).toBe(true);
  });

  it("outras etapas aceitam anotação opcional", () => {
    expect(mudarEtapaSchema.safeParse({ status: "2" }).success).toBe(true);
    expect(mudarEtapaSchema.safeParse({ status: "3", anotacao: "enviei proposta" }).success).toBe(true);
  });

  it("recusa etapa inexistente", () => {
    expect(mudarEtapaSchema.safeParse({ status: "9" }).success).toBe(false);
  });
});
