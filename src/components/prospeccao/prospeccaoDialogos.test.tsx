import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ registrar: vi.fn(), abrir: vi.fn() }));

vi.mock("@/hooks/useSession", () => ({ useSession: () => ({ admin: { nome: "Renato Roessler" } }) }));
vi.mock("@/hooks/admin/useDados", () => ({
  useOpcoesProspeccao: () => ({
    isError: false,
    data: {
      tamanhoLote: 10,
      maximoTentativas: 3,
      diasPausa: 90,
      diasTeste: 180,
      diasUsoParado: 3,
      status: [
        { id: 1, descricao: "Novo", resultados: [1, 2, 3, 4, 5, 6, 9, 10, 11] },
        { id: 2, descricao: "Em contato", resultados: [1, 2, 3, 4, 5, 6, 9, 10, 11] },
        { id: 6, descricao: "Em teste", resultados: [1, 2, 3, 7, 8, 9, 11] },
        { id: 7, descricao: "Não existe", resultados: [12] },
      ],
      resultados: [
        { id: 1, descricao: "Aguardando retorno", diasPadrao: 1 },
        { id: 2, descricao: "Não respondeu", diasPadrao: 3 },
        { id: 3, descricao: "Falar depois", diasPadrao: 7 },
        { id: 4, descricao: "Tem interesse", diasPadrao: 1 },
        { id: 5, descricao: "Visita marcada", diasPadrao: 1 },
        { id: 6, descricao: "Começou o teste", diasPadrao: 7 },
        { id: 7, descricao: "Acompanhamento feito", diasPadrao: 7 },
        { id: 8, descricao: "Virou cliente", diasPadrao: null },
        { id: 9, descricao: "Sem interesse", diasPadrao: null },
        { id: 10, descricao: "Número errado", diasPadrao: 1 },
        { id: 11, descricao: "Local não existe", diasPadrao: null },
        { id: 12, descricao: "Reabrir prospect", diasPadrao: 0 },
      ],
      canais: [
        { id: 1, descricao: "WhatsApp" },
        { id: 2, descricao: "Ligação" },
      ],
      motivosPerda: [
        { id: 1, descricao: "Já usa outro sistema" },
        { id: 3, descricao: "Preço" },
      ],
      motivosNaoExiste: [{ id: 11, descricao: "Fechou definitivamente" }],
    },
  }),
}));
vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesProspect: () => ({ registrarResultado: { mutateAsync: mocks.registrar, isPending: false } }),
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { isoEmDias } from "@/lib/prospeccao";
import { renderWithTheme } from "@/test/render";
import type { Prospect } from "@/types/admin";
import { MensagemWhatsAppDialog } from "./MensagemWhatsAppDialog";
import { RegistrarResultadoDialog } from "./RegistrarResultadoDialog";

const comTema = (ui: React.ReactElement) => renderWithTheme(<ToastProvider>{ui}</ToastProvider>);

const prospect = {
  prospectId: 7,
  nome: "Pátio Bela Rua",
  contatoNome: "Marcos",
  telefone: "19995607089",
  cidade: "Indaiatuba",
  uf: "SP",
  status: 2,
  tentativas: 0,
  respondeu: false,
  proximaAcaoDescricao: "Retornar contato",
  dataUltimaInteracao: "2026-12-21T09:03:58",
} as unknown as Prospect;

beforeEach(() => {
  mocks.registrar.mockReset().mockResolvedValue({});
  mocks.abrir.mockReset();
  vi.stubGlobal("open", mocks.abrir);
});

