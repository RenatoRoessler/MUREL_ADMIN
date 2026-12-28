import { z } from "zod";
import { UFS } from "@/lib/estados";
import { METODO_PAGAMENTO, STATUS_ASSINATURA, STATUS_PAGAMENTO, STATUS_PROSPECT } from "@/types/admin";
import { numeroDe, paginacaoShape } from "./comuns";

const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const empresasFiltrosSchema = z.object({
  busca: z.string().optional(),
  status: numeroDe(Object.values(STATUS_ASSINATURA)).optional(),
  planoAdesaoId: z.coerce.number().int().optional(),
  vencendoEmDias: z.coerce.number().int().min(0).optional(),
  inadimplente: z.stringbool().optional(),
  incluirConveniadas: z.stringbool().optional(),
  ...paginacaoShape,
});

// `vencidos` e `vencendoEmDias` são alternativas: se vierem juntos, vale `vencidos`.
export const trialsFiltrosSchema = z
  .object({
    vencendoEmDias: z.coerce.number().int().min(0).optional(),
    vencidos: z.stringbool().optional(),
  })
  .transform((filtros) => (filtros.vencidos ? { vencidos: true } : filtros));

// Intervalo de datas invertido não é rejeitado aqui: rejeitar descartaria todos os filtros da URL.
// A tela mostra o erro junto ao campo (ver `errosDeIntervalo`) e não consulta a API.
export const cobrancasFiltrosSchema = z.object({
  status: numeroDe(Object.values(STATUS_PAGAMENTO)).optional(),
  metodo: numeroDe(Object.values(METODO_PAGAMENTO)).optional(),
  empresaGuid: z.uuid().optional(),
  emAtraso: z.stringbool().optional(),
  vencimentoDe: dia.optional(),
  vencimentoAte: dia.optional(),
  pagamentoDe: dia.optional(),
  pagamentoAte: dia.optional(),
  ...paginacaoShape,
});

// A aba é o status. Em contato é a aba padrão (o que há para fazer hoje); Convertido só existe no placar.
export const ABAS_PROSPECCAO = [
  STATUS_PROSPECT.Novo,
  STATUS_PROSPECT.EmContato,
  STATUS_PROSPECT.EmTeste,
  STATUS_PROSPECT.Perdido,
  STATUS_PROSPECT.NaoExiste,
] as const;

export const prospectFiltrosSchema = z.object({
  busca: z.string().optional(),
  status: numeroDe(ABAS_PROSPECCAO).catch(STATUS_PROSPECT.EmContato).default(STATUS_PROSPECT.EmContato),
  cidade: z.string().optional(),
  uf: z.enum(UFS).optional().catch(undefined),
  responsavelGuid: z.uuid().optional().catch(undefined),
  ficha: z.coerce.number().int().positive().optional().catch(undefined),
  ...paginacaoShape,
});

export const auditoriaFiltrosSchema = z.object({
  empresaGuid: z.uuid().optional(),
  ...paginacaoShape,
});

export const empresaAbaSchema = z.object({
  aba: z.enum(["resumo", "cobrancas", "historico", "administradores"]).default("resumo"),
});

// Confirmado na API: "dia" e "mes". Qualquer outro valor é aceito sem erro, mas a API agrupa por mês.
export const AGRUPAMENTOS = ["dia", "mes"] as const;

export const recebimentosFiltrosSchema = z.object({
  de: dia.optional(),
  ate: dia.optional(),
  agrupar: z.enum(AGRUPAMENTOS).default("mes"),
});

export const previsaoFiltrosSchema = z.object({
  meses: z.coerce.number().int().min(1).max(12).default(6),
});
