import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  lancar: vi.fn(),
  baixar: vi.fn(),
  cancelar: vi.fn(),
  estornar: vi.fn(),
}));

vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesCobranca: () => ({
    lancar: { mutateAsync: mocks.lancar },
    baixar: { mutateAsync: mocks.baixar },
    cancelar: { mutateAsync: mocks.cancelar },
    estornar: { mutateAsync: mocks.estornar },
  }),
}));

import { ToastProvider } from "@/components/ui/ToastProvider";
import { ApiError } from "@/lib/api/errors";
import { renderWithTheme } from "@/test/render";
import type { Cobranca } from "@/types/admin";
import { AcaoCobrancaDialog } from "./AcaoCobrancaDialog";
import { BaixaCobrancaDialog } from "./BaixaCobrancaDialog";
import { LancarCobrancaDialog } from "./LancarCobrancaDialog";
import { TabelaCobrancas } from "./TabelaCobrancas";

const guid = "a41f79ee-658b-4f99-aa98-28be41814bf3";

const pendente: Cobranca = {
  cobrancaId: 7,
  nomeFantasia: "Acme",
  valor: 199.9,
  vencimento: "2026-12-10",
  status: 0,
  metodoPagamento: 1,
};

const comTema = (ui: React.ReactElement) => renderWithTheme(<ToastProvider>{ui}</ToastProvider>);

beforeEach(() => {
  for (const fn of Object.values(mocks)) fn.mockReset().mockResolvedValue(undefined);
});

describe("TabelaCobrancas", () => {
  it("mostra valores formatados e só as ações da situação", async () => {
    const onAcao = vi.fn();
    comTema(
      <TabelaCobrancas
        cobrancas={[pendente, { ...pendente, cobrancaId: 8, status: 1, dataPagamento: "2026-12-11" }]}
        onAcao={onAcao}
      />,
    );
    expect(screen.getAllByText("R$ 199,90")).toHaveLength(2);
    expect(screen.getByText("Pendente")).toBeInTheDocument();
    expect(screen.getByText("Pago")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Dar baixa/ })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /Cancelar/ })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /Estornar/ })).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: /Dar baixa/ }));
    expect(onAcao).toHaveBeenCalledWith("baixar", pendente);
  });

  it("sem cobranças mostra o estado vazio", () => {
    comTema(<TabelaCobrancas cobrancas={[]} onAcao={() => {}} />);
    expect(screen.getByText("Nenhuma cobrança encontrada")).toBeInTheDocument();
  });
});

describe("LancarCobrancaDialog", () => {
  it("valida antes de enviar (valor zero e vencimento vazio)", async () => {
    comTema(<LancarCobrancaDialog open onClose={() => {}} empresaGuid={guid} />);
    await userEvent.type(screen.getByLabelText("Valor (R$)"), "0");
    await userEvent.click(screen.getByRole("button", { name: "Lançar cobrança" }));
    expect(screen.getByText("Informe um valor maior que zero.")).toBeInTheDocument();
    expect(screen.getByText("Informe o vencimento.")).toBeInTheDocument();
    expect(mocks.lancar).not.toHaveBeenCalled();
  });

  it("envia a cobrança com valor em reais e fecha em sucesso", async () => {
    const onClose = vi.fn();
    comTema(<LancarCobrancaDialog open onClose={onClose} empresaGuid={guid} />);
    await userEvent.type(screen.getByLabelText("Valor (R$)"), "1.234,56");
    await userEvent.type(screen.getByLabelText("Vencimento"), "2026-12-10");
    await userEvent.click(screen.getByRole("button", { name: "Lançar cobrança" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.lancar).toHaveBeenCalledWith(
      expect.objectContaining({ empresaGuid: guid, valor: 1234.56, metodoPagamento: 1, observacao: null }),
    );
  });

  it("em erro da API mantém o diálogo aberto e o formulário preenchido", async () => {
    mocks.lancar.mockRejectedValue(new ApiError("validation", "Empresa sem assinatura."));
    const onClose = vi.fn();
    comTema(<LancarCobrancaDialog open onClose={onClose} empresaGuid={guid} />);
    await userEvent.type(screen.getByLabelText("Valor (R$)"), "50");
    await userEvent.type(screen.getByLabelText("Vencimento"), "2026-12-10");
    await userEvent.click(screen.getByRole("button", { name: "Lançar cobrança" }));

    expect(await screen.findByText("Empresa sem assinatura.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Valor (R$)")).toHaveValue("50");
  });
});

describe("BaixaCobrancaDialog", () => {
  it("campos opcionais vazios: avisa os padrões e envia nulos com 'gerar próxima' ligado", async () => {
    const onClose = vi.fn();
    comTema(<BaixaCobrancaDialog cobranca={pendente} onClose={onClose} />);
    expect(screen.getByText("Vazio = agora.")).toBeInTheDocument();
    expect(screen.getByText(/Vazio = valor da cobrança \(R\$ 199,90\)/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Registrar baixa" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.baixar).toHaveBeenCalledWith({
      cobrancaId: 7,
      body: { dataPagamento: null, metodoPagamento: 1, valorPago: null, observacao: null, gerarProxima: true },
    });
  });

  it("recusa data de pagamento futura", async () => {
    comTema(<BaixaCobrancaDialog cobranca={pendente} onClose={() => {}} />);
    await userEvent.type(screen.getByLabelText("Data do pagamento"), "2999-01-01");
    await userEvent.click(screen.getByRole("button", { name: "Registrar baixa" }));
    expect(screen.getByText("A data de pagamento não pode ser futura.")).toBeInTheDocument();
    expect(mocks.baixar).not.toHaveBeenCalled();
  });

  it("permite desligar a geração da próxima cobrança", async () => {
    comTema(<BaixaCobrancaDialog cobranca={pendente} onClose={() => {}} />);
    await userEvent.click(screen.getByLabelText("Gerar a cobrança do próximo período"));
    await userEvent.click(screen.getByRole("button", { name: "Registrar baixa" }));
    await waitFor(() => expect(mocks.baixar).toHaveBeenCalled());
    expect(mocks.baixar.mock.calls[0][0].body.gerarProxima).toBe(false);
  });
});

describe("AcaoCobrancaDialog", () => {
  it("cancelar exige motivo e envia aparado", async () => {
    const onClose = vi.fn();
    comTema(<AcaoCobrancaDialog acao="cancelar" cobranca={pendente} onClose={onClose} />);

    await userEvent.click(screen.getByRole("button", { name: "Cancelar cobrança" }));
    expect(screen.getByText("Informe o motivo.")).toBeInTheDocument();
    expect(mocks.cancelar).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText("Motivo"), "  lançada em duplicidade ");
    await userEvent.click(screen.getByRole("button", { name: "Cancelar cobrança" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.cancelar).toHaveBeenCalledWith({ cobrancaId: 7, body: { motivo: "lançada em duplicidade" } });
  });

  it("estornar usa a mutação de estorno", async () => {
    comTema(<AcaoCobrancaDialog acao="estornar" cobranca={{ ...pendente, status: 1 }} onClose={() => {}} />);
    await userEvent.type(screen.getByLabelText("Motivo"), "pagamento duplicado");
    await userEvent.click(screen.getByRole("button", { name: "Estornar" }));
    await waitFor(() => expect(mocks.estornar).toHaveBeenCalled());
    expect(mocks.cancelar).not.toHaveBeenCalled();
  });

  it("não renderiza sem ação", () => {
    comTema(<AcaoCobrancaDialog acao={null} cobranca={null} onClose={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
