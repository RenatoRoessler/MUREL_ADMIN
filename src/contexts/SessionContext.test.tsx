import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { eu, logout, replace } = vi.hoisted(() => ({ eu: vi.fn(), logout: vi.fn(), replace: vi.fn() }));

vi.mock("@/services/admin", () => ({ adminAutenticacao: { eu, logout } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

import { useSession } from "@/hooks/useSession";
import { clearTokens, getToken, saveTokens } from "@/lib/auth";
import { ApiError } from "@/lib/api/errors";
import { SessionProvider } from "./SessionContext";

function criar() {
  const queryClient = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>{children}</SessionProvider>
    </QueryClientProvider>
  );
  return { queryClient, ...renderHook(() => useSession(), { wrapper }) };
}

beforeEach(() => {
  eu.mockReset();
  logout.mockReset().mockResolvedValue(undefined);
  replace.mockReset();
});
afterEach(() => clearTokens());

describe("SessionProvider", () => {
  it("sem tokens fica anônimo e nem consulta a API", async () => {
    const { result } = criar();
    await waitFor(() => expect(result.current.status).toBe("anonimo"));
    expect(eu).not.toHaveBeenCalled();
    expect(result.current.admin).toBeNull();
  });

  it("com tokens carrega o admin e fica autenticado", async () => {
    saveTokens({ accessToken: "a", refreshToken: "r" });
    eu.mockResolvedValue({ adminGuid: "g", nome: "Renato", email: "r@m.com", dataUltimoLogin: "2026-11-10T10:00:00" });

    const { result } = criar();
    await waitFor(() => expect(result.current.status).toBe("autenticado"));
    expect(result.current.admin?.nome).toBe("Renato");
  });

  it("se 'eu' falha (sessão inválida) fica anônimo", async () => {
    saveTokens({ accessToken: "a", refreshToken: "r" });
    eu.mockRejectedValue(new ApiError("unauthorized"));

    const { result } = criar();
    await waitFor(() => expect(result.current.status).toBe("anonimo"));
  });

  it("sair faz logout, limpa tokens e cache e vai ao login", async () => {
    saveTokens({ accessToken: "a", refreshToken: "r" });
    eu.mockResolvedValue({ adminGuid: "g", nome: "Renato", email: "r@m.com", dataUltimoLogin: "x" });
    const { result, queryClient } = criar();
    await waitFor(() => expect(result.current.status).toBe("autenticado"));

    await act(() => result.current.sair());
    expect(logout).toHaveBeenCalledTimes(1);
    expect(getToken()).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("sair encerra a sessão local mesmo se o logout falhar", async () => {
    saveTokens({ accessToken: "a", refreshToken: "r" });
    eu.mockResolvedValue({ adminGuid: "g", nome: "R", email: "r@m.com", dataUltimoLogin: "x" });
    logout.mockRejectedValue(new ApiError("network"));
    const { result } = criar();
    await waitFor(() => expect(result.current.status).toBe("autenticado"));

    await act(() => result.current.sair());
    expect(getToken()).toBeNull();
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("useSession fora do provider avisa claramente", () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useSession())).toThrow(/SessionProvider/);
    erro.mockRestore();
  });
});
