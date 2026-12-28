import { describe, expect, it } from "vitest";
import { prospectSchema, novoProspectSchema, qualificacaoSchema, resultadoSchema } from "./prospect";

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

function iso(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

describe("resultadoSchema", () => {
  const msg = (r: ReturnType<typeof resultadoSchema.safeParse>, campo: string) =>
    r.success ? undefined : r.error.issues.find((i) => i.path[0] === campo)?.message;

  it("exige escolher um resultado válido", () => {
    expect(resultadoSchema.safeParse({}).success).toBe(false);
    expect(resultadoSchema.safeParse({ resultado: "99" }).success).toBe(false);
  });

  it("Aguardando retorno exige o canal", () => {
    expect(msg(resultadoSchema.safeParse({ resultado: "1" }), "canal")).toBe("Informe por onde foi o contato.");
    expect(resultadoSchema.safeParse({ resultado: "1", canal: "1", data: iso(1) }).success).toBe(true);
  });

  it("Visita marcada exige horário HH:mm", () => {
    expect(msg(resultadoSchema.safeParse({ resultado: "5", data: iso(1) }), "hora")).toBe("Informe o horário da visita.");
    expect(msg(resultadoSchema.safeParse({ resultado: "5", hora: "25:00" }), "hora")).toBe("Horário inválido.");
    expect(resultadoSchema.safeParse({ resultado: "5", hora: "14:30", data: iso(0) }).success).toBe(true);
  });

  it("Sem interesse aceita só motivos de 1 a 5; Local não existe, de 11 a 13", () => {
    expect(msg(resultadoSchema.safeParse({ resultado: "9" }), "motivo")).toBe("Escolha o motivo para encerrar.");
    expect(resultadoSchema.safeParse({ resultado: "9", motivo: "13" }).success).toBe(false);
    expect(resultadoSchema.safeParse({ resultado: "9", motivo: "3" }).success).toBe(true);
    expect(resultadoSchema.safeParse({ resultado: "11", motivo: "3" }).success).toBe(false);
    expect(resultadoSchema.safeParse({ resultado: "11", motivo: "12" }).success).toBe(true);
  });

  it("barra data no passado, mas aceita hoje e data vazia (prazo padrão)", () => {
    expect(msg(resultadoSchema.safeParse({ resultado: "3", data: iso(-1) }), "data")).toBe(
      "Escolha uma data de hoje em diante.",
    );
    expect(resultadoSchema.safeParse({ resultado: "3", data: iso(0) }).success).toBe(true);
    expect(resultadoSchema.safeParse({ resultado: "3" }).success).toBe(true);
  });

  it("Virou cliente não exige nada além do resultado", () => {
    expect(resultadoSchema.safeParse({ resultado: "8" }).success).toBe(true);
  });
});

describe("qualificacaoSchema", () => {
  it("todas as respostas são opcionais e aparadas", () => {
    expect(qualificacaoSchema.parse({})).toEqual({});
    expect(qualificacaoSchema.parse({ vagas: " 45 " }).vagas).toBe("45");
  });

  it("limita cada resposta a 200 caracteres", () => {
    expect(qualificacaoSchema.safeParse({ decisor: "x".repeat(201) }).success).toBe(false);
  });
});

describe("novoProspectSchema", () => {
  const valido = { nome: " Garagem Nova ", telefone: "(19) 99560-7089", cidade: "Indaiatuba", uf: "sp" };

  it("normaliza nome, telefone e UF", () => {
    expect(novoProspectSchema.parse(valido)).toEqual({
      nome: "Garagem Nova",
      telefone: "19995607089",
      cidade: "Indaiatuba",
      uf: "SP",
    });
  });

  it("endereço é opcional", () => {
    expect(novoProspectSchema.parse({ ...valido, observacao: "Rua Sete, 10" }).observacao).toBe("Rua Sete, 10");
  });

  it("exige nome, telefone com DDD, cidade e estado, com mensagem junto ao campo", () => {
    const r = novoProspectSchema.safeParse({ nome: "", telefone: "123", cidade: "", uf: "ZZ" });
    expect(r.success).toBe(false);
    const msgs = r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]));
    expect(msgs).toMatchObject({
      nome: "Informe o nome.",
      telefone: "Informe DDD e número (10 ou 11 dígitos).",
      cidade: "Informe a cidade.",
      uf: "Escolha o estado.",
    });
  });

  it("campo ausente também gera erro", () => {
    expect(novoProspectSchema.safeParse({ nome: "X" }).success).toBe(false);
  });
});
