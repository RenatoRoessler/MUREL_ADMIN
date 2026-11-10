import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";
import { useConfirmedAction } from "./useConfirmedAction";

function wrapper({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <ToastProvider>{children}</ToastProvider>
    </ThemeProvider>
  );
}

describe("useConfirmedAction", () => {
  it("abre, executa com o motivo e fecha ao concluir", async () => {
    const action = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useConfirmedAction({ action, sucesso: "Feito" }), { wrapper });

    act(() => result.current.solicitar());
    expect(result.current.open).toBe(true);

    await act(() => result.current.confirmar("motivo"));
    expect(action).toHaveBeenCalledWith("motivo");
    expect(result.current.open).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("mantém aberto quando a ação falha", async () => {
    const action = vi.fn().mockRejectedValue(new ApiError("validation", "Regra violada"));
    const { result } = renderHook(() => useConfirmedAction({ action, sucesso: "Feito" }), { wrapper });

    act(() => result.current.solicitar());
    await act(() => result.current.confirmar());
    expect(result.current.open).toBe(true);
    expect(result.current.loading).toBe(false);
  });

  it("não dispara duas vezes enquanto a primeira não termina", async () => {
    let resolver: () => void = () => {};
    const action = vi.fn(() => new Promise<void>((resolve) => (resolver = resolve)));
    const { result } = renderHook(() => useConfirmedAction({ action, sucesso: "Feito" }), { wrapper });

    act(() => result.current.solicitar());
    let primeira: Promise<void> = Promise.resolve();
    act(() => {
      primeira = result.current.confirmar();
      void result.current.confirmar();
    });
    expect(action).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(result.current.loading).toBe(true));

    await act(async () => {
      resolver();
      await primeira;
    });
    expect(result.current.open).toBe(false);
  });

  it("não deixa cancelar durante a execução", async () => {
    let resolver: () => void = () => {};
    const action = vi.fn(() => new Promise<void>((resolve) => (resolver = resolve)));
    const { result } = renderHook(() => useConfirmedAction({ action, sucesso: "Feito" }), { wrapper });

    act(() => result.current.solicitar());
    let primeira: Promise<void> = Promise.resolve();
    act(() => {
      primeira = result.current.confirmar();
    });
    act(() => result.current.cancelar());
    expect(result.current.open).toBe(true);

    await act(async () => {
      resolver();
      await primeira;
    });
  });
});
