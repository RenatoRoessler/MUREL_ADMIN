import { api } from "@/lib/api";
import type {
  PaginaAdmin,
  PrevisaoResponse,
  RecebimentosResponse,
  Cobranca,
  Inadimplente,
  BaixaCobrancaRequest,
  LancarCobrancaRequest,
  ListarCobrancasParams,
  MotivoRequest,
  PrevisaoParams,
  RecebimentosParams,
} from "@/types/admin";

export const adminFinanceiro = {
  listarCobrancas: (params?: ListarCobrancasParams) => api.get<PaginaAdmin<Cobranca>>("/admin/cobrancas", { params }).then((r) => r.data),
  lancarCobranca: (body: LancarCobrancaRequest) => api.post("/admin/cobrancas", body).then((r) => r.data),
  baixarCobranca: (cobrancaId: number, body: BaixaCobrancaRequest) =>
    api.post(`/admin/cobrancas/${cobrancaId}/baixa`, body).then((r) => r.data),
  cancelarCobranca: (cobrancaId: number, body: MotivoRequest) =>
    api.post(`/admin/cobrancas/${cobrancaId}/cancelar`, body).then((r) => r.data),
  estornarCobranca: (cobrancaId: number, body: MotivoRequest) =>
    api.post(`/admin/cobrancas/${cobrancaId}/estornar`, body).then((r) => r.data),
  inadimplentes: () => api.get<Inadimplente[]>("/admin/financeiro/inadimplentes").then((r) => r.data),
  recebimentos: (params?: RecebimentosParams) =>
    api.get<RecebimentosResponse>("/admin/financeiro/recebimentos", { params }).then((r) => r.data),
  previsao: (params?: PrevisaoParams) => api.get<PrevisaoResponse>("/admin/financeiro/previsao", { params }).then((r) => r.data),
};
