import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useEmpresa: vi.fn(),
  useEmpresas: vi.fn(),
  usePlanos: vi.fn(),
  params: new URLSearchParams(),
}));

vi.mock("@/hooks/admin/useDados", () => ({
  useEmpresa: mocks.useEmpresa,
  useEmpresas: mocks.useEmpresas,
  usePlanos: mocks.usePlanos,
  useCobrancas: () => ({ isPending: false, isError: false, data: { items: [], page: 1, pageSize: 20, totalRecords: 0, totalPages: 0 } }),
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => mocks.params,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/empresas",
}));
vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesAssinatura: () => ({ estenderTrial: {}, alterarPlano: {}, comMotivo: {} }),
  useAcoesCobranca: () => ({}),
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { renderWithTheme } from "@/test/render";
import type { EmpresaDetalhe, EmpresaResumo } from "@/types/admin";
import { FichaEmpresa } from "./FichaEmpresa";
import { FiltrosEmpresas } from "./FiltrosEmpresas";
import { TabelaEmpresas } from "./TabelaEmpresas";

// Formato observado na API real (empresa sem assinatura).
const semAssinatura: EmpresaResumo = {
  empresaId: 1,
  empresaGuid: "a41f79ee-658b-4f99-aa98-28be41814bf3",
  razaoSocial: "Estacionamento Central LTDA",
  nomeFantasia: "Central Park",
  cnpj: "11222333000181",
  tipoEmpresa: 1,
  cidade: "Curitiba",
  estado: "PR",
  ativo: true,
  dataCriacao: "2026-10-01T10:00:00",
  assinaturaId: null,
  statusAssinatura: null,
  statusAssinaturaDescricao: null,
  planoAdesaoId: null,
  plano: null,
  valorContratado: null,
  dataFimTrial: null,
  dataProximaCobranca: null,
  diasParaVencer: null,
  quantidadeEmAtraso: 0,
  valorEmAtraso: 0,
  dataUltimoPagamento: null,
};

const detalhe: EmpresaDetalhe = {
  ...semAssinatura,
  telefone: "41999998888",
  site: null,
  logradouro: "Rua A",
  numero: "10",
  bairro: "Centro",
  cep: "80000000",
  dataInicioAssinatura: null,
  dataCancelamento: null,
  motivoCancelamento: null,
  validadeDuracaoMeses: null,
  administradores: [],
  uso: { usuariosAtivos: 3, mensalistasAtivos: 12, veiculosNoPatio: 5, entradasUltimos30Dias: 240, ultimaEntrada: null },
  historico: [],
  cobrancas: [],
};

beforeEach(() => {
  mocks.params = new URLSearchParams();
  mocks.usePlanos.mockReturnValue({ data: [{ planoAdesaoId: 1, plano: "MENSAL", valorAtual: 69.9, emPromocao: true, ordemExibicao: 1 }] });
});

describe("TabelaEmpresas", () => {
  it("mostra empresa sem assinatura sem campos quebrados", () => {
    renderWithTheme(<TabelaEmpresas empresas={[semAssinatura]} />);
    expect(screen.getByRole("link", { name: "Central Park" })).toHaveAttribute("href", `/empresas/${semAssinatura.empresaGuid}`);
    expect(screen.getByText("11.222.333/0001-81")).toBeInTheDocument();
    expect(screen.getByText("Sem assinatura")).toBeInTheDocument();
    expect(screen.getByText("Curitiba/PR")).toBeInTheDocument();
    expect(screen.getByText("Em dia")).toBeInTheDocument();
  });

  it("destaca inadimplência e vencimento próximo", () => {
    renderWithTheme(
      <TabelaEmpresas
        empresas={[
          { ...semAssinatura, statusAssinatura: 1, diasParaVencer: 3, quantidadeEmAtraso: 2, valorEmAtraso: 300 },
          { ...semAssinatura, empresaGuid: "b", statusAssinatura: 1, diasParaVencer: -2 },
        ]}
      />,
    );
    expect(screen.getByText("2 · R$ 300,00")).toBeInTheDocument();
    expect(screen.getByText("Em 3 d")).toBeInTheDocument();
    expect(screen.getByText("Vencida há 2 d")).toBeInTheDocument();
  });

  it("lista vazia mostra orientação", () => {
    renderWithTheme(<TabelaEmpresas empresas={[]} />);
    expect(screen.getByText("Nenhuma empresa encontrada")).toBeInTheDocument();
  });
});

