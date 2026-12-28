import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ localidades: vi.fn(), responsaveis: vi.fn() }));

vi.mock("@/hooks/admin/useDados", () => ({
  useLocalidadesProspeccao: mocks.localidades,
  useResponsaveisProspeccao: mocks.responsaveis,
}));

import { renderWithTheme } from "@/test/render";
import { AbasStatus } from "./AbasStatus";
import { FiltrosProspeccao, type FiltrosAtuais } from "./FiltrosProspeccao";
import { PlacarProspeccao } from "./PlacarProspeccao";

const guidEu = "a41f79ee-658b-4f99-aa98-28be41814bf3";
const guidEverton = "d3129dec-711a-424e-82c2-0111e23bbe4a";

beforeEach(() => {
  mocks.responsaveis.mockReturnValue({
    data: [
      { adminGuid: guidEu, nome: "Renato Roessler", logado: true },
      { adminGuid: guidEverton, nome: "Everton Oliveira", logado: false },
    ],
  });
  mocks.localidades.mockImplementation((filtros: { uf?: string }) => ({
    data: filtros.uf
      ? { total: 12, itens: [{ uf: "SP", cidade: "Indaiatuba", quantidade: 6 }, { uf: "SP", cidade: "Campinas", quantidade: 1 }] }
      : { total: 12, itens: [{ uf: "SP", cidade: null, quantidade: 12 }] },
  }));
});

describe("PlacarProspeccao", () => {
  it("mostra os seis status com a quantidade, formatada", () => {
    renderWithTheme(
      <PlacarProspeccao
        resumo={[
          { status: 1, descricao: "Novo", quantidade: 9667 },
          { status: 2, descricao: "Em contato", quantidade: 12 },
          { status: 6, descricao: "Em teste", quantidade: 0 },
          { status: 5, descricao: "Perdido", quantidade: 6 },
          { status: 7, descricao: "Não existe", quantidade: 0 },
          { status: 4, descricao: "Convertido", quantidade: 0 },
        ]}
      />,
    );
    const placar = screen.getByLabelText("Prospects por status");
    expect(placar).toHaveTextContent("Novos9.667");
    expect(placar).toHaveTextContent("Em Contato12");
    expect(placar).toHaveTextContent("Convertidos0");
  });

  it("enquanto carrega mostra traço", () => {
    renderWithTheme(<PlacarProspeccao resumo={undefined} />);
    expect(screen.getByLabelText("Prospects por status")).toHaveTextContent("Novos—");
  });
});

describe("AbasStatus", () => {
  it("tem cinco abas (Convertidos fica só no placar) e marca a ativa", () => {
    renderWithTheme(<AbasStatus ativa={2} onChange={() => {}} />);
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.queryByRole("tab", { name: "Convertidos" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Em Contato" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Novos" })).toHaveAttribute("tabindex", "-1");
  });

  it("clique e setas trocam de aba", async () => {
    const onChange = vi.fn();
    renderWithTheme(<AbasStatus ativa={2} onChange={onChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "Perdidos" }));
    expect(onChange).toHaveBeenLastCalledWith(5);

    screen.getByRole("tab", { name: "Em Contato" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(6);
    await userEvent.keyboard("{Home}");
    expect(onChange).toHaveBeenLastCalledWith(1);
  });
});

describe("FiltrosProspeccao", () => {
  const base: FiltrosAtuais = { status: 2 };
  const render = (filtros: FiltrosAtuais = base, onChange = vi.fn(), onPegarLote = vi.fn()) => {
    renderWithTheme(
      <FiltrosProspeccao filtros={filtros} onChange={onChange} loteLabel="Pegar próximos 10" onPegarLote={onPegarLote} />,
    );
    return { onChange, onPegarLote };
  };

  it("estado lista só o que tem cadastro, com nome e quantidade; cidade fica desabilitada sem estado", () => {
    render();
    expect(screen.getByRole("option", { name: "São Paulo (12)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Todos os estados (12)" })).toBeInTheDocument();
    expect(screen.getByLabelText("Cidade")).toBeDisabled();
  });

  it("com estado escolhido, as cidades aparecem com a quantidade", () => {
    render({ ...base, uf: "SP" });
    expect(screen.getByLabelText("Cidade")).toBeEnabled();
    expect(screen.getByRole("option", { name: "Indaiatuba (6)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Todas as cidades (12)" })).toBeInTheDocument();
  });

  it("trocar o estado limpa a cidade e volta à página 1", async () => {
    const { onChange } = render();
    await userEvent.selectOptions(screen.getByLabelText("Estado"), "SP");
    expect(onChange).toHaveBeenCalledWith({ uf: "SP", cidade: null, pagina: 1 });
  });

  it("carteira: minha primeiro e as de outras pessoas", async () => {
    const { onChange } = render();
    expect(screen.getByRole("option", { name: "Minha carteira" })).toHaveValue(guidEu);
    await userEvent.selectOptions(screen.getByLabelText("Carteira"), "Carteira de Everton Oliveira");
    expect(onChange).toHaveBeenCalledWith({ responsavelGuid: guidEverton, pagina: 1 });
  });

  it("busca espera o debounce antes de ir para a URL", async () => {
    const { onChange } = render();
    await userEvent.type(screen.getByLabelText("Buscar"), "park");
    expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ busca: "park" }));
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith({ busca: "park", pagina: 1 }));
  });

  it("'Pegar próximos' aparece em Novos e dispara a ação", async () => {
    const { onPegarLote } = render({ status: 1 });
    await userEvent.click(screen.getByRole("button", { name: "Pegar próximos 10" }));
    expect(onPegarLote).toHaveBeenCalled();
  });

  it("'Pegar próximos' fica oculto em outras abas e com carteira filtrada", () => {
    render({ status: 2 });
    expect(screen.queryByRole("button", { name: /Pegar próximos/ })).not.toBeInTheDocument();
  });

  it("'Pegar próximos' fica oculto em Novos quando há carteira escolhida", () => {
    render({ status: 1, responsavelGuid: guidEu });
    expect(screen.queryByRole("button", { name: /Pegar próximos/ })).not.toBeInTheDocument();
  });
});
