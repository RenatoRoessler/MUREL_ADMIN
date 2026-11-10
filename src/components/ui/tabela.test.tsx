import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import { DataTable, type Column } from "./DataTable";
import { Pagination } from "./Pagination";

type Linha = { id: number; nome: string; valor: string };

const colunas: Column<Linha>[] = [
  { key: "nome", header: "Nome", cell: (linha) => linha.nome },
  { key: "valor", header: "Valor", cell: (linha) => linha.valor, align: "right" },
];

describe("DataTable", () => {
  it("renderiza cabeçalho semântico e as linhas", () => {
    renderWithTheme(
      <DataTable
        caption="Empresas"
        columns={colunas}
        rows={[{ id: 1, nome: "Acme", valor: "R$ 10,00" }]}
        getRowKey={(linha) => linha.id}
      />,
    );
    expect(screen.getByRole("table", { name: "Empresas" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Nome" })).toHaveAttribute("scope", "col");
    expect(screen.getByRole("cell", { name: "Acme" })).toBeInTheDocument();
  });

  it("sem linhas mostra o estado vazio padrão ou o informado", () => {
    const { rerender } = renderWithTheme(
      <DataTable caption="X" columns={colunas} rows={[]} getRowKey={(linha) => linha.id} />,
    );
    expect(screen.getByText("Nenhum registro encontrado")).toBeInTheDocument();

    rerender(
      <DataTable
        caption="X"
        columns={colunas}
        rows={[]}
        getRowKey={(linha) => linha.id}
        empty={<p>Sem empresas neste filtro</p>}
      />,
    );
    expect(screen.getByText("Sem empresas neste filtro")).toBeInTheDocument();
  });

  it("em loading mostra esqueleto e não o vazio", () => {
    renderWithTheme(<DataTable caption="X" columns={colunas} rows={[]} getRowKey={(linha) => linha.id} loading />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Nenhum registro encontrado")).not.toBeInTheDocument();
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(6);
  });
});

describe("Pagination", () => {
  it("mostra a faixa e o total, e navega entre páginas", async () => {
    const onPageChange = vi.fn();
    renderWithTheme(
      <Pagination page={2} pageSize={10} totalRecords={25} totalPages={3} onPageChange={onPageChange} />,
    );
    expect(screen.getByText("11–20 de 25 registros")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  it("desabilita Anterior na primeira e Próxima na última página", () => {
    const { rerender } = renderWithTheme(
      <Pagination page={1} pageSize={10} totalRecords={25} totalPages={3} onPageChange={() => {}} />,
    );
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();

    rerender(<Pagination page={3} pageSize={10} totalRecords={25} totalPages={3} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
  });

  it("lista vazia mostra 0–0 de 0", () => {
    renderWithTheme(<Pagination page={1} pageSize={10} totalRecords={0} totalPages={0} onPageChange={() => {}} />);
    expect(screen.getByText("0–0 de 0 registros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
  });

  it("troca o tamanho da página quando oferecido", async () => {
    const onPageSizeChange = vi.fn();
    renderWithTheme(
      <Pagination
        page={1}
        pageSize={10}
        totalRecords={100}
        totalPages={10}
        onPageChange={() => {}}
        onPageSizeChange={onPageSizeChange}
      />,
    );
    await userEvent.selectOptions(screen.getByLabelText(/Por página/), "50");
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });
});
