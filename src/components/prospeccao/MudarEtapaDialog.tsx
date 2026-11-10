"use client";

import { useState, type FormEvent } from "react";
import { SeletorEmpresa } from "@/components/cobrancas/SeletorEmpresa";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { statusProspectInfo } from "@/lib/format/status";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { mudarEtapaSchema } from "@/lib/schemas/prospect";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";
import { Acoes, Form, Texto } from "../assinaturas/Dialogs.styles";

type MudarEtapaDialogProps = { prospect: Prospect | null; onClose: () => void };

export function MudarEtapaDialog({ prospect, onClose }: MudarEtapaDialogProps) {
  return prospect ? <Formulario key={prospect.prospectId} prospect={prospect} onClose={onClose} /> : null;
}

function Formulario({ prospect, onClose }: { prospect: Prospect; onClose: () => void }) {
  const { alterarStatus } = useAcoesProspect();
  const { executar, loading } = useExecutar();
  const [status, setStatus] = useState(String(prospect.status));
  const [empresaGuid, setEmpresaGuid] = useState<string>();
  const [anotacao, setAnotacao] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  const perdido = Number(status) === STATUS_PROSPECT.Perdido;
  const convertido = Number(status) === STATUS_PROSPECT.Convertido;

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = mudarEtapaSchema.safeParse(vazioParaUndefined({ status, empresaGuid, anotacao }));
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const d = resultado.data;
    const ok = await executar(
      () =>
        alterarStatus.mutateAsync({
          prospectId: prospect.prospectId,
          body: {
            status: d.status,
            // A empresa só vale na conversão; nas outras etapas seguiria sem sentido.
            empresaGuid: d.status === STATUS_PROSPECT.Convertido ? (d.empresaGuid ?? null) : null,
            anotacao: d.anotacao ?? null,
          },
        }),
      "Etapa atualizada.",
    );
    if (ok) onClose();
  }

  return (
    <Modal open title="Mudar etapa" onClose={loading ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        <Texto>
          Prospect: <strong>{prospect.nome}</strong>.
        </Texto>
        <SelectField label="Nova etapa" value={status} error={erros.status} onChange={(e) => setStatus(e.target.value)}>
          {Object.values(STATUS_PROSPECT).map((etapa) => (
            <option key={etapa} value={etapa}>
              {statusProspectInfo(etapa).label}
            </option>
          ))}
        </SelectField>
        {convertido ? (
          <SeletorEmpresa label="Empresa cliente" value={empresaGuid} onChange={setEmpresaGuid} error={erros.empresaGuid} />
        ) : null}
        <TextField
          label={perdido ? "Motivo da perda" : "Anotação (opcional)"}
          value={anotacao}
          error={erros.anotacao}
          onChange={(e) => setAnotacao(e.target.value)}
        />
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            Atualizar etapa
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
