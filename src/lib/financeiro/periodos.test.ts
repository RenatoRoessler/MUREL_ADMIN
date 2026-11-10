import { describe, expect, it } from "vitest";
import { atalhosDePeriodo, periodoValido } from "./periodos";

describe("atalhosDePeriodo", () => {
  const agora = new Date(2026, 10, 10); // 10/11/2026

  it("este mês: do dia 1 ao último dia", () => {
    expect(atalhosDePeriodo(agora).esteMes).toEqual({ de: "2026-11-01", ate: "2026-11-30" });
  });

  it("mês passado: cobre fevereiro bissexto e virada de ano", () => {
    expect(atalhosDePeriodo(agora).mesPassado).toEqual({ de: "2026-10-01", ate: "2026-10-31" });
    expect(atalhosDePeriodo(new Date(2024, 2, 15)).mesPassado).toEqual({ de: "2024-02-01", ate: "2024-02-29" });
    expect(atalhosDePeriodo(new Date(2026, 0, 15)).mesPassado).toEqual({ de: "2025-12-01", ate: "2025-12-31" });
  });

  it("últimos 90 dias: 90 dias contando hoje", () => {
    expect(atalhosDePeriodo(agora).ultimos90).toEqual({ de: "2026-08-13", ate: "2026-11-10" });
  });
});

describe("periodoValido", () => {
  it("fim não pode ser antes do início", () => {
    expect(periodoValido({ de: "2026-11-01", ate: "2026-11-30" })).toBe(true);
    expect(periodoValido({ de: "2026-11-01", ate: "2026-11-01" })).toBe(true);
    expect(periodoValido({ de: "2026-11-10", ate: "2026-11-01" })).toBe(false);
  });
});
