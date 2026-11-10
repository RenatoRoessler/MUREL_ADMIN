import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  params: new URLSearchParams(),
  login: vi.fn(),
  primeiroAcesso: vi.fn(),
  definirSenha: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
  useSearchParams: () => mocks.params,
  usePathname: () => "/primeiro-acesso/definir-senha",
}));
vi.mock("@/services/admin", () => ({
  adminAutenticacao: {
    login: mocks.login,
    primeiroAcesso: mocks.primeiroAcesso,
    definirSenha: mocks.definirSenha,
  },
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { clearTokens, getStep } from "@/lib/auth";
import { renderWithTheme } from "@/test/render";
import { DefinirSenhaForm } from "./DefinirSenhaForm";
import { LoginForm } from "./LoginForm";
import { PrimeiroAcessoForm } from "./PrimeiroAcessoForm";

const baseLogin = {
  authenticated: true,
  message: "",
  requiresTwoFactor: false,
  requiresTwoFactorSetup: false,
  stepToken: null,
  accessToken: null,
  refreshToken: null,
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  refreshExpiresAt: null,
  admin: null,
};

beforeEach(() => {
  for (const fn of [mocks.push, mocks.replace, mocks.login, mocks.primeiroAcesso, mocks.definirSenha]) fn.mockReset();
  mocks.params = new URLSearchParams();
  clearTokens();
});

describe("LoginForm", () => {
  it("valida e-mail e senha antes de chamar a API", async () => {
    renderWithTheme(<LoginForm />);
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(screen.getByText("Informe a senha.")).toBeInTheDocument();
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it("conta sem 2FA segue para a configuração", async () => {
    mocks.login.mockResolvedValue({ ...baseLogin, requiresTwoFactorSetup: true, stepToken: "step" });
    renderWithTheme(<LoginForm />);

    await userEvent.type(screen.getByLabelText("E-mail"), "  a@b.com ");
    await userEvent.type(screen.getByLabelText("Senha"), "segredo");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/login/2fa/configurar"));
    expect(mocks.login).toHaveBeenCalledWith({ email: "a@b.com", senha: "segredo" });
    expect(getStep()?.kind).toBe("setup");
  });

  it("mostra o erro da API sem revelar mais que isso", async () => {
    mocks.login.mockRejectedValue(new ApiError("unauthorized", "E-mail ou senha inválidos."));
    renderWithTheme(<LoginForm />);

    await userEvent.type(screen.getByLabelText("E-mail"), "a@b.com");
    await userEvent.type(screen.getByLabelText("Senha"), "errada");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha inválidos.");
  });

  it("avisa quando a verificação expirou", () => {
    mocks.params = new URLSearchParams("aviso=etapa-expirada");
    renderWithTheme(<LoginForm />);
    expect(screen.getByRole("status")).toHaveTextContent("Sua verificação expirou");
  });

  it("oferece o primeiro acesso", () => {
    renderWithTheme(<LoginForm />);
    expect(screen.getByRole("link", { name: "Primeiro acesso" })).toHaveAttribute("href", "/primeiro-acesso");
  });
});

describe("PrimeiroAcessoForm", () => {
  it("responde do mesmo jeito para qualquer e-mail (não revela cadastros)", async () => {
    mocks.primeiroAcesso.mockResolvedValue(undefined);
    renderWithTheme(<PrimeiroAcessoForm />);

    await userEvent.type(screen.getByLabelText("E-mail"), "alguem@murel.com.br");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Se este e-mail estiver cadastrado");
    expect(mocks.primeiroAcesso).toHaveBeenCalledWith({ email: "alguem@murel.com.br" });
  });

  it("e-mail inválido não chama a API", async () => {
    renderWithTheme(<PrimeiroAcessoForm />);
    await userEvent.type(screen.getByLabelText("E-mail"), "abc");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(screen.getByText("Informe um e-mail válido.")).toBeInTheDocument();
    expect(mocks.primeiroAcesso).not.toHaveBeenCalled();
  });
});

describe("DefinirSenhaForm", () => {
  function renderizar() {
    return renderWithTheme(
      <ToastProvider>
        <DefinirSenhaForm />
      </ToastProvider>,
    );
  }

  it("sem token mostra link inválido e caminho para pedir outro", () => {
    renderizar();
    expect(screen.getByRole("alert")).toHaveTextContent("Não encontramos um link de ativação válido");
    expect(screen.getByRole("link", { name: "Pedir novo link" })).toHaveAttribute("href", "/primeiro-acesso");
  });

  it("usa o token da URL e envia a nova senha", async () => {
    mocks.params = new URLSearchParams("token=abc123");
    mocks.definirSenha.mockResolvedValue(undefined);
    renderizar();

    await userEvent.type(screen.getByLabelText("Nova senha"), "Abcdef1!");
    await userEvent.type(screen.getByLabelText("Confirme a senha"), "Abcdef1!");
    await userEvent.click(screen.getByRole("button", { name: "Definir senha" }));

    await waitFor(() => expect(mocks.definirSenha).toHaveBeenCalledWith({ token: "abc123", novaSenha: "Abcdef1!" }));
    expect(mocks.replace).toHaveBeenCalledWith("/login");
  });

  it("mostra o checklist de regras e o que falta", async () => {
    mocks.params = new URLSearchParams("token=abc");
    renderizar();

    await userEvent.type(screen.getByLabelText("Nova senha"), "abc");
    await userEvent.type(screen.getByLabelText("Confirme a senha"), "abc");
    await userEvent.click(screen.getByRole("button", { name: "Definir senha" }));

    expect(screen.getByRole("list", { name: "Regras da senha" })).toBeInTheDocument();
    expect(screen.getByText(/Falta:/)).toBeInTheDocument();
    expect(mocks.definirSenha).not.toHaveBeenCalled();
  });

  it("recusa confirmação diferente", async () => {
    mocks.params = new URLSearchParams("token=abc");
    renderizar();

    await userEvent.type(screen.getByLabelText("Nova senha"), "Abcdef1!");
    await userEvent.type(screen.getByLabelText("Confirme a senha"), "Outra1!aa");
    await userEvent.click(screen.getByRole("button", { name: "Definir senha" }));

    expect(screen.getByText("As senhas não conferem.")).toBeInTheDocument();
    expect(mocks.definirSenha).not.toHaveBeenCalled();
  });

  it("link expirado: mostra o erro da API e mantém o formulário", async () => {
    mocks.params = new URLSearchParams("token=velho");
    mocks.definirSenha.mockRejectedValue(new ApiError("validation", "Link expirado."));
    renderizar();

    await userEvent.type(screen.getByLabelText("Nova senha"), "Abcdef1!");
    await userEvent.type(screen.getByLabelText("Confirme a senha"), "Abcdef1!");
    await userEvent.click(screen.getByRole("button", { name: "Definir senha" }));

    expect(await screen.findByText("Link expirado.")).toBeInTheDocument();
    expect(screen.getByLabelText("Nova senha")).toHaveValue("Abcdef1!");
  });
});
