import { z } from "zod";

const envSchema = z.object({
  API_URL: z
    .url({ error: "NEXT_PUBLIC_API_URL ausente ou inválida" })
    .transform((url) => (url.endsWith("/") ? url.slice(0, -1) : url)),
  TIMEOUT_MS: z.coerce
    .number({ error: "NEXT_PUBLIC_API_TIMEOUT_MS inválida" })
    .positive("NEXT_PUBLIC_API_TIMEOUT_MS deve ser positiva"),
});

// Caminho do proxy de desenvolvimento para a API (ver rewrites em next.config.ts).
export const DEV_API_PROXY_PATH = "/api-proxy";

// Referências literais: o Next só embute no bundle `process.env.NEXT_PUBLIC_*` acessado diretamente.
const result = envSchema.safeParse({
  API_URL: process.env.NEXT_PUBLIC_API_URL,
  TIMEOUT_MS: process.env.NEXT_PUBLIC_API_TIMEOUT_MS || 30000,
});

if (!result.success) {
  const details = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Configuração de ambiente inválida (${details})`);
}

export const env = result.data;
