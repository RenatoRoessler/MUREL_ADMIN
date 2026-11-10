import { describe, expect, it } from "vitest";
import { acaoComMotivoSchema, alterarPlanoSchema, estenderTrialSchema } from "./assinatura";

describe("estenderTrialSchema", () => {
  it("aceita 1 a 90 dias (inclusive os limites)", () => {
    expect(estenderTrialSchema.parse({ dias: "1" }).dias).toBe(1);
    expect(estenderTrialSchema.parse({ dias: "90" }).dias).toBe(90);
  });

  it("recusa 0, 91, decimal e texto, com a mesma mensagem", () => {
    for (const dias of ["0", "91", "7.5", "abc", "-3"]) {
      const r = estenderTrialSchema.safeParse({ dias });
      expect(r.success).toBe(false);
      if (!r.success) expect(r.error.issues[0].message).toBe("Informe de 1 a 90 dias.");
    }
  });
});

describe("alterarPlanoSchema", () => {
  const base = { planoAdesaoId: "3", metodoPagamento: "1" };

  it("campos opcionais vazios são válidos", () => {
    const r = alterarPlanoSchema.parse(base);
    expect(r.planoAdesaoId).toBe(3);
    expect(r.valorContratado).toBeUndefined();
    expect(r.primeiroVencimento).toBeUndefined();
  });

  it("exige plano e método válidos", () => {
    expect(alterarPlanoSchema.safeParse({ ...base, planoAdesaoId: "" }).success).toBe(false);
    expect(alterarPlanoSchema.safeParse({ ...base, metodoPagamento: "9" }).success).toBe(false);
  });

  it("valor informado precisa ser positivo", () => {
    expect(alterarPlanoSchema.safeParse({ ...base, valorContratado: "0" }).success).toBe(false);
    expect(alterarPlanoSchema.parse({ ...base, valorContratado: "89,90" }).valorContratado).toBe(89.9);
  });

  it("recusa vencimento no passado", () => {
    expect(alterarPlanoSchema.safeParse({ ...base, primeiroVencimento: "2000-01-01" }).success).toBe(false);
    expect(alterarPlanoSchema.safeParse({ ...base, primeiroVencimento: "2999-01-01" }).success).toBe(true);
  });
});

describe("acaoComMotivoSchema", () => {
  it("exige motivo", () => {
    expect(acaoComMotivoSchema.safeParse({ motivo: "  " }).success).toBe(false);
    expect(acaoComMotivoSchema.safeParse({}).success).toBe(false);
    expect(acaoComMotivoSchema.parse({ motivo: " inadimplência " }).motivo).toBe("inadimplência");
  });
});
