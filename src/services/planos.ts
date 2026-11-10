import { api } from "@/lib/api";
import type { Plano } from "@/types/admin";

// Fora de /admin: lista de planos de adesão (usada no filtro de empresas e em "alterar plano").
export const planos = {
  listar: () => api.get<Plano[]>("/Plano").then((r) => r.data),
};
