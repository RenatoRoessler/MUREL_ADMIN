import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ resumo: vi.fn() }));
vi.mock("@/hooks/admin/useDados", () => ({ useResumoProspeccao: mocks.resumo }));

import { renderWithTheme } from "@/test/render";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";
import { GrupoProspects } from "./GrupoProspects";
import type { AcoesItem } from "./ItemProspect";
import { ListaVazia } from "./ListaVazia";
import { ProximaAcao } from "./ProximaAcao";

const hoje = new Date(2026, 11, 27, 10, 0);

const base: Prospect = {
  prospectId: 7,
  nome: "Pátio Bela Rua",
  cnpj: null,
  contatoNome: "Marcos",
  email: null,
  telefone: "19995607089",
  cidade: "Indaiatuba",
  uf: "SP",
  observacao: "Rua Sete, 10",
  status: 2,
  statusDescricao: "Em contato",
  empresaId: null,
  empresaGuid: null,
  empresaRazaoSocial: null,
  adminNome: "Everton Oliveira",
  dataCriacao: "2026-11-05T12:13:22",
  dataAlteracao: null,
  dataUltimaInteracao: "2026-12-21T09:03:58",
  interacoes: null,
  responsavelId: 1,
  responsavelGuid: "d3129dec-711a-424e-82c2-0111e23bbe4a",
  responsavelNome: "Everton Oliveira",
  minhaCarteira: false,
  grupo: 4,
  proximaAcao: 5,
  proximaAcaoDescricao: "Retornar contato",
  proximaAcaoData: "2026-12-25",
  proximaAcaoHora: null,
  tentativas: 0,
  respondeu: true,
  motivo: null,
  motivoDescricao: null,
  vagas: null,
  sistemaAtual: null,
  decisor: null,
  maiorProblema: null,
  dataInicioTeste: null,
  diasRestantesTeste: null,
  entradasUltimos7Dias: null,
  ultimaEntrada: null,
  diasSemEntrada: null,
  usoParado: null,
  usoDescricao: null,
};

const acoes = (): AcoesItem => ({
  onFicha: vi.fn(),
  onAdicionar: vi.fn(),
  onWhatsApp: vi.fn(),
  onLigar: vi.fn(),
  onResultado: vi.fn(),
});

const secao = (itens: Prospect[]) => ({ chave: "4", titulo: "Atrasados", total: 12, itens });

describe("ProximaAcao", () => {
  it("destaca o atraso e mostra o último contato", () => {
    renderWithTheme(<ProximaAcao prospect={base} hoje={hoje} />);
    expect(screen.getByText("Em contato")).toBeInTheDocument();
    expect(screen.getByText("Retornar contato")).toBeInTheDocument();
    expect(screen.getByText("Atrasado há 2 dias")).toBeInTheDocument();
    expect(screen.getByText("Último contato há 6 dias")).toBeInTheDocument();
  });

  it("aguardando retorno vira 'Verificar …'", () => {
    renderWithTheme(
      <ProximaAcao
        prospect={{ ...base, proximaAcaoDescricao: "Aguardando retorno", proximaAcaoData: "2026-12-28" }}
        hoje={hoje}
      />,
    );
    expect(screen.getByText("Verificar amanhã")).toBeInTheDocument();
  });

  it("em teste mostra o uso e os dias restantes no lugar do último contato", () => {
    renderWithTheme(
      <ProximaAcao
        prospect={{
          ...base,
          status: STATUS_PROSPECT.EmTeste,
          usoDescricao: "Sem registros há 4 dias",
          usoParado: true,
          diasRestantesTeste: 152,
        }}
        hoje={hoje}
      />,
    );
    expect(screen.getByText("Sem registros há 4 dias")).toBeInTheDocument();
    expect(screen.getByText("Faltam 152 dias de teste")).toBeInTheDocument();
    expect(screen.queryByText(/Último contato/)).not.toBeInTheDocument();
  });

  it("novo não mostra último contato; perdido mostra o motivo", () => {
    const { unmount } = renderWithTheme(
      <ProximaAcao prospect={{ ...base, status: 1, proximaAcaoDescricao: null, proximaAcaoData: null }} hoje={hoje} />,
    );
    expect(screen.queryByText(/Último contato/)).not.toBeInTheDocument();
    unmount();
    renderWithTheme(
      <ProximaAcao
        prospect={{ ...base, status: 5, proximaAcaoDescricao: null, motivoDescricao: "Preço" }}
        hoje={hoje}
      />,
    );
    expect(screen.getByText("Preço")).toBeInTheDocument();
  });
});

