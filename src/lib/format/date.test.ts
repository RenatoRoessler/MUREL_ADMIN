import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime } from "./date";

describe("formatDate", () => {
  it("formata um instante no fuso local", () => {
    expect(formatDate(new Date(2026, 10, 10, 14, 30).toISOString())).toBe("10/11/2026");
  });

  it("não desloca datas sem hora", () => {
    expect(formatDate("2026-11-10")).toBe("10/11/2026");
  });

  it("devolve traço para vazio ou inválido", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("")).toBe("—");
    expect(formatDate("não é data")).toBe("—");
  });
});

describe("formatDateTime", () => {
  it("formata data e hora no fuso local", () => {
    expect(formatDateTime(new Date(2026, 10, 10, 14, 30).toISOString())).toBe("10/11/2026 14:30");
  });

  it("devolve traço para valor ausente", () => {
    expect(formatDateTime(undefined)).toBe("—");
  });
});
