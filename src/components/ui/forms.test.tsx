import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import { Button } from "./Button";
import { CheckboxField } from "./CheckboxField";
import { SelectField } from "./SelectField";
import { TextField } from "./TextField";

describe("Button", () => {
  it("dispara o clique quando habilitado", async () => {
    const onClick = vi.fn();
    renderWithTheme(<Button onClick={onClick}>Salvar</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("em loading desabilita o clique e marca aria-busy", async () => {
    const onClick = vi.fn();
    renderWithTheme(
      <Button loading onClick={onClick}>
        Salvar
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("usa type=button por padrão para não enviar formulários sem querer", () => {
    renderWithTheme(<Button>Ok</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });
});

describe("TextField", () => {
  it("liga rótulo, dica e erro ao campo", () => {
    renderWithTheme(<TextField label="E-mail" hint="Use o e-mail corporativo" error="E-mail inválido" />);
    const input = screen.getByLabelText("E-mail");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy.split(" ")[0])).toHaveTextContent("Use o e-mail corporativo");
    expect(document.getElementById(describedBy.split(" ")[1])).toHaveTextContent("E-mail inválido");
  });

  it("sem erro nem dica não declara aria-invalid nem aria-describedby", () => {
    renderWithTheme(<TextField label="Nome" />);
    const input = screen.getByLabelText("Nome");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });
});

describe("SelectField e CheckboxField", () => {
  it("selecionam por rótulo", async () => {
    renderWithTheme(
      <>
        <SelectField label="Método" defaultValue="1">
          <option value="1">Pix</option>
          <option value="3">Boleto</option>
        </SelectField>
        <CheckboxField label="Somente inadimplentes" />
      </>,
    );
    await userEvent.selectOptions(screen.getByLabelText("Método"), "3");
    expect(screen.getByLabelText("Método")).toHaveValue("3");
    await userEvent.click(screen.getByLabelText("Somente inadimplentes"));
    expect(screen.getByLabelText("Somente inadimplentes")).toBeChecked();
  });
});
