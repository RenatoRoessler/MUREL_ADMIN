import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, post, put } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
}));

vi.mock("@/lib/api", () => ({ api: { get, post, put } }));

import { adminAssinatura, adminAutenticacao, adminFinanceiro, adminPainel, adminProspeccao } from ".";

beforeEach(() => {
  for (const fn of [get, post, put]) fn.mockReset().mockResolvedValue({ data: "ok" });
});

describe("serviços admin", () => {
  it("autenticação usa as rotas /admin/autenticacao", async () => {
    await adminAutenticacao.login({ email: "a@b.com", senha: "x" });
    await adminAutenticacao.verificar2fa({ codigo: "123456" }, "step-1");
    await adminAutenticacao.configurar2fa("step-2");
    await adminAutenticacao.eu();
    expect(post).toHaveBeenCalledWith("/admin/autenticacao/login", { email: "a@b.com", senha: "x" });
    expect(post).toHaveBeenCalledWith(
      "/admin/autenticacao/2fa",
      { codigo: "123456" },
      { headers: { Authorization: "Bearer step-1" } },
    );
    expect(post).toHaveBeenCalledWith("/admin/autenticacao/2fa/configurar", undefined, {
      headers: { Authorization: "Bearer step-2" },
    });
    expect(get).toHaveBeenCalledWith("/admin/autenticacao/eu");
  });

  it("assinatura monta a rota por empresa", async () => {
    await adminAssinatura.estenderTrial("guid-1", { dias: 7 });
    expect(post).toHaveBeenCalledWith("/admin/empresas/guid-1/assinatura/estender-trial", { dias: 7 });
  });

  it("financeiro repassa filtros e ids", async () => {
    await adminFinanceiro.listarCobrancas({ emAtraso: true, pagina: 2 });
    await adminFinanceiro.estornarCobranca(9, { motivo: "erro" });
    expect(get).toHaveBeenCalledWith("/admin/cobrancas", { params: { emAtraso: true, pagina: 2 } });
    expect(post).toHaveBeenCalledWith("/admin/cobrancas/9/estornar", { motivo: "erro" });
  });

  it("painel e prospecção usam os verbos corretos", async () => {
    await adminPainel.obterEmpresa("guid-2");
    await adminProspeccao.atualizar(5, { nome: "Acme" });
    await adminProspeccao.alterarStatus(5, { status: 3 });
    expect(get).toHaveBeenCalledWith("/admin/empresas/guid-2");
    expect(put).toHaveBeenCalledWith("/admin/prospeccao/5", { nome: "Acme" });
    expect(put).toHaveBeenCalledWith("/admin/prospeccao/5/status", { status: 3 });
  });
});
