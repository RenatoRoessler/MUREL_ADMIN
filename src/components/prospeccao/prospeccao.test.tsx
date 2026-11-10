import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  criar: vi.fn(),
  atualizar: vi.fn(),
  alterarStatus: vi.fn(),
  registrarInteracao: vi.fn(),
}));

vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesProspect: () => ({
    criar: { mutateAsync: mocks.criar },
    atualizar: { mutateAsync: mocks.atualizar },
    alterarStatus: { mutateAsync: mocks.alterarStatus },
    registrarInteracao: { mutateAsync: mocks.registrarInteracao },
  }),
}));
vi.mock("@/hooks/admin/useDados", () => ({
  useEmpresa: () => ({ isPending: false, data: { nomeFantasia: "Central Park", razaoSocial: "Central" } }),
  useEmpresas: () => ({ isFetching: false, data: { items: [] } }),
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { renderWithTheme } from "@/test/render";
import type { Prospect } from "@/types/admin";
import { FormProspect } from "./FormProspect";
import { InteracaoForm } from "./InteracaoForm";
import { LinhaDoTempo } from "./LinhaDoTempo";
import { ListaProspects } from "./ListaProspects";
import { MudarEtapaDialog } from "./MudarEtapaDialog";
import { QuadroProspects } from "./QuadroProspects";

const comTema = (ui: React.ReactElement) => renderWithTheme(<ToastProvider>{ui}</ToastProvider>);

// Formato observado na API real.
const prospect: Prospect = {
  prospectId: 7,
  nome: "Park Sul",
  cnpj: "58168871000107",
  contatoNome: "Marcos",
  email: null,
  telefone: "1932892110",
  cidade: "Campinas",
  uf: "SP",
  observacao: null,
  status: 1,
  statusDescricao: "Novo",
  empresaId: null,
  empresaGuid: null,
  empresaRazaoSocial: null,
  adminNome: "Everton",
  dataCriacao: "2026-11-08T10:00:00",
  dataAlteracao: null,
  dataUltimaInteracao: null,
  interacoes: null,
};

beforeEach(() => {
  for (const fn of Object.values(mocks)) fn.mockReset().mockResolvedValue(undefined);
});

describe("ListaProspects e QuadroProspects", () => {
  it("lista mostra dados formatados e 'Nenhuma' sem interações", () => {
    comTema(<ListaProspects prospects={[prospect]} onMudarEtapa={() => {}} />);
    expect(screen.getByRole("link", { name: "Park Sul" })).toHaveAttribute("href", "/prospeccao/7");
    expect(screen.getByText("58.168.871/0001-07")).toBeInTheDocument();
    expect(screen.getByText("(19) 3289-2110")).toBeInTheDocument();
    expect(screen.getByText("Campinas/SP")).toBeInTheDocument();
    expect(screen.getByText("Nenhuma")).toBeInTheDocument();
    expect(screen.getByText("Novo")).toBeInTheDocument();
  });

  it("lista vazia orienta", () => {
    comTema(<ListaProspects prospects={[]} onMudarEtapa={() => {}} />);
    expect(screen.getByText("Nenhum prospect encontrado")).toBeInTheDocument();
  });

  it("quadro agrupa por etapa, conta e permite mudar etapa pelo cartão", async () => {
    const onMudarEtapa = vi.fn();
    comTema(
      <QuadroProspects
        prospects={[prospect, { ...prospect, prospectId: 8, nome: "Outro", status: 3 }]}
        onMudarEtapa={onMudarEtapa}
      />,
    );
    expect(screen.getByRole("region", { name: "Etapa Novo" })).toHaveTextContent("Park Sul");
    expect(screen.getByRole("region", { name: "Etapa Proposta" })).toHaveTextContent("Outro");
    expect(screen.getByText("Novo · 1")).toBeInTheDocument();
    expect(screen.getByText("Convertido · 0")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Mudar etapa de Park Sul" }));
    expect(onMudarEtapa).toHaveBeenCalledWith(prospect);
  });

  it("quadro limita cada coluna e oferece 'Ver todos'", () => {
    const muitos = Array.from({ length: 12 }, (_, i) => ({ ...prospect, prospectId: i + 1, nome: `P${i + 1}` }));
    comTema(<QuadroProspects prospects={muitos} onMudarEtapa={() => {}} />);
    expect(screen.getByRole("link", { name: "Ver todos (12)" })).toHaveAttribute("href", "/prospeccao?status=1");
    expect(screen.queryByRole("link", { name: "P12" })).not.toBeInTheDocument();
  });
});

describe("LinhaDoTempo", () => {
  it("ordena da mais recente para a mais antiga e renderiza como texto", () => {
    const { container } = comTema(
      <LinhaDoTempo
        interacoes={[
          { anotacao: "antiga", data: "2026-11-01T10:00:00" },
          { anotacao: "recente <i>x</i>", data: "2026-11-09T10:00:00", adminNome: "Everton" },
        ]}
      />,
    );
    const itens = screen.getAllByRole("listitem");
    expect(itens[0]).toHaveTextContent("recente <i>x</i>");
    expect(itens[0]).toHaveTextContent("Everton");
    expect(itens[1]).toHaveTextContent("antiga");
    expect(container.querySelector("i")).toBeNull();
  });

  it("sem interações mostra aviso", () => {
    comTema(<LinhaDoTempo interacoes={[]} />);
    expect(screen.getByText("Nenhuma interação registrada.")).toBeInTheDocument();
  });
});

describe("FormProspect", () => {
  it("nome é obrigatório; CNPJ, e-mail e telefone inválidos aparecem junto ao campo", async () => {
    comTema(<FormProspect open onClose={() => {}} />);
    await userEvent.type(screen.getByLabelText("CNPJ (opcional)"), "123");
    await userEvent.type(screen.getByLabelText("E-mail (opcional)"), "abc");
    await userEvent.type(screen.getByLabelText("Telefone com DDD (opcional)"), "12");
    await userEvent.click(screen.getByRole("button", { name: "Criar prospect" }));

    expect(screen.getByText("Informe o nome.")).toBeInTheDocument();
    expect(screen.getByText("CNPJ inválido.")).toBeInTheDocument();
    expect(screen.getByText("E-mail inválido.")).toBeInTheDocument();
    expect(screen.getByText("Informe DDD e número (10 ou 11 dígitos).")).toBeInTheDocument();
    expect(mocks.criar).not.toHaveBeenCalled();
  });

  it("cria com só o nome, enviando nulos nos opcionais", async () => {
    const onClose = vi.fn();
    comTema(<FormProspect open onClose={onClose} />);
    await userEvent.type(screen.getByLabelText("Nome da empresa"), "Park Norte");
    await userEvent.click(screen.getByRole("button", { name: "Criar prospect" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.criar).toHaveBeenCalledWith({
      nome: "Park Norte",
      cnpj: null,
      contatoNome: null,
      email: null,
      telefone: null,
      cidade: null,
      uf: null,
      observacao: null,
    });
  });

  it("edição vem preenchida e envia o id do prospect", async () => {
    comTema(<FormProspect open prospect={prospect} onClose={() => {}} />);
    expect(screen.getByLabelText("Nome da empresa")).toHaveValue("Park Sul");
    expect(screen.getByLabelText("CNPJ (opcional)")).toHaveValue("58.168.871/0001-07");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(mocks.atualizar).toHaveBeenCalled());
    expect(mocks.atualizar.mock.calls[0][0]).toMatchObject({
      prospectId: 7,
      body: { nome: "Park Sul", cnpj: "58168871000107", telefone: "1932892110", uf: "SP" },
    });
  });

  it("erro da API mantém o formulário aberto", async () => {
    mocks.criar.mockRejectedValue(new ApiError("validation", "CNPJ já cadastrado."));
    const onClose = vi.fn();
    comTema(<FormProspect open onClose={onClose} />);
    await userEvent.type(screen.getByLabelText("Nome da empresa"), "Park Norte");
    await userEvent.click(screen.getByRole("button", { name: "Criar prospect" }));
    expect(await screen.findByText("CNPJ já cadastrado.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Nome da empresa")).toHaveValue("Park Norte");
  });
});

describe("MudarEtapaDialog", () => {
  it("Perdido exige o motivo", async () => {
    comTema(<MudarEtapaDialog prospect={prospect} onClose={() => {}} />);
    await userEvent.selectOptions(screen.getByLabelText("Nova etapa"), "5");
    await userEvent.click(screen.getByRole("button", { name: "Atualizar etapa" }));
    expect(screen.getByText("Informe o motivo da perda.")).toBeInTheDocument();
    expect(mocks.alterarStatus).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("Motivo da perda"), "foi para o concorrente");
    await userEvent.click(screen.getByRole("button", { name: "Atualizar etapa" }));
    await waitFor(() => expect(mocks.alterarStatus).toHaveBeenCalled());
    expect(mocks.alterarStatus).toHaveBeenCalledWith({
      prospectId: 7,
      body: { status: 5, empresaGuid: null, anotacao: "foi para o concorrente" },
    });
  });

  it("Convertido exige escolher a empresa", async () => {
    comTema(<MudarEtapaDialog prospect={prospect} onClose={() => {}} />);
    await userEvent.selectOptions(screen.getByLabelText("Nova etapa"), "4");
    expect(screen.getByText("Empresa cliente")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Atualizar etapa" }));
    expect(screen.getByText("Escolha a empresa convertida.")).toBeInTheDocument();
    expect(mocks.alterarStatus).not.toHaveBeenCalled();
  });

  it("etapa comum aceita anotação opcional e não envia empresa", async () => {
    comTema(<MudarEtapaDialog prospect={prospect} onClose={() => {}} />);
    await userEvent.selectOptions(screen.getByLabelText("Nova etapa"), "3");
    await userEvent.click(screen.getByRole("button", { name: "Atualizar etapa" }));
    await waitFor(() => expect(mocks.alterarStatus).toHaveBeenCalled());
    expect(mocks.alterarStatus.mock.calls[0][0].body).toEqual({ status: 3, empresaGuid: null, anotacao: null });
  });

  it("não renderiza sem prospect", () => {
    comTema(<MudarEtapaDialog prospect={null} onClose={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("InteracaoForm", () => {
  it("exige anotação e recusa data futura", async () => {
    comTema(<InteracaoForm prospectId={7} />);
    await userEvent.click(screen.getByRole("button", { name: "Registrar interação" }));
    expect(screen.getByText("Escreva a anotação.")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Anotação"), "Liguei");
    await userEvent.type(screen.getByLabelText("Quando aconteceu"), "2999-01-01T10:00");
    await userEvent.click(screen.getByRole("button", { name: "Registrar interação" }));
    expect(screen.getByText("A data não pode ser no futuro.")).toBeInTheDocument();
    expect(mocks.registrarInteracao).not.toHaveBeenCalled();
  });

  it("registra com data vazia (= agora) e limpa o formulário", async () => {
    comTema(<InteracaoForm prospectId={7} />);
    await userEvent.type(screen.getByLabelText("Anotação"), " Enviei proposta ");
    await userEvent.click(screen.getByRole("button", { name: "Registrar interação" }));

    await waitFor(() => expect(mocks.registrarInteracao).toHaveBeenCalled());
    expect(mocks.registrarInteracao).toHaveBeenCalledWith({ prospectId: 7, body: { anotacao: "Enviei proposta", data: null } });
    await waitFor(() => expect(screen.getByLabelText("Anotação")).toHaveValue(""));
  });
});
