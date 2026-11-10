import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import { CopiarBotao } from "./CopiarBotao";
import { ToastProvider } from "./ToastProvider";

describe("CopiarBotao", () => {
  it("copia o texto e confirma por toast", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderWithTheme(
      <ToastProvider>
        <CopiarBotao texto="a@b.com" descricao="e-mail de Ana" />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Copiar e-mail de Ana" }));
    expect(writeText).toHaveBeenCalledWith("a@b.com");
    expect(await screen.findByText("e-mail de Ana copiado.")).toBeInTheDocument();
  });

  it("avisa quando a cópia falha", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("negado")) },
      configurable: true,
    });
    renderWithTheme(
      <ToastProvider>
        <CopiarBotao texto="x" descricao="celular" />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível copiar");
  });
});
