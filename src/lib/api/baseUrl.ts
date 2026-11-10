import { env, DEV_API_PROXY_PATH } from "./env";

// Em desenvolvimento o navegador fala com o proxy do Next (rewrites do next.config.ts), evitando o CORS.
const isDev = process.env.NODE_ENV === "development";

export const baseURL = isDev && typeof window !== "undefined" ? DEV_API_PROXY_PATH : env.API_URL;
