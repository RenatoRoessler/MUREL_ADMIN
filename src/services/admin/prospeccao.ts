import { api } from "@/lib/api";
import type {
  PaginaAdmin,
  Prospect,
  AlterarStatusProspectRequest,
  ListarProspectsParams,
  ProspectInteracaoRequest,
  ProspectRequest,
} from "@/types/admin";

const BASE = "/admin/prospeccao";

export const adminProspeccao = {
  criar: (body: ProspectRequest) => api.post(BASE, body).then((r) => r.data),
  listar: (params?: ListarProspectsParams) => api.get<PaginaAdmin<Prospect>>(BASE, { params }).then((r) => r.data),
  obter: (prospectId: number) => api.get<Prospect>(`${BASE}/${prospectId}`).then((r) => r.data),
  atualizar: (prospectId: number, body: ProspectRequest) => api.put(`${BASE}/${prospectId}`, body).then((r) => r.data),
  alterarStatus: (prospectId: number, body: AlterarStatusProspectRequest) =>
    api.put(`${BASE}/${prospectId}/status`, body).then((r) => r.data),
  registrarInteracao: (prospectId: number, body: ProspectInteracaoRequest) =>
    api.post(`${BASE}/${prospectId}/interacoes`, body).then((r) => r.data),
};
