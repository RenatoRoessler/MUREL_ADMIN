import { z } from "zod";
import { hojeComoDia } from "@/lib/dateRange";
import { parseMoney } from "@/lib/format/money";
import { METODO_PAGAMENTO } from "@/types/admin";
import { numeroDe } from "./comuns";

const motivoOpcional = z.string().trim().max(500, "No máximo 500 caracteres.").optional();

export const estenderTrialSchema = z.object({
  dias: z.coerce
    .number({ error: "Informe de 1 a 90 dias." })
    .int("Informe de 1 a 90 dias.")
    .min(1, "Informe de 1 a 90 dias.")
    .max(90, "Informe de 1 a 90 dias."),
  motivo: motivoOpcional,
});

export const alterarPlanoSchema = z.object({
  planoAdesaoId: z
    .string({ error: "Escolha o plano." })
    .min(1, "Escolha o plano.")
    .transform(Number)
    .pipe(z.number().int().positive("Escolha o plano.")),
  // Vazio = o back usa o valor atual do plano (promocional, quando houver).
  valorContratado: z
    .string()
    .transform(parseMoney)
    .pipe(z.number({ error: "Informe um valor maior que zero." }).positive("Informe um valor maior que zero."))
    .optional(),
  metodoPagamento: numeroDe(Object.values(METODO_PAGAMENTO)),
  // Vazio = o back escolhe (dia seguinte ao fim do trial, se ainda vale, ou hoje).
  primeiroVencimento: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
    .refine((valor) => valor >= hojeComoDia(), "O vencimento não pode ser no passado.")
    .optional(),
  motivo: motivoOpcional,
});

// Cancelar, bloquear, cortesia e reativar: o motivo é obrigatório (fica na auditoria).
export const acaoComMotivoSchema = z.object({
  motivo: z.string({ error: "Informe o motivo." }).trim().min(1, "Informe o motivo.").max(500, "No máximo 500 caracteres."),
});