describe("FiltrosEmpresas", () => {
  it("mudar a situação e os switches repassa o patch (com número real)", async () => {
    const onChange = vi.fn();
    renderWithTheme(<FiltrosEmpresas filtros={{}} onChange={onChange} onLimpar={() => {}} />);

    await userEvent.selectOptions(screen.getByLabelText("Situação"), "999");
    expect(onChange).toHaveBeenCalledWith({ status: 999 });

    await userEvent.click(screen.getByLabelText("Somente inadimplentes"));
    expect(onChange).toHaveBeenCalledWith({ inadimplente: true });

    await userEvent.click(screen.getByLabelText("Incluir conveniadas"));
    expect(onChange).toHaveBeenCalledWith({ incluirConveniadas: true });
  });

  it("oferece os planos vindos da API", () => {
    renderWithTheme(<FiltrosEmpresas filtros={{}} onChange={() => {}} onLimpar={() => {}} />);
    expect(screen.getByRole("option", { name: "MENSAL · R$ 69,90 (promoção)" })).toBeInTheDocument();
  });

  it("a busca só chega à URL depois da pausa na digitação", async () => {
    const onChange = vi.fn();
    renderWithTheme(<FiltrosEmpresas filtros={{}} onChange={onChange} onLimpar={() => {}} />);

    await userEvent.type(screen.getByLabelText("Buscar"), "acme");
    // Logo após digitar, nada foi para a URL (a pausa de 300 ms ainda não passou).
    expect(onChange).not.toHaveBeenCalledWith({ busca: "acme" });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ busca: "acme" }));
    // E uma única vez com o texto completo, não a cada tecla.
    expect(onChange.mock.calls.filter(([patch]) => "busca" in patch)).toHaveLength(1);
  });
});

describe("FichaEmpresa", () => {
  const renderizar = () =>
    renderWithTheme(
      <ToastProvider>
        <FichaEmpresa empresaGuid={semAssinatura.empresaGuid} />
      </ToastProvider>,
    );

  it("mostra a ficha, o uso e só a ação possível sem assinatura", () => {
    mocks.useEmpresa.mockReturnValue({ isPending: false, isError: false, data: detalhe });
    renderizar();

    expect(screen.getByRole("heading", { name: "Central Park" })).toBeInTheDocument();
    expect(screen.getByText("(41) 99999-8888")).toBeInTheDocument();
    expect(screen.getByText("240")).toBeInTheDocument();
    expect(screen.getByText("Sem uso")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Alterar plano" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Estender trial" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver auditoria" })).toHaveAttribute(
      "href",
      `/auditoria?empresaGuid=${semAssinatura.empresaGuid}`,
    );
  });

  it("marca a aba pela URL e mostra estado vazio nas listas sem dados", () => {
    mocks.params = new URLSearchParams("aba=historico");
    mocks.useEmpresa.mockReturnValue({ isPending: false, isError: false, data: detalhe });
    renderizar();

    expect(screen.getByRole("link", { name: "Histórico" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Sem histórico de assinatura")).toBeInTheDocument();
  });

  it("aba inválida cai no resumo", () => {
    mocks.params = new URLSearchParams("aba=xyz");
    mocks.useEmpresa.mockReturnValue({ isPending: false, isError: false, data: detalhe });
    renderizar();
    expect(screen.getByRole("link", { name: "Resumo" })).toHaveAttribute("aria-current", "page");
  });

  it("404 mostra 'não encontrada' com caminho de volta", () => {
    mocks.useEmpresa.mockReturnValue({ isPending: false, isError: true, error: new ApiError("not_found") });
    renderizar();
    expect(screen.getByText("Empresa não encontrada")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar para empresas" })).toHaveAttribute("href", "/empresas");
  });

  it("outros erros oferecem tentar de novo", async () => {
    const refetch = vi.fn();
    mocks.useEmpresa.mockReturnValue({ isPending: false, isError: true, error: new ApiError("server"), refetch });
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(refetch).toHaveBeenCalled();
  });
});
