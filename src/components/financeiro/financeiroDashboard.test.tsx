import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useDashboard: vi.fn(),
  useInadimplentes: vi.fn(),
  useRecebimentos: vi.fn(),
  usePrevisao: vi.fn(),
  atualizar: vi.fn(),
  params: new URLSearchParams(),
}));

vi.mock("@/hooks/admin/useDados", () => ({
  useDashboard: mocks.useDashboard,
  useInadimplentes: mocks.useInadimplentes,
  useRecebimentos: mocks.useRecebimentos,
  usePrevisao: mocks.usePrevisao,
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => mocks.params,
  useRouter: () => ({ replace: mocks.atualizar }),
  usePathname: () => "/financeiro/recebimentos",
}));

import { DashboardView } from "@/components/dashboard/DashboardView";
import { DistribuicaoAssinaturas } from "@/components/dashboard/DistribuicaoAssinaturas";
import { ApiError } from "@/lib/api/errors";
import { renderWithTheme } from "@/test/render";
import type { DashboardAdmin } from "@/types/admin";
import { FinanceiroAbas } from "./FinanceiroAbas";
import { GraficoBarras } from "./GraficoBarras";
import { InadimplentesView } from "./InadimplentesView";
import { PrevisaoView } from "./PrevisaoView";
import { RecebimentosView } from "./RecebimentosView";

const dashboard: DashboardAdmin = {
  empresasTotal: 10,
  empresasAtivas: 8,
  empresasNovasNoMes: 2,
  empresasConveniadas: 1,
  assinaturasPorStatus: [
    { status: 1, statusDescricao: "Ativa", quantidade: 6 },
    { status: 999, statusDescricao: "Trial", quantidade: 2 },
  ],
  trialsAtivos: 2,
  trialsVencendoEm3Dias: 1,
  trialsVencendoEm7Dias: 0,
  trialsVencidos: 0,
  assinaturasAtivas: 6,
  cortesias: 1,
  mrr: 1500,
  recebidoNoMes: 800.5,
  quantidadeRecebidaNoMes: 4,
  aReceberNoMes: 700,
  quantidadeAReceberNoMes: 3,
  emAtraso: 300,
  quantidadeEmAtraso: 2,
  empresasInadimplentes: 1,
  cancelamentosNoMes: 0,
  trialsEncerrados: 4,
  convertidasDoTrial: 1,
  taxaConversaoTrial: 25,
};

beforeEach(() => {
  mocks.params = new URLSearchParams();
  mocks.atualizar.mockReset();
});

