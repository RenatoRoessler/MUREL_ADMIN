export const ACCESS_COOKIE_NAME = "murel_admin_token";
export const REFRESH_COOKIE_NAME = "murel_admin_refresh";
const STEP_STORAGE_KEY = "murel_admin_step";

const OITO_HORAS_S = 60 * 60 * 8;

type Tokens = {
  accessToken: string;
  refreshToken?: string | null;
  // ISO do vencimento do refresh; dele sai a validade dos cookies.
  refreshExpiresAt?: string | null;
};

// Secure só em HTTPS (em http://localhost o navegador descartaria o cookie).
function attributes(maxAge: number): string {
  const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
  return `; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

function read(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((entry) => entry.startsWith(`${name}=`));
  return match ? match.slice(name.length + 1) || null : null;
}

function segundosAte(iso: string | null | undefined): number {
  if (!iso) return OITO_HORAS_S;
  const restante = Math.floor((Date.parse(iso) - Date.now()) / 1000);
  return Number.isNaN(restante) ? OITO_HORAS_S : Math.max(restante, 0);
}

// Os dois cookies valem até o fim do refresh: o access token expira antes (cerca de 1 h), mas é o 401 da API
// que dispara a renovação. Se o cookie sumisse junto com o JWT, a sessão renovável seria perdida.
export function saveTokens({ accessToken, refreshToken, refreshExpiresAt }: Tokens): void {
  const maxAge = segundosAte(refreshExpiresAt);
  document.cookie = `${ACCESS_COOKIE_NAME}=${accessToken}${attributes(maxAge)}`;
  if (refreshToken) {
    document.cookie = `${REFRESH_COOKIE_NAME}=${refreshToken}${attributes(maxAge)}`;
  }
}

export const getToken = () => read(ACCESS_COOKIE_NAME);
export const getRefreshToken = () => read(REFRESH_COOKIE_NAME);
export const hasSession = () => Boolean(getToken() || getRefreshToken());

export function clearTokens(): void {
  document.cookie = `${ACCESS_COOKIE_NAME}=${attributes(0)}`;
  document.cookie = `${REFRESH_COOKIE_NAME}=${attributes(0)}`;
  clearStep();
}

// Etapa intermediária do login (configurar ou verificar o 2FA): vale poucos minutos e só nesta aba.
export type StepKind = "2fa" | "setup";
export type Step = { token: string; kind: StepKind; expiresAt?: string | null };

export function saveStep(step: Step): void {
  try {
    sessionStorage.setItem(STEP_STORAGE_KEY, JSON.stringify(step));
  } catch {
    // Armazenamento bloqueado: o fluxo volta ao login e o usuário recomeça.
  }
}

export function getStep(): Step | null {
  try {
    const raw = sessionStorage.getItem(STEP_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "token" in parsed &&
      "kind" in parsed &&
      typeof parsed.token === "string" &&
      (parsed.kind === "2fa" || parsed.kind === "setup")
    ) {
      const expiresAt = "expiresAt" in parsed && typeof parsed.expiresAt === "string" ? parsed.expiresAt : null;
      // Etapa vencida não serve mais: o servidor recusaria o token de qualquer forma.
      if (expiresAt && Date.parse(expiresAt) <= Date.now()) return null;
      return { token: parsed.token, kind: parsed.kind, expiresAt };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearStep(): void {
  try {
    sessionStorage.removeItem(STEP_STORAGE_KEY);
  } catch {
    // Nada a limpar se o armazenamento está indisponível.
  }
}
