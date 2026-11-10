import { describe, expect, it } from "vitest";
import { fimDoDia, hojeComoDia, inicioDoDia } from "./dateRange";

describe("dateRange", () => {
  it("início do dia é meia-noite local", () => {
    expect(new Date(inicioDoDia("2026-11-10") ?? "").getHours()).toBe(0);
    expect(new Date(inicioDoDia("2026-11-10") ?? "").getDate()).toBe(10);
  });

  it("fim do dia é 23:59:59 local do mesmo dia", () => {
    const fim = new Date(fimDoDia("2026-11-10") ?? "");
    expect([fim.getDate(), fim.getHours(), fim.getMinutes()]).toEqual([10, 23, 59]);
  });

  it("vazio ou inválido vira undefined", () => {
    expect(inicioDoDia(undefined)).toBeUndefined();
    expect(inicioDoDia("10/11/2026")).toBeUndefined();
    expect(fimDoDia("")).toBeUndefined();
  });

  it("formata hoje como yyyy-MM-dd", () => {
    expect(hojeComoDia(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
