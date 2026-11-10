import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useToast } from "@/hooks/useToast";
import { renderWithTheme } from "@/test/render";
import { ToastProvider } from "./ToastProvider";

function Disparador() {
  const toast = useToast();
  return (
    <>
      <button type="button" onClick={() => toast.sucesso("Salvo")}>
        ok
      </button>
      <button type="button" onClick={() => toast.erro("Falhou")}>
        erro
      </button>
    </>
  );
}

describe("ToastProvider", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("mostra sucesso como status e erro como alert, e remove sozinho", () => {
    renderWithTheme(
      <ToastProvider>
        <Disparador />
      </ToastProvider>,
    );

    act(() => screen.getByText("ok").click());
    act(() => screen.getByText("erro").click());
    expect(screen.getByRole("status")).toHaveTextContent("Salvo");
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou");

    act(() => vi.advanceTimersByTime(4100));
    expect(screen.queryByText("Salvo")).not.toBeInTheDocument();
    expect(screen.getByText("Falhou")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText("Falhou")).not.toBeInTheDocument();
  });

  it("useToast fora do provider avisa claramente", () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderWithTheme(<Disparador />)).toThrow(/ToastProvider/);
    erro.mockRestore();
  });
});
