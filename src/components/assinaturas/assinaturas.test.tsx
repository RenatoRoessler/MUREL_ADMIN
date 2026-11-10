import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  estender: vi.fn(),
  alterar: vi.fn(),
  comMotivo: vi.fn(),
}));

vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesAssinatura: () => ({
    estenderTrial: { mutateAsync: mocks.estender },
    alterarPlano: { mutateAsync: mocks.alterar },
    comMotivo: { mutateAsync: mocks.comMotivo },
  }),
}));
vi.mock("@/hooks/admin/useDados", () => ({
  usePlanos: () => ({
    isPending: false,
    isError: false,
    data: [
      { planoAdesaoId: 1, plano: "TESTE GRATUITO", valorAtual: 0, emPromocao: false, ordemExibicao: 1 },
      { planoAdesaoId: 2, plano: "MENSAL", valorAtual: 69.9, emPromocao: true, ordemExibicao: 2 },
    ],
  }),
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { renderWithTheme } from "@/test/render";
import { AcaoComMotivoDialog } from "./AcaoComMotivoDialog";
import { AlterarPlanoDialog } from "./AlterarPlanoDialog";
import { EstenderTrialDialog } from "./EstenderTrialDialog";
import { MenuAcoesAssinatura } from "./MenuAcoesAssinatura";

const guid = "a41f79ee-658b-4f99-aa98-28be41814bf3";
const comTema = (ui: React.ReactElement) => renderWithTheme(<ToastProvider>{ui}</ToastProvider>);

beforeEach(() => {
  for (const fn of Object.values(mocks)) fn.mockReset().mockResolvedValue(undefined);
});

describe("EstenderTrialDialog", () => {
  const props = { open: true, empresaGuid: guid, nomeEmpresa: "Central Park", dataFimTrial: "2999-01-01T12:00:00Z", onClose: () => {} };

  it("mostra a prévia do novo fim e envia os dias", async () => {
    const onClose = vi.fn();
    comTema(<EstenderTrialDialog {...props} onClose={onClose} />);
    expect(screen.getByText(/Novo fim do trial: 08\/01\/2999/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Estender trial" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.estender).toHaveBeenCalledWith({ dias: 7, motivo: null });
  });

  it("barra valores fora de 1 a 90 antes de enviar", async () => {
    comTema(<EstenderTrialDialog {...props} />);
    const campo = screen.getByLabelText("Dias a somar (1 a 90)");
    await userEvent.clear(campo);
    await userEvent.type(campo, "91");
    await userEvent.click(screen.getByRole("button", { name: "Estender trial" }));
    expect(screen.getByText("Informe de 1 a 90 dias.")).toBeInTheDocument();
    expect(mocks.estender).not.toHaveBeenCalled();
  });
});

describe("AlterarPlanoDialog", () => {
  const props = { open: true, empresaGuid: guid, nomeEmpresa: "Central Park", onClose: () => {} };

  it("exige plano e, com opcionais vazios, envia nulos e informa os padrões", async () => {
    const onClose = vi.fn();
    comTema(<AlterarPlanoDialog {...props} onClose={onClose} />);
    expect(screen.getByText(/Vazio = valor atual do plano/)).toBeInTheDocument();
    expect(screen.getByText(/Vazio = dia seguinte ao fim do trial/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Alterar plano" }));
    expect(screen.getByText("Escolha o plano.")).toBeInTheDocument();
    expect(mocks.alterar).not.toHaveBeenCalled();

    await userEvent.selectOptions(screen.getByLabelText("Plano"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Alterar plano" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.alterar).toHaveBeenCalledWith({
      planoAdesaoId: 2,
      valorContratado: null,
      metodoPagamento: 1,
      primeiroVencimento: null,
      motivo: null,
    });
  });

  it("erro da API não apaga o que foi digitado", async () => {
    mocks.alterar.mockRejectedValue(new ApiError("validation", "Plano indisponível."));
    comTema(<AlterarPlanoDialog {...props} />);
    await userEvent.selectOptions(screen.getByLabelText("Plano"), "1");
    await userEvent.type(screen.getByLabelText("Valor contratado (R$)"), "99,90");
    await userEvent.click(screen.getByRole("button", { name: "Alterar plano" }));

    expect(await screen.findByText("Plano indisponível.")).toBeInTheDocument();
    expect(screen.getByLabelText("Valor contratado (R$)")).toHaveValue("99,90");
    expect(screen.getByLabelText("Plano")).toHaveValue("1");
  });
});

describe("AcaoComMotivoDialog", () => {
  it("bloquear exige motivo e o nome da empresa digitado", async () => {
    const onClose = vi.fn();
    comTema(<AcaoComMotivoDialog acao="bloquear" empresaGuid={guid} nomeEmpresa="Central Park" onClose={onClose} />);

    await userEvent.click(screen.getByRole("button", { name: "Bloquear" }));
    expect(screen.getByText("Digite o nome da empresa para confirmar.")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Digite "Central Park" para confirmar'), "central park");
    await userEvent.click(screen.getByRole("button", { name: "Bloquear" }));
    expect(screen.getByText("Informe o motivo.")).toBeInTheDocument();
    expect(mocks.comMotivo).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("Motivo"), "inadimplência de 3 meses");
    await userEvent.click(screen.getByRole("button", { name: "Bloquear" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.comMotivo).toHaveBeenCalledWith({ acao: "bloquear", motivo: "inadimplência de 3 meses" });
  });

  it("reativar não pede o nome, só o motivo", async () => {
    comTema(<AcaoComMotivoDialog acao="reativar" empresaGuid={guid} nomeEmpresa="Central Park" onClose={() => {}} />);
    expect(screen.queryByLabelText(/Digite/)).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Motivo"), "pagou");
    await userEvent.click(screen.getByRole("button", { name: "Reativar" }));
    await waitFor(() => expect(mocks.comMotivo).toHaveBeenCalledWith({ acao: "reativar", motivo: "pagou" }));
  });
});

describe("MenuAcoesAssinatura", () => {
  const base = { empresaGuid: guid, nomeFantasia: "Central Park", razaoSocial: "Central LTDA", dataFimTrial: null };

  it("trial oferece estender trial; bloqueada só reativar", () => {
    const { unmount } = comTema(<MenuAcoesAssinatura empresa={{ ...base, statusAssinatura: 999 }} />);
    expect(screen.getByRole("button", { name: "Estender trial" })).toBeInTheDocument();
    unmount();

    comTema(<MenuAcoesAssinatura empresa={{ ...base, statusAssinatura: 4 }} />);
    expect(screen.getByRole("button", { name: "Reativar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancelar assinatura" })).not.toBeInTheDocument();
  });

  it("abre o diálogo da ação escolhida", async () => {
    comTema(<MenuAcoesAssinatura empresa={{ ...base, statusAssinatura: 1 }} />);
    await userEvent.click(screen.getByRole("button", { name: "Cancelar assinatura" }));
    expect(screen.getByRole("dialog", { name: "Cancelar assinatura" })).toBeInTheDocument();
  });
});
