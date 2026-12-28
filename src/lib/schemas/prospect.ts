import { z } from "zod";
import { cnpjValido } from "@/lib/cnpj";
import { UFS } from "@/lib/estados";
import { onlyDigits } from "@/lib/format/digits";
import {
  CANAL_PROSPECT,
  MOTIVO_PROSPECT,
  RESULTADO_PROSPECT,
  type MotivoProspect,
} from "@/types/admin";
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

// Cadastro rápido da tela de prospecção: o WhatsApp com DDD e a cidade/UF são exigidos (sem eles não há como contatar
// nem filtrar); o endereço é opcional e vai em `observacao`.
export const novoProspectSchema = z.object({
  nome: prospectSchema.shape.nome,
  telefone: z
    .string({ error: "Informe o WhatsApp com DDD." })
    .transform(onlyDigits)
    .refine((digitos) => digitos.length === 10 || digitos.length === 11, "Informe DDD e número (10 ou 11 dígitos)."),
  observacao: opcional(1000),
  cidade: z.string({ error: "Informe a cidade." }).trim().min(1, "Informe a cidade.").max(100, "No máximo 100 caracteres."),
  uf: z
    .string({ error: "Escolha o estado." })
    .transform((valor) => valor.toUpperCase())
    .pipe(z.enum(UFS, { error: "Escolha o estado." })),
});

const MOTIVOS_PERDA: readonly MotivoProspect[] = [
  MOTIVO_PROSPECT.JaUsaOutroSistema,
  MOTIVO_PROSPECT.PrecisaDeImpressora,
  MOTIVO_PROSPECT.Preco,
  MOTIVO_PROSPECT.NaoQuerMudarAgora,
  MOTIVO_PROSPECT.Outro,
];
const MOTIVOS_NAO_EXISTE: readonly MotivoProspect[] = [
  MOTIVO_PROSPECT.FechouDefinitivamente,
  MOTIVO_PROSPECT.MudouDeRamo,
  MOTIVO_PROSPECT.SemEstacionamentoNoEndereco,
];

// "yyyy-MM-dd" de hoje no fuso local (new Date("yyyy-MM-dd") seria UTC e erraria o dia à noite).
function hojeIso(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

const RESULTADOS_COM_DATA: readonly number[] = [
  RESULTADO_PROSPECT.AguardandoRetorno,
  RESULTADO_PROSPECT.NaoRespondeu,
  RESULTADO_PROSPECT.FalarDepois,
  RESULTADO_PROSPECT.TemInteresse,
  RESULTADO_PROSPECT.VisitaMarcada,
  RESULTADO_PROSPECT.ComecouTeste,
  RESULTADO_PROSPECT.AcompanhamentoFeito,
  RESULTADO_PROSPECT.NumeroErrado,
  RESULTADO_PROSPECT.Reabrir,
];

// Resultado de um contato. Data vazia = prazo padrão do servidor. Campos vazios do formulário viram undefined antes.
export const resultadoSchema = z
  .object({
    resultado: numeroDe(Object.values(RESULTADO_PROSPECT), "Escolha o resultado do contato."),
    canal: numeroDe(Object.values(CANAL_PROSPECT)).optional(),
    data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").optional(),
    hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido.").optional(),
    motivo: numeroDe(Object.values(MOTIVO_PROSPECT)).optional(),
    anotacao: z.string().trim().max(2000, "No máximo 2000 caracteres.").optional(),
  })
  .superRefine((valor, ctx) => {
    const erro = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (valor.resultado === RESULTADO_PROSPECT.AguardandoRetorno && valor.canal === undefined) {
      erro("canal", "Informe por onde foi o contato.");
    }
    if (valor.resultado === RESULTADO_PROSPECT.VisitaMarcada && valor.hora === undefined) {
      erro("hora", "Informe o horário da visita.");
    }
    if (valor.resultado === RESULTADO_PROSPECT.SemInteresse && !MOTIVOS_PERDA.includes(valor.motivo as MotivoProspect)) {
      erro("motivo", "Escolha o motivo para encerrar.");
    }
    if (
      valor.resultado === RESULTADO_PROSPECT.LocalNaoExiste &&
      !MOTIVOS_NAO_EXISTE.includes(valor.motivo as MotivoProspect)
    ) {
      erro("motivo", "Escolha o motivo para encerrar.");
    }
    if (valor.data !== undefined && RESULTADOS_COM_DATA.includes(valor.resultado) && valor.data < hojeIso()) {
      erro("data", "Escolha uma data de hoje em diante.");
    }
  });

const respostaQualificacao = z.string().trim().max(200, "No máximo 200 caracteres.").optional();

// "Para entender o negócio": o PUT substitui as quatro, então campo vazio apaga o valor.
export const qualificacaoSchema = z.object({
  vagas: respostaQualificacao,
  sistemaAtual: respostaQualificacao,
  decisor: respostaQualificacao,
  maiorProblema: respostaQualificacao,
});
