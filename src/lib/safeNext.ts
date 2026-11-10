// O destino pós-login vem da URL e portanto de fora: só caminhos internos são aceitos (evita open redirect).
export function safeNext(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/")) return fallback;
  // "//host" e "/\host" são tratados pelo navegador como endereço externo.
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  // Voltar para as telas de login depois de entrar seria um laço.
  if (next.startsWith("/login") || next.startsWith("/primeiro-acesso")) return fallback;
  return next;
}
