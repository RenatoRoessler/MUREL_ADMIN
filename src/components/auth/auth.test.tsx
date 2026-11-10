import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

const { toCanvas } = vi.hoisted(() => ({ toCanvas: vi.fn().mockResolvedValue(undefined) }));
vi.mock("qrcode", () => ({ default: { toCanvas } }));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { renderWithTheme } from "@/test/render";
import { AuthCard } from "./AuthCard";
import { CodigoInput } from "./CodigoInput";
import { QrCodeSetup } from "./QrCodeSetup";

function ComEstado({ erro }: { erro?: string }) {
  const [valor, setValor] = useState("");
  return <CodigoInput value={valor} onChange={setValor} error={erro} />;
}

describe("CodigoInput", () => {
  it("aceita só dígitos, no máximo 6, e declara os atributos de código de uso único", async () => {
    renderWithTheme(<ComEstado />);
    const campo = screen.getByLabelText("Código do app autenticador");
    expect(campo).toHaveAttribute("inputmode", "numeric");
    expect(campo).toHaveAttribute("autocomplete", "one-time-code");

    await userEvent.type(campo, "12a3-45 678");
    expect(campo).toHaveValue("123456");
  });

  it("mostra o erro ligado ao campo", () => {
    renderWithTheme(<ComEstado erro="O código tem 6 dígitos." />);
    expect(screen.getByLabelText("Código do app autenticador")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("O código tem 6 dígitos.")).toBeInTheDocument();
  });
});

describe("QrCodeSetup", () => {
  it("desenha o QR no navegador e mostra a chave em blocos de 4", () => {
    renderWithTheme(
      <ToastProvider>
        <QrCodeSetup otpAuthUri="otpauth://totp/x?secret=ABCDEFGH" segredo="ABCDEFGHIJKL" />
      </ToastProvider>,
    );
    expect(toCanvas).toHaveBeenCalledWith(expect.anything(), "otpauth://totp/x?secret=ABCDEFGH", expect.any(Object));
    expect(screen.getByLabelText("Chave manual")).toHaveTextContent("ABCD EFGH IJKL");
    expect(screen.getByRole("img", { name: /QR code/ })).toBeInTheDocument();
  });

  it("copia o segredo sem espaços", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderWithTheme(
      <ToastProvider>
        <QrCodeSetup otpAuthUri="otpauth://x" segredo="ABCDEFGHIJKL" />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copiar chave" }));
    expect(writeText).toHaveBeenCalledWith("ABCDEFGHIJKL");
    expect(await screen.findByText("Chave copiada.")).toBeInTheDocument();
  });
});

describe("AuthCard", () => {
  it("mostra marca, título e conteúdo", () => {
    renderWithTheme(
      <AuthCard title="Entrar" subtitle="Acesso restrito">
        <p>corpo</p>
      </AuthCard>,
    );
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.getByText("Acesso restrito")).toBeInTheDocument();
    expect(screen.getByText("corpo")).toBeInTheDocument();
  });
});
