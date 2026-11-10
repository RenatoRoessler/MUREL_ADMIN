import { formatMoney } from "@/lib/format/money";
import type { Plano } from "@/types/admin";

// "MENSAL · R$ 69,90 (promoção)": o valor atual já considera a promoção vigente.
export function planoLabel(plano: Plano): string {
  const preco = plano.valorAtual > 0 ? ` · ${formatMoney(plano.valorAtual)}` : "";
  return `${plano.plano}${preco}${plano.emPromocao ? " (promoção)" : ""}`;
}

export const planosOrdenados = (planos: Plano[]) => [...planos].sort((a, b) => a.ordemExibicao - b.ordemExibicao);