describe("MensagemWhatsAppDialog", () => {
  it("sugere o modelo pela situação, com o nome de quem envia", () => {
    comTema(<MensagemWhatsAppDialog prospect={prospect} onClose={() => {}} onEnviada={() => {}} />);
    expect(screen.getByRole("button", { name: "Retorno" })).toHaveAttribute("aria-pressed", "true");
    expect((screen.getByLabelText("Mensagem") as HTMLTextAreaElement).value).toContain("É Renato, da Murel.");
  });

  it("trocar o modelo refaz o texto", async () => {
    comTema(<MensagemWhatsAppDialog prospect={prospect} onClose={() => {}} onEnviada={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Primeiro contato" }));
    expect((screen.getByLabelText("Mensagem") as HTMLTextAreaElement).value).toContain("Estamos apresentando em Indaiatuba");
  });

  it("abre o WhatsApp com o texto editado e segue para o resultado", async () => {
    const onEnviada = vi.fn();
    comTema(<MensagemWhatsAppDialog prospect={prospect} onClose={() => {}} onEnviada={onEnviada} />);
    const area = screen.getByLabelText("Mensagem");
    await userEvent.clear(area);
    await userEvent.type(area, "Oi!");
    await userEvent.click(screen.getByRole("button", { name: "Abrir WhatsApp" }));
    expect(mocks.abrir).toHaveBeenCalledWith("https://wa.me/5519995607089?text=Oi!", "_blank", "noopener,noreferrer");
    expect(onEnviada).toHaveBeenCalledWith(prospect);
  });

  it("sem telefone com DDD não abre nada e explica", async () => {
    const onEnviada = vi.fn();
    comTema(
      <MensagemWhatsAppDialog prospect={{ ...prospect, telefone: null }} onClose={() => {}} onEnviada={onEnviada} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir WhatsApp" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("telefone com DDD");
    expect(mocks.abrir).not.toHaveBeenCalled();
    expect(onEnviada).not.toHaveBeenCalled();
  });
});

describe("RegistrarResultadoDialog", () => {
  const abre = (p: Prospect = prospect, extra = {}, onClose = vi.fn()) => {
    comTema(<RegistrarResultadoDialog prospect={p} onClose={onClose} {...extra} />);
    return onClose;
  };
  const botao = (nome: string) => screen.getByRole("button", { name: nome });

  it("lista só os resultados válidos para o status", () => {
    abre();
    expect(botao("Aguardando retorno")).toBeInTheDocument();
    expect(botao("Local não existe")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Virou cliente" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reabrir prospect" })).not.toBeInTheDocument();
  });

  it("não existe: só reabrir, com o título certo", () => {
    abre({ ...prospect, status: 7 } as Prospect);
    expect(screen.getByRole("dialog", { name: "Reabrir este prospect?" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Reabrir prospect/ })).toHaveLength(1);
  });

  it("sem escolher resultado, barra o envio", async () => {
    abre();
    await userEvent.click(botao("Salvar resultado"));
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha o resultado do contato.");
    expect(mocks.registrar).not.toHaveBeenCalled();
  });

  it("aguardando retorno: canal e prazo padrão pré-preenchidos", async () => {
    const onClose = abre(prospect, { canal: 1, resultadoInicial: 1 });
    expect(botao("Aguardando retorno")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Verificar resposta em")).toHaveValue(isoEmDias(1));
    await userEvent.click(botao("Salvar resultado"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.registrar).toHaveBeenCalledWith({
      prospectId: 7,
      body: { resultado: 1, canal: 1, data: isoEmDias(1), hora: null, motivo: null, anotacao: null },
    });
  });

  it("visita marcada envia dia e horário", async () => {
    abre();
    await userEvent.click(botao("Visita marcada"));
    await userEvent.clear(screen.getByLabelText("Horário"));
    await userEvent.type(screen.getByLabelText("Horário"), "14:30");
    await userEvent.type(screen.getByLabelText("Anotação (opcional)"), "prefere à tarde");
    await userEvent.click(botao("Salvar resultado"));
    await waitFor(() => expect(mocks.registrar).toHaveBeenCalled());
    expect(mocks.registrar.mock.calls[0][0].body).toMatchObject({
      resultado: 5,
      data: isoEmDias(1),
      hora: "14:30",
      anotacao: "prefere à tarde",
    });
  });

  it("sem interesse exige o motivo e mostra os motivos de perda", async () => {
    abre();
    await userEvent.click(botao("Sem interesse"));
    await userEvent.click(botao("Salvar resultado"));
    expect(screen.getByText("Escolha o motivo para encerrar.")).toBeInTheDocument();
    expect(mocks.registrar).not.toHaveBeenCalled();
    await userEvent.selectOptions(screen.getByLabelText("Motivo"), "Preço");
    await userEvent.click(botao("Salvar resultado"));
    await waitFor(() => expect(mocks.registrar).toHaveBeenCalled());
    expect(mocks.registrar.mock.calls[0][0].body).toMatchObject({ resultado: 9, motivo: 3, data: null });
  });

  it("local não existe usa os motivos próprios", async () => {
    abre();
    await userEvent.click(botao("Local não existe"));
    expect(screen.getByRole("option", { name: "Fechou definitivamente" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Preço" })).not.toBeInTheDocument();
  });

  it("3ª tentativa sem resposta avisa a pausa e não manda data", async () => {
    abre({ ...prospect, tentativas: 2 } as Prospect);
    await userEvent.click(botao("Não respondeu"));
    expect(screen.getByText("3ª tentativa sem resposta. Sai da fila e volta em 90 dias.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Tentar de novo em")).not.toBeInTheDocument();
    await userEvent.click(botao("Salvar resultado"));
    await waitFor(() => expect(mocks.registrar).toHaveBeenCalled());
    expect(mocks.registrar.mock.calls[0][0].body).toMatchObject({ resultado: 2, data: null });
  });

  it("depois de 'aguardando retorno', 'não respondeu' não conta tentativa nova", async () => {
    abre({ ...prospect, tentativas: 2, proximaAcaoDescricao: "Aguardando retorno" } as Prospect);
    await userEvent.click(botao("Não respondeu"));
    expect(screen.getByLabelText("Tentar de novo em")).toHaveValue(isoEmDias(3));
  });

  it("data no passado é barrada", async () => {
    abre();
    await userEvent.click(botao("Falar depois"));
    const data = screen.getByLabelText("Retornar em");
    await userEvent.clear(data);
    await userEvent.type(data, isoEmDias(-1));
    await userEvent.click(botao("Salvar resultado"));
    expect(screen.getByText("Escolha uma data de hoje em diante.")).toBeInTheDocument();
    expect(mocks.registrar).not.toHaveBeenCalled();
  });

  it("avisa a próxima ação ao salvar", async () => {
    mocks.registrar.mockResolvedValue({ proximaAcaoDescricao: "Retornar contato", proximaAcaoData: isoEmDias(7), proximaAcaoHora: null });
    abre();
    await userEvent.click(botao("Falar depois"));
    await userEvent.click(botao("Salvar resultado"));
    expect(await screen.findByText(/Salvo\. Próxima ação: retornar contato,/)).toBeInTheDocument();
  });

  it("virou cliente avisa que o cadastro passa para Empresas", async () => {
    abre({ ...prospect, status: 6 } as Prospect);
    await userEvent.click(botao("Virou cliente"));
    expect(screen.getByText("O prospect vira cliente e passa para Empresas.")).toBeInTheDocument();
    await userEvent.click(botao("Salvar resultado"));
    expect(await screen.findByText("Pátio Bela Rua agora é cliente e foi para Empresas.")).toBeInTheDocument();
  });

  it("erro do servidor fica no toast e o diálogo continua aberto", async () => {
    mocks.registrar.mockRejectedValue(new Error("x"));
    const onClose = abre();
    await userEvent.click(botao("Falar depois"));
    await userEvent.click(botao("Salvar resultado"));
    expect(await screen.findByText("Ocorreu um erro inesperado.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
