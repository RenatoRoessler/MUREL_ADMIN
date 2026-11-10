import { z } from "zod";
import { getMissingPasswordRules } from "@/lib/password";

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  senha: z.string().min(1, "Informe a senha."),
});

export const primeiroAcessoSchema = z.object({
  email: z.email("Informe um e-mail válido."),
});

export const codigoSchema = z.object({
  codigo: z.string().regex(/^\d{6}$/, "O código tem 6 dígitos."),
});

// As regras espelham as do GIPE; a API continua sendo a palavra final e seus erros são exibidos como vêm.
export const definirSenhaSchema = z
  .object({
    novaSenha: z.string().min(1, "Informe a nova senha."),
    confirmacao: z.string().min(1, "Confirme a senha."),
  })
  .superRefine((valor, ctx) => {
    const faltando = getMissingPasswordRules(valor.novaSenha);
    if (valor.novaSenha && faltando.length > 0) {
      ctx.addIssue({ code: "custom", path: ["novaSenha"], message: `Falta: ${faltando.join(", ")}.` });
    }
    if (valor.confirmacao && valor.novaSenha !== valor.confirmacao) {
      ctx.addIssue({ code: "custom", path: ["confirmacao"], message: "As senhas não conferem." });
    }
  });

export type LoginForm = z.infer<typeof loginSchema>;

// Devolve só a primeira mensagem de cada campo, no formato que os campos do formulário consomem.
export function errosPorCampo(error: z.ZodError): Record<string, string> {
  const erros: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "");
    if (campo && !(campo in erros)) erros[campo] = issue.message;
  }
  return erros;
}
