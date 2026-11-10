import { api } from "@/lib/api";
import type { AlterarPlanoRequest, EstenderTrialRequest, MotivoRequest } from "@/types/admin";

const base = (empresaGuid: string) => `/admin/empresas/${empresaGuid}/assinatura`;

export const adminAssinatura = {
  estenderTrial: (empresaGuid: string, body: EstenderTrialRequest) =>
    api.post(`${base(empresaGuid)}/estender-trial`, body).then((r) => r.data),
  alterarPlano: (empresaGuid: string, body: AlterarPlanoRequest) =>
    api.post(`${base(empresaGuid)}/alterar-plano`, body).then((r) => r.data),
  cancelar: (empresaGuid: string, body: MotivoRequest) =>
    api.post(`${base(empresaGuid)}/cancelar`, body).then((r) => r.data),
  cortesia: (empresaGuid: string, body: MotivoRequest) =>
    api.post(`${base(empresaGuid)}/cortesia`, body).then((r) => r.data),
  bloquear: (empresaGuid: string, body: MotivoRequest) =>
    api.post(`${base(empresaGuid)}/bloquear`, body).then((r) => r.data),
  reativar: (empresaGuid: string, body: MotivoRequest) =>
    api.post(`${base(empresaGuid)}/reativar`, body).then((r) => r.data),
};
