import type { z } from "zod";

type Valor = string | number | boolean | null | undefined;

// Parâmetros que não são "filtro": mudá-los não deve voltar para a primeira página.
const CHAVES_DE_PAGINACAO = new Set(["pagina", "tamanhoPagina"]);

// Lê os parâmetros da URL pelo schema. Valor inválido não derruba a tela: cai nos padrões do schema.
export function parseFilters<S extends z.ZodType>(schema: S, params: URLSearchParams): z.output<S> {
  const resultado = schema.safeParse(Object.fromEntries(params.entries()));
  if (resultado.success) return resultado.data;
  return schema.parse({});
}

// Aplica o `patch` sobre a query atual. Vazio, nulo e `false` saem da URL (são o padrão).
// Ao mudar qualquer filtro, `pagina` é descartada, exceto se o próprio patch a trouxer.
export function buildQuery(current: URLSearchParams, patch: Record<string, Valor>): string {
  const next = new URLSearchParams(current);
  const mudouFiltro = Object.keys(patch).some((chave) => !CHAVES_DE_PAGINACAO.has(chave));
  if (mudouFiltro && !("pagina" in patch)) next.delete("pagina");

  for (const [chave, valor] of Object.entries(patch)) {
    if (valor === undefined || valor === null || valor === "" || valor === false) {
      next.delete(chave);
    } else {
      next.set(chave, String(valor));
    }
  }
  return next.toString();
}
