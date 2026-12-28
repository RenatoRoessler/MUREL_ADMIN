import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  filtros: {} as Record<string, unknown>,
  atualizar: vi.fn(),
  consulta: vi.fn(),
  adicionar: vi.fn(),
  lote: vi.fn(),
}));

vi.mock("@/hooks/useUrlFilters", () => ({
  useUrlFilters: () => ({ filtros: mocks.filtros, atualizar: mocks.atualizar, limpar: vi.fn() }),
}));
vi.mock("@/hooks/useSession", () => ({ useSession: () => ({ admin: { adminGuid: "eu", nome: "Renato Roessler" } }) }));
vi.mock("@/hooks/admin/useDados", () => ({
  useProspect: () => ({ isError: false, data: undefined }),
  useProspects: mocks.consulta,
  useResumoProspeccao: () => ({ data: [{ status: 1, descricao: "Novo", quantidade: 9667 }] }),
  useOpcoesProspeccao: () => ({ data: { tamanhoLote: 10 } }),
  useResponsaveisProspeccao: () => ({ data: [{ adminGuid: "eu", nome: "Renato", logado: true }] }),
  useLocalidadesProspeccao: () => ({ data: { total: 0, itens: [] } }),
}));
vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesProspect: () => ({
    adicionarNaCarteira: { mutateAsync: mocks.adicionar },
    pegarLote: { mutateAsync: mocks.lote, isPending: false },
    registrarResultado: { mutateAsync: vi.fn(), isPending: false },
    salvarQualificacao: { mutateAsync: vi.fn(), isPending: false },
    criar: { mutateAsync: vi.fn(), isPending: false },
  }),
}));
vi.mock("./FormProspect", () => ({ FormProspect: () => null }));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { renderWithTheme } from "@/test/render";
import type { Prospect } from "@/types/admin";
import { ProspeccaoView } from "./ProspeccaoView";

const disponivel = {
  prospectId: 5,
  nome: "Garagem Nova",
  telefone: null,
  cidade: "Indaiatuba",
  uf: "SP",
  observacao: null,
  status: 1,
  responsavelGuid: null,
  responsavelNome: null,
  grupo: 3,
  proximaAcaoDescricao: null,
  proximaAcaoData: null,
  proximaAcaoHora: null,
  dataUltimaInteracao: null,
  motivoDescricao: null,
  usoDescricao: null,
  diasRestantesTeste: null,
} as unknown as Prospect;

const pagina = (items: Prospect[]) => ({
  isPending: false,
  isError: false,
  data: {
    items,
    page: 1,
    pageSize: 20,
    totalRecords: items.length,
    totalPages: 1,
    grupos: items.length ? [{ grupo: 3, descricao: "Disponíveis", quantidade: 9667 }] : [],
  },
});

const renderiza = () =>
  renderWithTheme(
    <ToastProvider>
      <ProspeccaoView />
    </ToastProvider>,
  );

beforeEach(() => {
  mocks.filtros = { status: 1, pagina: 1, tamanhoPagina: 20 };
  mocks.atualizar.mockReset();
  mocks.adicionar.mockReset().mockResolvedValue({});
  mocks.lote.mockReset();
  mocks.consulta.mockReset().mockReturnValue(pagina([disponivel]));
});

describe("ProspeccaoView", () => {
  it("mostra o placar, os grupos do servidor e o botão de lote em Novos", () => {
    renderiza();
    expect(screen.getByLabelText("Prospects por status")).toHaveTextContent("Novos9.667");
    expect(screen.getByRole("heading", { name: /Disponíveis\s*9\.667/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pegar próximos 10" })).toBeInTheDocument();
  });

  it("consulta a lista com a aba e os filtros da URL", () => {
    mocks.filtros = { status: 2, uf: "SP", cidade: "Campinas", responsavelGuid: "eu", pagina: 3, tamanhoPagina: 20 };
    renderiza();
    expect(mocks.consulta).toHaveBeenCalledWith({
      status: 2,
      busca: undefined,
      uf: "SP",
      cidade: "Campinas",
      responsavelGuid: "eu",
      pagina: 3,
      tamanhoPagina: 20,
    });
  });

  it("adicionar na carteira chama a API e avisa", async () => {
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Adicionar na minha carteira" }));
    expect(mocks.adicionar).toHaveBeenCalledWith(5);
    expect(await screen.findByText("Garagem Nova entrou na sua carteira.")).toBeInTheDocument();
  });

  it("erro ao adicionar mostra a mensagem do servidor", async () => {
    mocks.adicionar.mockRejectedValue(new Error("Prospect já está em uma carteira."));
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Adicionar na minha carteira" }));
    expect(await screen.findByText("Prospect já está em uma carteira.")).toBeInTheDocument();
  });

  it("pegar próximos envia só busca, UF e cidade e conta quantos entraram", async () => {
    mocks.filtros = { status: 1, busca: "park", uf: "SP", cidade: "Campinas", pagina: 1, tamanhoPagina: 20 };
    mocks.lote.mockResolvedValue([{ prospectId: 1 }, { prospectId: 2 }, { prospectId: 3 }]);
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Pegar próximos 10" }));
    expect(mocks.lote).toHaveBeenCalledWith({ busca: "park", uf: "SP", cidade: "Campinas" });
    expect(await screen.findByText("3 prospects entraram na sua carteira.")).toBeInTheDocument();
  });

  it("um só prospect no singular; lote vazio avisa que não há disponíveis", async () => {
    mocks.lote.mockResolvedValueOnce([{ prospectId: 1 }]).mockResolvedValueOnce([]);
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Pegar próximos 10" }));
    expect(await screen.findByText("1 prospect entrou na sua carteira.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Pegar próximos 10" }));
    expect(await screen.findByText("Não há novos prospects com esses filtros.")).toBeInTheDocument();
  });

  it("lista vazia mostra o estado vazio da aba", () => {
    mocks.consulta.mockReturnValue(pagina([]));
    mocks.filtros = { status: 6, pagina: 1, tamanhoPagina: 20 };
    renderiza();
    expect(screen.getByText("Nenhum prospect em “Em Teste”")).toBeInTheDocument();
  });

  it("erro da lista oferece tentar de novo", async () => {
    const refetch = vi.fn();
    mocks.consulta.mockReturnValue({ isPending: false, isError: true, error: new Error("Falhou"), refetch });
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(refetch).toHaveBeenCalled());
  });

  it("clicar no nome pede a ficha pela URL", async () => {
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Garagem Nova" }));
    expect(mocks.atualizar).toHaveBeenCalledWith({ ficha: 5 });
  });
});
