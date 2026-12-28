import { api } from "@/lib/api";
import type {
  AlterarStatusProspectRequest,
  ListarProspectsParams,
  LocalidadesProspeccao,
  LocalidadesProspeccaoParams,
  LoteProspeccaoParams,
  OpcoesProspeccao,
  PaginaProspects,
  Prospect,
  ProspectInteracaoRequest,
  ProspectQualificacaoRequest,
  ProspectRequest,
  RegistrarResultadoProspectRequest,
  ResponsavelProspeccao,
  ResumoProspeccaoItem,
  ResumoProspeccaoParams,
} from "@/types/admin";

const BASE = "/admin/prospeccao";

export const adminProspeccao = {
  criar: (body: ProspectRequest) => api.post(BASE, body).then((r) => r.data),
  listar: (params?: ListarProspectsParams) => api.get<PaginaProspects>(BASE, { params }).then((r) => r.data),
  obter: (prospectId: number) => api.get<Prospect>(`${BASE}/${prospectId}`).then((r) => r.data),
  atualizar: (prospectId: number, body: ProspectRequest) => api.put(`${BASE}/${prospectId}`, body).then((r) => r.data),
  alterarStatus: (prospectId: number, body: AlterarStatusProspectRequest) =>
    api.put(`${BASE}/${prospectId}/status`, body).then((r) => r.data),
  registrarInteracao: (prospectId: number, body: ProspectInteracaoRequest) =>
    api.post(`${BASE}/${prospectId}/interacoes`, body).then((r) => r.data),

  opcoes: () => api.get<OpcoesProspeccao>(`${BASE}/opcoes`).then((r) => r.data),
  responsaveis: () => api.get<ResponsavelProspeccao[]>(`${BASE}/responsaveis`).then((r) => r.data),
  resumo: (params?: ResumoProspeccaoParams) =>
    api.get<ResumoProspeccaoItem[]>(`${BASE}/resumo`, { params }).then((r) => r.data),
  localidades: (params?: LocalidadesProspeccaoParams) =>
    api.get<LocalidadesProspeccao>(`${BASE}/localidades`, { params }).then((r) => r.data),
  adicionarNaCarteira: (prospectId: number) => api.post(`${BASE}/${prospectId}/carteira`).then((r) => r.data),
  // Os filtros da tela vão na query, não no corpo.
  pegarLote: (params?: LoteProspeccaoParams) =>
    api.post<Prospect[]>(`${BASE}/carteira/lote`, undefined, { params }).then((r) => r.data),
  registrarResultado: (prospectId: number, body: RegistrarResultadoProspectRequest) =>
    api.post<Prospect>(`${BASE}/${prospectId}/resultados`, body).then((r) => r.data),
  salvarQualificacao: (prospectId: number, body: ProspectQualificacaoRequest) =>
    api.put<Prospect>(`${BASE}/${prospectId}/qualificacao`, body).then((r) => r.data),
};