describe("DashboardView", () => {
  it("mostra os indicadores formatados e leva às listas filtradas", () => {
    mocks.useDashboard.mockReturnValue({ data: dashboard, isPending: false, isError: false, isFetching: false, dataUpdatedAt: Date.now(), refetch: vi.fn() });
    renderWithTheme(<DashboardView />);

    const atraso = screen.getByRole("link", { name: /^Em atraso/ });
    expect(atraso).toHaveAttribute("href", "/cobrancas?emAtraso=true");
    expect(atraso).toHaveTextContent("R$ 300,00");
    expect(screen.getByRole("link", { name: /Vencendo em 3 dias/ })).toHaveAttribute("href", "/trials?vencendoEmDias=3");
    expect(screen.getByText("R$ 1.500,00")).toBeInTheDocument();
    expect(screen.getByText("25,0%")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Receita recorrente/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Atualizado às/)).toBeInTheDocument();
  });

  it("zero aparece como 0, não como vazio", () => {
    mocks.useDashboard.mockReturnValue({
      data: { ...dashboard, trialsVencidos: 0, empresasInadimplentes: 0 },
      isPending: false, isError: false, isFetching: false, dataUpdatedAt: 0, refetch: vi.fn(),
    });
    renderWithTheme(<DashboardView />);
    expect(screen.getByRole("link", { name: /Trials vencidos/ })).toHaveTextContent("0");
    expect(screen.queryByText(/Atualizado às/)).not.toBeInTheDocument();
  });

  it("erro oferece tentar de novo", async () => {
    const refetch = vi.fn();
    mocks.useDashboard.mockReturnValue({ isPending: false, isError: true, error: new ApiError("server"), isFetching: false, dataUpdatedAt: 0, refetch });
    renderWithTheme(<DashboardView />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("o botão Atualizar refaz a consulta", async () => {
    const refetch = vi.fn();
    mocks.useDashboard.mockReturnValue({ data: dashboard, isPending: false, isError: false, isFetching: false, dataUpdatedAt: Date.now(), refetch });
    renderWithTheme(<DashboardView />);
    await userEvent.click(screen.getByRole("button", { name: "Atualizar" }));
    expect(refetch).toHaveBeenCalled();
  });
});

describe("DistribuicaoAssinaturas", () => {
  it("legenda com quantidade e percentual, e barra descrita para leitores de tela", () => {
    renderWithTheme(<DistribuicaoAssinaturas itens={dashboard.assinaturasPorStatus} />);
    const legenda = screen.getByRole("list", { name: "Assinaturas por situação" });
    expect(within(legenda).getByText(/Ativa:/)).toHaveTextContent("Ativa: 6 (75%)");
    expect(within(legenda).getByText(/Trial:/)).toHaveTextContent("Trial: 2 (25%)");
    expect(screen.getByRole("img", { name: /Ativa 6, Trial 2/ })).toBeInTheDocument();
  });

  it("sem assinaturas mostra estado vazio", () => {
    renderWithTheme(<DistribuicaoAssinaturas itens={[]} />);
    expect(screen.getByText("Sem assinaturas")).toBeInTheDocument();
  });
});

describe("GraficoBarras", () => {
  it("descreve a série em texto e mostra o valor de cada barra", () => {
    renderWithTheme(
      <GraficoBarras
        titulo="Recebimentos"
        pontos={[
          { rotulo: "out", valor: 100, quantidade: 1 },
          { rotulo: "nov", valor: 0, quantidade: 0 },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: /Recebimentos: out R\$ 100,00; nov R\$ 0,00/ })).toBeInTheDocument();
    expect(screen.getByText("out")).toBeInTheDocument();
  });

  it("sem pontos não desenha nada", () => {
    const { container } = renderWithTheme(<GraficoBarras titulo="x" pontos={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("InadimplentesView", () => {
  it("ordena pelo maior valor e liga à empresa e às cobranças em atraso", () => {
    mocks.useInadimplentes.mockReturnValue({
      isPending: false,
      isError: false,
      data: [
        { empresaGuid: "a", razaoSocial: "Pequena", valorEmAtraso: 50, quantidadeEmAtraso: 1 },
        { empresaGuid: "b", razaoSocial: "Grande", valorEmAtraso: 900, quantidadeEmAtraso: 3 },
      ],
    });
    renderWithTheme(<InadimplentesView />);
    const linhas = screen.getAllByRole("row").slice(1);
    expect(linhas[0]).toHaveTextContent("Grande");
    expect(linhas[0]).toHaveTextContent("R$ 900,00");
    expect(within(linhas[0]).getByRole("link", { name: "Ver cobranças em atraso" })).toHaveAttribute(
      "href",
      "/cobrancas?empresaGuid=b&emAtraso=true",
    );
  });

  it("sem inadimplentes mostra estado vazio", () => {
    mocks.useInadimplentes.mockReturnValue({ isPending: false, isError: false, data: [] });
    renderWithTheme(<InadimplentesView />);
    expect(screen.getByText("Nenhuma empresa inadimplente")).toBeInTheDocument();
  });
});

describe("RecebimentosView e PrevisaoView", () => {
  it("recebimentos: total, quantidade e ticket médio, com gráfico e tabela", () => {
    mocks.useRecebimentos.mockReturnValue({
      isPending: false,
      isError: false,
      data: { de: "", ate: "", agrupamento: "mes", total: 300, quantidade: 3, periodos: [{ periodo: "2026-10", total: 300, quantidade: 3 }] },
    });
    renderWithTheme(<RecebimentosView />);
    expect(screen.getByText("Total recebido").parentElement).toHaveTextContent("R$ 300,00");
    expect(screen.getByText("Ticket médio").parentElement).toHaveTextContent("R$ 100,00");
    expect(screen.getByRole("img", { name: /2026-10 R\$ 300,00/ })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Recebimentos por período" })).toBeInTheDocument();
  });

  it("recebimentos sem dados: ticket médio vira traço e a tabela explica", () => {
    mocks.useRecebimentos.mockReturnValue({
      isPending: false,
      isError: false,
      data: { de: "", ate: "", agrupamento: "mes", total: 0, quantidade: 0, periodos: [] },
    });
    renderWithTheme(<RecebimentosView />);
    expect(screen.getByText("Ticket médio").parentElement).toHaveTextContent("—");
    expect(screen.getByText("Nenhum recebimento no período")).toBeInTheDocument();
  });

  it("recebimentos: período invertido mostra erro junto ao campo", () => {
    mocks.params = new URLSearchParams("de=2026-11-10&ate=2026-11-01");
    mocks.useRecebimentos.mockReturnValue({ isPending: false, isError: false, data: undefined });
    renderWithTheme(<RecebimentosView />);
    expect(screen.getByText("O fim do período deve ser depois do início.")).toBeInTheDocument();
  });

  it("previsão: cartões, seletor de meses e tabela", async () => {
    mocks.usePrevisao.mockReturnValue({
      isPending: false,
      isError: false,
      data: { emAtraso: 120, quantidadeEmAtraso: 2, totalPrevisto: 900, meses: [{ mes: "dez", total: 900 }] },
    });
    renderWithTheme(<PrevisaoView />);
    expect(screen.getByRole("link", { name: /Em atraso/ })).toHaveAttribute("href", "/financeiro/inadimplentes");
    expect(screen.getByText("Total previsto").parentElement).toHaveTextContent("R$ 900,00");
    expect(screen.getByLabelText("Meses à frente")).toHaveValue("6");

    await userEvent.selectOptions(screen.getByLabelText("Meses à frente"), "3");
    expect(mocks.atualizar).toHaveBeenCalledWith("/financeiro/recebimentos?meses=3");
  });

  it("erro de leitura oferece tentar de novo", () => {
    mocks.usePrevisao.mockReturnValue({ isPending: false, isError: true, error: new ApiError("server"), refetch: vi.fn() });
    renderWithTheme(<PrevisaoView />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("FinanceiroAbas", () => {
  it("marca a aba da rota atual", () => {
    renderWithTheme(<FinanceiroAbas />);
    expect(screen.getByRole("link", { name: "Recebimentos" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Previsão" })).not.toHaveAttribute("aria-current");
  });
});
