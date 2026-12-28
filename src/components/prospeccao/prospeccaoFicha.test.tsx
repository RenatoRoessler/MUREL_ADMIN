import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  criar: vi.fn(),
  qualificacao: vi.fn(),
  prospect: vi.fn(),
}));

vi.mock("@/hooks/admin/useDados", () => ({
  useProspect: mocks.prospect,
  useOpcoesProspeccao: () => ({
    data: { status: [{ id: 2, descricao: "Em contato", resultados: [1, 2] }, { id: 5, descricao: "Perdido", resultados: [3] }, { id: 4, descricao: "Convertido", resultados: [] }] },
  }),
}));
vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesProspect: () => ({
    criar: { mutateAsync: mocks.criar, isPending: false },
    salvarQualificacao: { mutateAsync: mocks.qualificacao, isPending: false },
  }),
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { renderWithTheme } from "@/test/render";
import type { Prospect } from "@/types/admin";
import { FichaProspectDrawer } from "./FichaProspectDrawer";
import { FormProspect } from "./FormProspect";

const comTema = (ui: React.ReactElement) => renderWithTheme(<ToastProvider>{ui}</ToastProvider>);

describe("FormProspect (novo prospect)", () => {
  const abre = (onClose = vi.fn(), onCriado = vi.fn()) => {
    comTema(<FormProspect open onClose={onClose} onCriado={onCriado} />);
    return { onClose, onCriado };
  };
  const preenche = async () => {
    await userEvent.type(screen.getByLabelText("Empresa"), "Garagem Nova");
    await userEvent.type(screen.getByLabelText("WhatsApp"), "(19) 99560-7089");
    await userEvent.type(screen.getByLabelText("Endereço (opcional)"), "Rua Sete, 10");
    await userEvent.type(screen.getByLabelText("Cidade"), "Indaiatuba");
    await userEvent.selectOptions(screen.getByLabelText("Estado"), "São Paulo");
  };

  beforeEach(() => {
    mocks.criar.mockReset().mockResolvedValue({});
  });

  it("envia telefone só com dígitos, endereço em observação e fecha avisando a tela", async () => {
    const { onClose, onCriado } = abre();
    await preenche();
    await userEvent.click(screen.getByRole("button", { name: "Salvar prospect" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.criar).toHaveBeenCalledWith({
      nome: "Garagem Nova",
      telefone: "19995607089",
      observacao: "Rua Sete, 10",
      cidade: "Indaiatuba",
      uf: "SP",
    });
    expect(onCriado).toHaveBeenCalled();
    expect(await screen.findByText("Prospect salvo na sua carteira.")).toBeInTheDocument();
  });

  it("campos obrigatórios mostram erro junto ao campo e nada é enviado", async () => {
    abre();
    await userEvent.click(screen.getByRole("button", { name: "Salvar prospect" }));
    expect(screen.getByText("Informe o nome.")).toBeInTheDocument();
    expect(screen.getByText("Informe o WhatsApp com DDD.")).toBeInTheDocument();
    expect(screen.getByText("Informe a cidade.")).toBeInTheDocument();
    expect(screen.getByText("Escolha o estado.")).toBeInTheDocument();
    expect(mocks.criar).not.toHaveBeenCalled();
  });

  it("telefone repetido aparece no campo, com o formulário preservado", async () => {
    mocks.criar.mockRejectedValue(new ApiError("validation", "Telefone já cadastrado em Pátio Bela Rua."));
    const { onClose } = abre();
    await preenche();
    await userEvent.click(screen.getByRole("button", { name: "Salvar prospect" }));
    expect(await screen.findByText("Telefone já cadastrado em Pátio Bela Rua.")).toBeInTheDocument();
    expect(screen.getByLabelText("Empresa")).toHaveValue("Garagem Nova");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("outro erro do servidor vai para o aviso", async () => {
    mocks.criar.mockRejectedValue(new ApiError("server"));
    abre();
    await preenche();
    await userEvent.click(screen.getByRole("button", { name: "Salvar prospect" }));
    expect(await screen.findByText("Erro no servidor. Tente novamente em instantes.")).toBeInTheDocument();
  });
});

const prospect = {
  prospectId: 7,
  nome: "Pátio Bela Rua",
  contatoNome: "Marcos",
  telefone: "19995607089",
  cidade: "Indaiatuba",
  uf: "SP",
  observacao: "Rua Sete, 10",
  status: 2,
  responsavelGuid: "g",
  responsavelNome: "Everton Oliveira",
  proximaAcaoDescricao: "Retornar contato",
  proximaAcaoData: "2026-12-30",
  proximaAcaoHora: null,
  dataUltimaInteracao: "2026-12-21T09:03:58",
  motivoDescricao: null,
  usoDescricao: null,
  diasRestantesTeste: null,
  vagas: "45",
  sistemaAtual: "Caderno",
  decisor: null,
  maiorProblema: null,
  interacoes: [
    {
      prospectInteracaoId: 34,
      adminNome: "Everton Oliveira",
      resultado: 1,
      resultadoDescricao: "Aguardando retorno",
      canal: 1,
      canalDescricao: "WhatsApp",
      motivo: null,
      motivoDescricao: null,
      anotacao: "Quer ver o caixa",
      data: "2026-12-21T09:03:58",
    },
    {
      prospectInteracaoId: 1,
      adminNome: "Everton Oliveira",
      resultado: null,
      resultadoDescricao: null,
      canal: null,
      canalDescricao: null,
      motivo: null,
      motivoDescricao: null,
      anotacao: "Enviei mensagem via whatsApp",
      data: "2026-11-09T08:58:17",
    },
  ],
} as unknown as Prospect;

describe("FichaProspectDrawer", () => {
  const acoes = () => ({ onWhatsApp: vi.fn(), onLigar: vi.fn(), onResultado: vi.fn() });
  const abre = (a = acoes(), onClose = vi.fn()) => {
    comTema(<FichaProspectDrawer prospectId={7} onClose={onClose} acoes={a} />);
    return { a, onClose };
  };

  beforeEach(() => {
    mocks.qualificacao.mockReset().mockResolvedValue({});
    mocks.prospect.mockReset().mockReturnValue({ isError: false, data: prospect });
  });

  it("mostra dados, qualificação, objeções e histórico", () => {
    abre();
    const ficha = screen.getByRole("dialog", { name: "Pátio Bela Rua" });
    expect(within(ficha).getByText("(19) 99560-7089")).toBeInTheDocument();
    expect(within(ficha).getByRole("link", { name: "Rua Sete, 10" })).toHaveAttribute("target", "_blank");
    expect(within(ficha).getByLabelText("Quantas vagas?")).toHaveValue("45");
    expect(within(ficha).getByText("Já tenho sistema")).toBeInTheDocument();
    expect(within(ficha).getByText("Aguardando retorno")).toBeInTheDocument();
    expect(within(ficha).getByText(/Enviei mensagem via whatsApp/)).toBeInTheDocument();
  });

  it("histórico na ordem do servidor (mais recente primeiro)", () => {
    abre();
    const itens = within(screen.getByRole("region", { name: "Histórico" })).getAllByRole("listitem");
    expect(itens[0]).toHaveTextContent("Aguardando retorno");
    expect(itens[0]).toHaveTextContent("WhatsApp. Quer ver o caixa");
    expect(itens[1]).toHaveTextContent("Enviei mensagem via whatsApp");
  });

  it("atalhos de contato e registrar resultado chamam a tela", async () => {
    const { a } = abre();
    await userEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
    await userEvent.click(screen.getByRole("button", { name: "Ligar" }));
    await userEvent.click(screen.getByRole("button", { name: "Registrar resultado" }));
    expect(a.onWhatsApp).toHaveBeenCalledWith(prospect);
    expect(a.onLigar).toHaveBeenCalledWith(prospect);
    expect(a.onResultado).toHaveBeenCalledWith(prospect);
  });

  it("convertido não oferece contato nem resultado", () => {
    mocks.prospect.mockReturnValue({ isError: false, data: { ...prospect, status: 4 } });
    abre();
    expect(screen.queryByRole("button", { name: "WhatsApp" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Registrar resultado" })).not.toBeInTheDocument();
  });

  it("salva as quatro respostas; campo vazio vira null (apaga)", async () => {
    abre();
    await userEvent.type(screen.getByLabelText("Quem decide?"), "Marcos (dono)");
    await userEvent.clear(screen.getByLabelText("O que usa hoje?"));
    await userEvent.click(screen.getByRole("button", { name: "Salvar respostas" }));
    await waitFor(() =>
      expect(mocks.qualificacao).toHaveBeenCalledWith({
        prospectId: 7,
        body: { vagas: "45", sistemaAtual: null, decisor: "Marcos (dono)", maiorProblema: null },
      }),
    );
    expect(await screen.findByText("Respostas salvas.")).toBeInTheDocument();
  });

  it("Fechar e Esc fecham a ficha", async () => {
    const { onClose } = abre();
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("erro ao carregar oferece tentar de novo", async () => {
    const refetch = vi.fn();
    mocks.prospect.mockReturnValue({ isError: true, error: new Error("Falhou"), refetch });
    abre();
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(refetch).toHaveBeenCalled();
  });
});
