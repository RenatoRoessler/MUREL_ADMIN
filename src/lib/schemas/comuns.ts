import { z } from "zod";

// Número vindo da URL restrito a um conjunto de valores (ex.: os códigos de um enum da API), já tipado.
export function numeroDe<const T extends readonly number[]>(valores: T, mensagem?: string) {
  return z.coerce
    .number()
    .pipe(z.custom<T[number]>((valor) => typeof valor === "number" && valores.includes(valor), mensagem));
}

export const TAMANHO_PAGINA_PADRAO = 20;

export const paginacaoShape = {
  pagina: z.coerce.number().int().min(1).default(1),
  tamanhoPagina: z.coerce.number().int().min(1).max(100).default(TAMANHO_PAGINA_PADRAO),
};
