import { beforeEach, describe, expect, it, vi } from "vitest";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("axios", async (importOriginal) => {
  const original = await importOriginal<typeof import("axios")>();
  return { ...original, default: { ...original.default, create: () => ({ post }) } };
});

import { clearTokens, getRefreshToken, getToken, saveTokens } from "@/lib/auth";
import { refreshSession } from "./refresh";

beforeEach(() => {
  clearTokens();
  post.mockReset();
});

describe("refreshSession", () => {
  it("sem refresh token não chama a API", async () => {
    expect(await refreshSession()).toBeNull();
    expect(post).not.toHaveBeenCalled();
  });

  it("renova, grava os novos tokens e devolve o access", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r1" });
    post.mockResolvedValue({
      data: {
        accessToken: "novo",
        refreshToken: "r2",
        refreshExpiresAt: new Date(Date.now() + 3600_000).toISOString(),
      },
    });

    expect(await refreshSession()).toBe("novo");
    expect(post).toHaveBeenCalledWith("/admin/autenticacao/refresh", { refreshToken: "r1" });
    expect(getToken()).toBe("novo");
    expect(getRefreshToken()).toBe("r2");
  });

  it("chamadas simultâneas compartilham uma só requisição (single-flight)", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r1" });
    let resolver: (valor: unknown) => void = () => {};
    post.mockReturnValue(new Promise((resolve) => (resolver = resolve)));

    const todas = Promise.all([refreshSession(), refreshSession(), refreshSession()]);
    resolver({ data: { accessToken: "novo", refreshToken: "r2" } });

    expect(await todas).toEqual(["novo", "novo", "novo"]);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("libera nova renovação depois que a anterior termina", async () => {
    saveTokens({ accessToken: "a", refreshToken: "r1" });
    post.mockResolvedValue({ data: { accessToken: "b", refreshToken: "r2" } });
    await refreshSession();
    await refreshSession();
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("falha da API ou resposta sem token devolve null e não grava nada", async () => {
    saveTokens({ accessToken: "velho", refreshToken: "r1" });
    post.mockRejectedValueOnce(new Error("rede"));
    expect(await refreshSession()).toBeNull();

    post.mockResolvedValueOnce({ data: { accessToken: null } });
    expect(await refreshSession()).toBeNull();
    expect(getToken()).toBe("velho");
  });
});
