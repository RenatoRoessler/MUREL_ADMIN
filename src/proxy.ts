import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from "@/lib/auth";

// Só checa se existe sessão (cookie); quem decide se ela vale é a API (401 → renovação ou login).
// Os dois cookies contam: o access token vence antes do refresh, e sem ele ainda dá para renovar.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const temSessao = Boolean(
    request.cookies.get(ACCESS_COOKIE_NAME)?.value || request.cookies.get(REFRESH_COOKIE_NAME)?.value,
  );

  const rotaPublica = pathname.startsWith("/login") || pathname.startsWith("/primeiro-acesso");

  if (!rotaPublica && !temSessao) {
    const login = new URL("/login", request.url);
    if (pathname !== "/") login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  // Quem já tem sessão não precisa do formulário de login. O primeiro acesso continua aberto.
  if (pathname.startsWith("/login") && temSessao) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Fora: arquivos internos do Next, o proxy de desenvolvimento da API e qualquer arquivo com extensão.
  matcher: ["/((?!_next/|api-proxy/|favicon.ico|.*\\..*).*)"],
};
