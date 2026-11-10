import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import { ConfirmDialog } from "./ConfirmDialog";
import { Modal } from "./Modal";

describe("Modal", () => {
  it("move o foco para dentro, fecha com Esc e devolve o foco ao disparador", async () => {
    const onClose = vi.fn();
    const { rerender } = renderWithTheme(
      <>
        <button type="button">abrir</button>
        <Modal open={false} title="Título" onClose={onClose}>
          <button type="button">dentro</button>
        </Modal>
      </>,
    );
    const abrir = screen.getByRole("button", { name: "abrir" });
    abrir.focus();

    rerender(
      <>
        <button type="button">abrir</button>
        <Modal open title="Título" onClose={onClose}>
          <button type="button">dentro</button>
        </Modal>
      </>,
    );
    expect(screen.getByRole("dialog", { name: "Título" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "dentro" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <>
        <button type="button">abrir</button>
        <Modal open={false} title="Título" onClose={onClose}>
          <button type="button">dentro</button>
        </Modal>
      </>,
    );
    expect(abrir).toHaveFocus();
  });

  it("mantém o Tab preso dentro do diálogo", async () => {
    renderWithTheme(
      <Modal open title="Título" onClose={() => {}}>
        <button type="button">primeiro</button>
        <button type="button">segundo</button>
      </Modal>,
    );
    expect(screen.getByRole("button", { name: "primeiro" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "segundo" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "primeiro" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "segundo" })).toHaveFocus();
  });
});

describe("ConfirmDialog", () => {
  it("confirma sem motivo quando não é pedido", async () => {
    const onConfirm = vi.fn();
    renderWithTheme(<ConfirmDialog open title="Reativar" onConfirm={onConfirm} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onConfirm).toHaveBeenCalledWith(undefined);
  });

  it("exige o motivo quando obrigatório", async () => {
    const onConfirm = vi.fn();
    renderWithTheme(
      <ConfirmDialog open title="Cancelar" motivo="obrigatorio" onConfirm={onConfirm} onCancel={() => {}} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("Informe o motivo.")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Motivo"), "  pedido do cliente  ");
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onConfirm).toHaveBeenCalledWith("pedido do cliente");
  });

  it("motivo opcional vazio vira undefined", async () => {
    const onConfirm = vi.fn();
    renderWithTheme(<ConfirmDialog open title="X" motivo="opcional" onConfirm={onConfirm} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onConfirm).toHaveBeenCalledWith(undefined);
  });

  it("em loading bloqueia confirmar, cancelar e Esc (sem duplo envio)", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    renderWithTheme(<ConfirmDialog open title="X" loading onConfirm={onConfirm} onCancel={onCancel} />);
    expect(screen.getByRole("button", { name: /Aguarde/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(onCancel).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("não renderiza nada fechado e limpa o motivo ao reabrir", async () => {
    const { rerender } = renderWithTheme(
      <ConfirmDialog open title="X" motivo="opcional" onConfirm={() => {}} onCancel={() => {}} />,
    );
    await userEvent.type(screen.getByLabelText("Motivo (opcional)"), "abc");
    rerender(<ConfirmDialog open={false} title="X" motivo="opcional" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<ConfirmDialog open title="X" motivo="opcional" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByLabelText("Motivo (opcional)")).toHaveValue("");
  });
});
