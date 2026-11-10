import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/admin/useMutacoes", () => ({
  useAcoesAssinatura: () => ({ estenderTrial: {}, alterarPlano: {}, comMotivo: {} }),
}));

import { DetalheExpansivel } from "@/components/auditoria/DetalheExpansivel";
import { TabelaAuditoria } from "@/components/auditoria/TabelaAuditoria";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { renderWithTheme } from "@/test/render";
import type { AuditoriaAdmin, TrialAdmin } from "@/types/admin";
import { FiltrosTrials } from "./FiltrosTrials";
import { TabelaTrials } from "./TabelaTrials";

const comTema = (ui: React.ReactElement) => renderWithTheme(<ToastProvider>{ui}</ToastProvider>);

const trial: TrialAdmin = {
  empresaGuid: "55be51c6-e40b-4e25-9e7d-449a32fda51f",
  razaoSocial: "Empresa de Teste",
  nomeFantasia: "empresa teste",
  cnpj: "33233645000123",
  dataInicio: "2026-11-07T10:41:11.468282",
  dataFimTrial: "2999-12-07T23:59:59",
  diasRestantes: 2,
  administradorNome: "Renato",
  administradorEmail: "r@murel.com.br",
  administradorCelular: "54996384949",
  entradasUltimos30Dias: 17,
  ultimaEntrada: "2026-11-10T13:02:38.650376",
};

describe("TabelaTrials", () => {
  it("mostra contato, uso e destaque de urgência", () => {
    comTema(<TabelaTrials trials={[trial]} />);
    expect(screen.getByRole("link", { name: "empresa teste" })).toHaveAttribute("href", `/empresas/${trial.empresaGuid}`);
    expect(screen.getByText("33.233.645/0001-23")).toBeInTheDocument();
    expect(screen.getByText("Em 2 d")).toBeInTheDocument();
    expect(screen.getByText("(54) 99638-4949")).toBeInTheDocument();
    expect(screen.queryByText("Sem uso recente")).not.toBeInTheDocument();
  });

  it("empresa que nunca usou mostra 'Sem uso' e o selo de sem uso recente", () => {
    comTema(<TabelaTrials trials={[{ ...trial, entradasUltimos30Dias: 0, ultimaEntrada: null }]} />);
    expect(screen.getByText("Sem uso")).toBeInTheDocument();
    expect(screen.getByText("Sem uso recente")).toBeInTheDocument();
  });

  it("ordena do mais urgente ao menos urgente", () => {
    comTema(
      <TabelaTrials
        trials={[
          { ...trial, empresaGuid: "a", nomeFantasia: "Longe", diasRestantes: 20 },
          { ...trial, empresaGuid: "b", nomeFantasia: "Perto", diasRestantes: 1 },
        ]}
      />,
    );
    const linhas = screen.getAllByRole("row").slice(1);
    expect(linhas[0]).toHaveTextContent("Perto");
    expect(linhas[1]).toHaveTextContent("Longe");
  });

  it("estender trial abre o diálogo da empresa certa", async () => {
    comTema(<TabelaTrials trials={[trial]} />);
    await userEvent.click(screen.getByRole("button", { name: "Estender trial de empresa teste" }));
    expect(screen.getByRole("dialog", { name: "Estender trial" })).toBeInTheDocument();
  });

  it("vazio orienta", () => {
    comTema(<TabelaTrials trials={[]} />);
    expect(screen.getByText("Nenhum trial neste filtro")).toBeInTheDocument();
  });
});

describe("FiltrosTrials", () => {
  it("os atalhos limpam o filtro oposto", async () => {
    const onChange = vi.fn();
    comTema(<FiltrosTrials filtros={{}} onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "7 dias" }));
    expect(onChange).toHaveBeenLastCalledWith({ vencidos: undefined, vencendoEmDias: 7 });

    await userEvent.click(screen.getByRole("button", { name: "Vencidos" }));
    expect(onChange).toHaveBeenLastCalledWith({ vencendoEmDias: undefined, vencidos: true });

    await userEvent.click(screen.getByRole("button", { name: "Todos" }));
    expect(onChange).toHaveBeenLastCalledWith({ vencidos: undefined, vencendoEmDias: undefined });
  });

  it("marca o atalho ativo", () => {
    comTema(<FiltrosTrials filtros={{ vencendoEmDias: 3 }} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "3 dias" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Todos" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("TabelaAuditoria", () => {
  // Formato observado na API real.
  const registro: AuditoriaAdmin = {
    adminAuditoriaId: 1,
    adminNome: "Everton",
    acao: "registrar-interacao-prospect",
    entidade: "prospect",
    entidadeId: 3,
    empresaGuid: null,
    razaoSocial: null,
    detalhe: '{"antes":null,"depois":{"ProspectInteracaoId":3}}',
    motivo: "Linha 1\nLinha 2 com <b>tag</b>",
    ip: "187.1.2.3",
    data: "2026-11-09T14:51:42.956292",
  };

  beforeEach(() => {});

  it("mostra a ação legível, o detalhe resumido e o IP; registro sem empresa não quebra", () => {
    renderWithTheme(<TabelaAuditoria registros={[registro]} />);
    expect(screen.getByText("Interação registrada (prospect)")).toBeInTheDocument();
    expect(screen.getByText('Depois: {"ProspectInteracaoId":3}')).toBeInTheDocument();
    expect(screen.getByText("09/11/2026 14:51")).toBeInTheDocument();
    expect(screen.getByText("187.1.2.3")).toBeInTheDocument();
  });

  it("renderiza o motivo como texto, nunca como HTML", () => {
    const { container } = renderWithTheme(<TabelaAuditoria registros={[registro]} />);
    expect(container.querySelector("b")).toBeNull();
    expect(screen.getByText(/Linha 2 com <b>tag<\/b>/)).toBeInTheDocument();
  });

  it("empresa associada vira link; somente leitura (sem botões de edição)", () => {
    renderWithTheme(
      <TabelaAuditoria registros={[{ ...registro, empresaGuid: "55be51c6-e40b-4e25-9e7d-449a32fda51f", razaoSocial: "Acme" }]} />,
    );
    expect(screen.getByRole("link", { name: "Acme" })).toHaveAttribute("href", "/empresas/55be51c6-e40b-4e25-9e7d-449a32fda51f");
    expect(screen.queryByRole("button", { name: /editar|excluir|remover/i })).not.toBeInTheDocument();
  });

  it("vazio orienta", () => {
    renderWithTheme(<TabelaAuditoria registros={[]} />);
    expect(screen.getByText("Nenhum registro de auditoria")).toBeInTheDocument();
  });
});

describe("DetalheExpansivel", () => {
  const longo = "a".repeat(300);

  it("texto longo é truncado e expande e recolhe", async () => {
    renderWithTheme(<DetalheExpansivel texto={longo} rotulo="x" />);
    expect(screen.queryByText(longo)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Ver mais/ }));
    expect(screen.getByText(new RegExp(`^${longo}`))).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Ver menos/ }));
    expect(screen.queryByText(new RegExp(`^${longo}$`))).not.toBeInTheDocument();
  });

  it("texto curto não oferece 'ver mais'; vazio vira traço", () => {
    const { rerender } = renderWithTheme(<DetalheExpansivel texto="curto" rotulo="x" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<DetalheExpansivel texto={null} rotulo="x" />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
