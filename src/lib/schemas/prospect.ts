import { z } from "zod";
import { cnpjValido } from "@/lib/cnpj";
import { UFS } from "@/lib/estados";
import { onlyDigits } from "@/lib/format/digits";
import { STATUS_PROSPECT } from "@/types/admin";
import { numeroDe } from "./comuns";

const opcional = (max: number) => z.string().trim().max(max, `No máximo ${max} caracteres.`).optional();

// Campos de texto opcionais chegam como "" do formulário e são trocados por undefined antes (vazioParaUndefined).
export const prospectSchema = z.object({
  nome: z.string({ error: "Informe o nome." }).trim().min(1, "Informe o nome.").max(200, "No máximo 200 caracteres."),
  cnpj: z
    .string()
    .transform(onlyDigits)
    .refine(cnpjValido, "CNPJ inválido.")
    .optional(),
  contatoNome: opcional(200),
  email: z.email("E-mail inválido.").optional(),
  telefone: z
    .string()
    .transform(onlyDigits)
    .refine((digitos) => digitos.length === 10 || digitos.length === 11, "Informe DDD e número (10 ou 11 dígitos).")
    .optional(),
  cidade: opcional(100),
  uf: z
    .string()
    .transform((valor) => valor.toUpperCase())
    .pipe(z.enum(UFS, { error: "UF inválida." }))
    .optional(),
  observacao: opcional(1000),
});

export const interacaoSchema = z.object({
  anotacao: z.string({ error: "Escreva a anotação." }).trim().min(1, "Escreva a anotação.").max(2000, "No máximo 2000 caracteres."),
  // Vazio = agora. Aceita "yyyy-MM-ddTHH:mm" (campo datetime-local); não pode ser no futuro.
  data: z
    .string()
    .refine((valor) => !Number.isNaN(new Date(valor).getTime()), "Data inválida.")
    .refine((valor) => new Date(valor).getTime() <= Date.now(), "A data não pode ser no futuro.")
    .optional(),
});

// Convertido exige a empresa cliente; Perdido exige o motivo (vai para o histórico). As demais etapas aceitam anotação.
export const mudarEtapaSchema = z
  .object({
    status: numeroDe(Object.values(STATUS_PROSPECT)),
    empresaGuid: z.string().optional(),
    anotacao: z.string().trim().max(2000, "No máximo 2000 caracteres.").optional(),
  })
  .superRefine((valor, ctx) => {
    if (valor.status === STATUS_PROSPECT.Convertido && !z.uuid().safeParse(valor.empresaGuid).success) {
      ctx.addIssue({ code: "custom", path: ["empresaGuid"], message: "Escolha a empresa convertida." });
    }
    if (valor.status === STATUS_PROSPECT.Perdido && !valor.anotacao) {
      ctx.addIssue({ code: "custom", path: ["anotacao"], message: "Informe o motivo da perda." });
    }
  });