describe("GrupoProspects / ItemProspect", () => {
  it("mostra o título com o total do servidor e os dados do prospect", () => {
    renderWithTheme(<GrupoProspects secao={secao([base])} acoes={acoes()} mostrarCarteira />);
    expect(screen.getByRole("heading", { name: /Atrasados\s*12/ })).toBeInTheDocument();
    expect(screen.getByText("(19) 99560-7089")).toBeInTheDocument();
    expect(screen.getByText("Indaiatuba/SP")).toBeInTheDocument();
    expect(screen.getByText("Carteira: Everton Oliveira")).toBeInTheDocument();
    const mapa = screen.getByRole("link", { name: "Rua Sete, 10, abrir no Google Maps" });
    expect(mapa).toHaveAttribute("target", "_blank");
    expect(mapa).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("esconde a carteira quando a lista já está filtrada por ela", () => {
    renderWithTheme(<GrupoProspects secao={secao([base])} acoes={acoes()} mostrarCarteira={false} />);
    expect(screen.queryByText(/Carteira:/)).not.toBeInTheDocument();
  });

  it("prospect ativo com carteira: WhatsApp, Ligar e Registrar resultado", async () => {
    const a = acoes();
    renderWithTheme(<GrupoProspects secao={secao([base])} acoes={a} mostrarCarteira />);
    await userEvent.click(screen.getByRole("button", { name: "WhatsApp" }));
    await userEvent.click(screen.getByRole("button", { name: "Ligar" }));
    await userEvent.click(screen.getByRole("button", { name: "Registrar resultado" }));
    expect(a.onWhatsApp).toHaveBeenCalledWith(base);
    expect(a.onLigar).toHaveBeenCalledWith(base);
    expect(a.onResultado).toHaveBeenCalledWith(base);
  });

  it("novo sem responsável: só 'Adicionar na minha carteira'", async () => {
    const a = acoes();
    const disponivel = { ...base, status: 1, responsavelGuid: null, responsavelNome: null } as Prospect;
    renderWithTheme(<GrupoProspects secao={secao([disponivel])} acoes={a} mostrarCarteira />);
    expect(screen.queryByRole("button", { name: "WhatsApp" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Adicionar na minha carteira" }));
    expect(a.onAdicionar).toHaveBeenCalledWith(disponivel);
  });

  it("perdido: só 'Ver ficha'; o nome também abre a ficha", async () => {
    const a = acoes();
    const perdido = { ...base, status: 5 } as Prospect;
    renderWithTheme(<GrupoProspects secao={secao([perdido])} acoes={a} mostrarCarteira />);
    expect(screen.queryByRole("button", { name: "Registrar resultado" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ver ficha" }));
    await userEvent.click(screen.getByRole("button", { name: "Pátio Bela Rua" }));
    expect(a.onFicha).toHaveBeenCalledTimes(2);
  });
});

describe("ListaVazia", () => {
  const props = { onTrocarAba: vi.fn(), onLimpar: vi.fn(), onVerDisponiveis: vi.fn() };
  beforeEach(() => {
    mocks.resumo.mockReset().mockReturnValue({ data: undefined });
  });

  it("sem filtros, explica que os prospects aparecem conforme os contatos", () => {
    renderWithTheme(<ListaVazia status={6} filtros={{}} {...props} />);
    expect(screen.getByText("Nenhum prospect em “Em Teste”")).toBeInTheDocument();
    expect(mocks.resumo).toHaveBeenCalledWith({}, false);
  });

  it("em Novos com carteira escolhida, oferece 'Ver disponíveis'", async () => {
    renderWithTheme(<ListaVazia status={1} filtros={{ responsavelGuid: "g" }} {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Ver disponíveis" }));
    expect(props.onVerDisponiveis).toHaveBeenCalled();
  });

  it("com busca, aponta o outro status onde há resultado", async () => {
    mocks.resumo.mockReturnValue({
      data: [
        { status: 1, descricao: "Novo", quantidade: 4 },
        { status: 2, descricao: "Em contato", quantidade: 0 },
        { status: 5, descricao: "Perdido", quantidade: 2 },
        { status: 4, descricao: "Convertido", quantidade: 9 },
      ],
    });
    renderWithTheme(<ListaVazia status={2} filtros={{ busca: "park" }} {...props} />);
    expect(screen.getByText("Nenhum resultado em “Em Contato”")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Convertidos/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Perdidos (2)" }));
    expect(props.onTrocarAba).toHaveBeenCalledWith(5);
    await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(props.onLimpar).toHaveBeenCalled();
  });

  it("com busca e nenhum outro status, sugere outra cidade ou nome", () => {
    mocks.resumo.mockReturnValue({ data: [{ status: 1, descricao: "Novo", quantidade: 0 }] });
    renderWithTheme(<ListaVazia status={2} filtros={{ uf: "SP" }} {...props} />);
    expect(screen.getByText("Tente outra cidade ou outro nome.")).toBeInTheDocument();
  });
});
