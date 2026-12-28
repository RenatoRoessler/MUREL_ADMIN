// Fábricas de chave do React Query. Cada área tem uma raiz (`all`) para invalidar tudo dela de uma vez.
export const queryKeys = {
  sessao: ["sessao"] as const,
  setup2fa: ["setup-2fa"] as const,
  planos: ["planos"] as const,
  dashboard: ["dashboard"] as const,
  empresas: {
    all: ["empresas"] as const,
    list: (filtros: unknown) => ["empresas", "list", filtros] as const,
    detail: (empresaGuid: string) => ["empresas", "detail", empresaGuid] as const,
  },
  trials: {
    all: ["trials"] as const,
    list: (filtros: unknown) => ["trials", "list", filtros] as const,
  },
  cobrancas: {
    all: ["cobrancas"] as const,
    list: (filtros: unknown) => ["cobrancas", "list", filtros] as const,
  },
  financeiro: {
    all: ["financeiro"] as const,
    inadimplentes: ["financeiro", "inadimplentes"] as const,
    recebimentos: (filtros: unknown) => ["financeiro", "recebimentos", filtros] as const,
    previsao: (filtros: unknown) => ["financeiro", "previsao", filtros] as const,
  },
  prospeccao: {
    all: ["prospeccao"] as const,
    list: (filtros: unknown) => ["prospeccao", "list", filtros] as const,
    detail: (prospectId: number) => ["prospeccao", "detail", prospectId] as const,
    opcoes: ["prospeccao", "opcoes"] as const,
    responsaveis: ["prospeccao", "responsaveis"] as const,
    resumo: (filtros: unknown) => ["prospeccao", "resumo", filtros] as const,
    localidades: (filtros: unknown) => ["prospeccao", "localidades", filtros] as const,
  },
  auditoria: {
    all: ["auditoria"] as const,
    list: (filtros: unknown) => ["auditoria", "list", filtros] as const,
  },
};
