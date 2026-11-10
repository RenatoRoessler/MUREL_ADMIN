import { z } from "zod";
import { hojeComoDia } from "@/lib/dateRange";
import { parseMoney } from "@/lib/format/money";
import { METODO_PAGAMENTO } from "@/types/admin";
import { numeroDe } from "./comuns";

const metodo = numeroDe(Object.values(METODO_PAGAMENTO));

const valorPositivo = (mensagem: string) =>
  z
    .string({ error: mensagem })
    .transform(parseMoney)
    .pipe(z.number({ error: mensagem }).positive(mensagem));

// `error` cobre também o campo ausente (formulário vazio vira undefined), não só o formato errado.
const dia = (mensagem: string) => z.string({ error: mensagem }).regex(/^\d{4}-\d{2}-\d{2}$/, mensagem);

export const lancarCobrancaSchema = z.object({
  empresaGuid: z.uuid({ error: "Escolha a empresa." }),
  valor: valorPositivo("Informe um valor maior que zero."),
  vencimento: dia("Informe o vencimento."),
  metodoPagamento: metodo,
  observacao: z.string().trim().max(500, "No máximo 500 caracteres.").optional(),
});

export const baixaCobrancaSchema = z.object({
  // Vazio = agora (a API aplica o padrão). Se informada, não pode ser futura.
  dataPagamento: dia("Data inválida.")
    .refine((valor) => valor <= hojeComoDia(), "A data de pagamento não pode ser futura.")
    .optional(),
  metodoPagamento: metodo,
  valorPago: valorPositivo("Informe um valor maior que zero.").optional(),
  observacao: z.string().trim().max(500, "No máximo 500 caracteres.").optional(),
  gerarProxima: z.boolean(),
});

export const motivoObrigatorioSchema = z.string().trim().min(1, "Informe o motivo.").max(500, "No máximo 500 caracteres.");

// Os campos opcionais chegam como "" do formulário: viram undefined antes de validar.
export function vazioParaUndefined<T extends Record<string, unknown>>(valores: T): T {
  return Object.fromEntries(Object.entries(valores).map(([k, v]) => [k, v === "" ? undefined : v])) as T;
}
