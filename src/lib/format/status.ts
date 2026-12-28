import {
  METODO_PAGAMENTO,
  STATUS_ASSINATURA,
  STATUS_PAGAMENTO,
  STATUS_PROSPECT,
  type MetodoPagamento,
  type StatusAssinatura,
  type StatusPagamento,
  type StatusProspect,
} from "@/types/admin";

export type Tone = "ok" | "alerta" | "aviso" | "info" | "neutro";

export type StatusInfo = { label: string; tone: Tone };

const ASSINATURA: Record<StatusAssinatura, StatusInfo> = {
  [STATUS_ASSINATURA.Pendente]: { label: "Pendente", tone: "aviso" },
  [STATUS_ASSINATURA.Ativa]: { label: "Ativa", tone: "ok" },
  [STATUS_ASSINATURA.Cancelada]: { label: "Cancelada", tone: "neutro" },
  [STATUS_ASSINATURA.Expirada]: { label: "Expirada", tone: "alerta" },
  [STATUS_ASSINATURA.Bloqueada]: { label: "Bloqueada", tone: "alerta" },
  [STATUS_ASSINATURA.Cortesia]: { label: "Cortesia", tone: "info" },
  [STATUS_ASSINATURA.Trial]: { label: "Trial", tone: "info" },
};

const PAGAMENTO: Record<StatusPagamento, StatusInfo> = {
  [STATUS_PAGAMENTO.Pendente]: { label: "Pendente", tone: "aviso" },
  [STATUS_PAGAMENTO.Pago]: { label: "Pago", tone: "ok" },
  [STATUS_PAGAMENTO.Falhou]: { label: "Falhou", tone: "alerta" },
  [STATUS_PAGAMENTO.Estornado]: { label: "Estornado", tone: "neutro" },
  [STATUS_PAGAMENTO.Cancelado]: { label: "Cancelado", tone: "neutro" },
};

const PROSPECT: Record<StatusProspect, StatusInfo> = {
  [STATUS_PROSPECT.Novo]: { label: "Novo", tone: "info" },
  [STATUS_PROSPECT.EmContato]: { label: "Em contato", tone: "aviso" },
  [STATUS_PROSPECT.EmTeste]: { label: "Em teste", tone: "ok" },
  [STATUS_PROSPECT.Convertido]: { label: "Convertido", tone: "ok" },
  [STATUS_PROSPECT.Perdido]: { label: "Perdido", tone: "neutro" },
  [STATUS_PROSPECT.NaoExiste]: { label: "Não existe", tone: "neutro" },
};

const METODO: Record<MetodoPagamento, string> = {
  [METODO_PAGAMENTO.Pix]: "Pix",
  [METODO_PAGAMENTO.CartaoCredito]: "Cartão de crédito",
  [METODO_PAGAMENTO.Boleto]: "Boleto",
};

// Empresa sem assinatura chega com status nulo.
export function statusAssinaturaInfo(status: StatusAssinatura | null | undefined): StatusInfo {
  if (status === null || status === undefined) return { label: "Sem assinatura", tone: "neutro" };
  return ASSINATURA[status] ?? { label: `Situação ${status}`, tone: "neutro" };
}

export function statusPagamentoInfo(status: StatusPagamento): StatusInfo {
  return PAGAMENTO[status] ?? { label: `Situação ${status}`, tone: "neutro" };
}

export function statusProspectInfo(status: StatusProspect): StatusInfo {
  return PROSPECT[status] ?? { label: `Etapa ${status}`, tone: "neutro" };
}

export function metodoPagamentoLabel(metodo: MetodoPagamento): string {
  return METODO[metodo] ?? `Método ${metodo}`;
}
