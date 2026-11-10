import { api } from "@/lib/api";
import type {
  AuditoriaAdmin,
  DashboardAdmin,
  EmpresaDetalhe,
  EmpresaResumo,
  PaginaAdmin,
  TrialAdmin, ListarAuditoriaParams, ListarEmpresasParams, ListarTrialsParams } from "@/types/admin";

export const adminPainel = {
  dashboard: () => api.get<DashboardAdmin>("/admin/dashboard").then((r) => r.data),
  listarEmpresas: (params?: ListarEmpresasParams) => api.get<PaginaAdmin<EmpresaResumo>>("/admin/empresas", { params }).then((r) => r.data),
  obterEmpresa: (empresaGuid: string) => api.get<EmpresaDetalhe>(`/admin/empresas/${empresaGuid}`).then((r) => r.data),
  listarTrials: (params?: ListarTrialsParams) => api.get<TrialAdmin[]>("/admin/trials", { params }).then((r) => r.data),
  listarAuditoria: (params?: ListarAuditoriaParams) => api.get<PaginaAdmin<AuditoriaAdmin>>("/admin/auditoria", { params }).then((r) => r.data),
};
