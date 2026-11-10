import { fimDoDia, inicioDoDia } from "@/lib/dateRange";
import type { Cobranca, ListarCobrancasParams, StatusPagamento } from "@/types/admin";
import { STATUS_PAGAMENTO } from "@/types/admin";

export type AcaoCobranca = "baixar" | "cancelar" | "estornar";

// A API decide em última instância; aqui só evitamos oferecer o que claramente não faz sentido.
export function acoesDisponiveis(status: StatusPagamento): AcaoCobranca[] {
  if (status === STATUS_PAGAMENTO.Pendente) return ["baixar", "cancelar"];
  if (status === STATUS_PAGAMENTO.Pago) return ["estornar"];
  return [];
}

export type FiltrosCobranca = {
  status?: StatusPagamento;
  metodo?: ListarCobrancasParams["metodo"];
  empresaGuid?: string;
  emAtraso?: boolean;
  vencimentoDe?: string;
  vencimentoAte?: string;
  pagamentoDe?: string;
  pagamentoAte?: string;
  pagina?: number;
  tamanhoPagina?: number;
};

// Datas dos filtros são dias de calendário (yyyy-MM-dd); a API recebe o instante local do início/fim do dia.
export function filtrosParaParams(filtros: FiltrosCobranca): ListarCobrancasParams {
  return {
    status: filtros.status,
    metodo: filtros.metodo,
    empresaGuid: filtros.empresaGuid,
    emAtraso: filtros.emAtraso,
    vencimentoDe: inicioDoDia(filtros.vencimentoDe),
    vencimentoAte: fimDoDia(filtros.vencimentoAte),
    pagamentoDe: inicioDoDia(filtros.pagamentoDe),
    pagamentoAte: fimDoDia(filtros.pagamentoAte),
    pagina: filtros.pagina,
    tamanhoPagina: filtros.tamanhoPagina,
  };
}

export function nomeDaEmpresa(cobranca: Pick<Cobranca, "nomeFantasia" | "razaoSocial">): string {
  return cobranca.nomeFantasia?.trim() || cobranca.razaoSocial?.trim() || "—";
}

const FIM_ANTES_DO_INICIO = "O fim deve ser depois do início.";

// Valida os intervalos de data dos filtros. Devolve o erro por campo; vazio = tudo certo.
export function errosDeIntervalo(filtros: Pick<FiltrosCobranca, "vencimentoDe" | "vencimentoAte" | "pagamentoDe" | "pagamentoAte">) {
  const erros: Record<string, string> = {};
  if (filtros.vencimentoDe && filtros.vencimentoAte && filtros.vencimentoDe > filtros.vencimentoAte) {
    erros.vencimentoAte = FIM_ANTES_DO_INICIO;
  }
  if (filtros.pagamentoDe && filtros.pagamentoAte && filtros.pagamentoDe > filtros.pagamentoAte) {
    erros.pagamentoAte = FIM_ANTES_DO_INICIO;
  }
  return erros;
}
