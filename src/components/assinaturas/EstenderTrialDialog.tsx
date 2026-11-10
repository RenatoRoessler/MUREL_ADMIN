"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { useAcoesAssinatura } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { novoFimTrial } from "@/lib/assinatura";
import { formatDate } from "@/lib/format/date";
import { estenderTrialSchema } from "@/lib/schemas/assinatura";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { Acoes, Form, Texto } from "./Dialogs.styles";

type EstenderTrialDialogProps = {
  open: boolean;
  empresaGuid: string;
  nomeEmpresa: string;
  dataFimTrial: string | null;
  onClose: () => void;
};

export function EstenderTrialDialog(props: EstenderTrialDialogProps) {
  return props.open ? <Formulario {...props} /> : null;
}

function Formulario({ empresaGuid, nomeEmpresa, dataFimTrial, onClose }: EstenderTrialDialogProps) {
  const { estenderTrial } = useAcoesAssinatura(empresaGuid);
  const { executar, loading } = useExecutar();
  const [dias, setDias] = useState("7");
  const [motivo, setMotivo] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  const diasValidos = estenderTrialSchema.shape.dias.safeParse(dias);
  const previa = diasValidos.success ? novoFimTrial(dataFimTrial, diasValidos.data) : null;

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = estenderTrialSchema.safeParse(vazioParaUndefined({ dias, motivo }));
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const ok = await executar(
      () => estenderTrial.mutateAsync({ dias: resultado.data.dias, motivo: resultado.data.motivo ?? null }),
      "Trial estendido.",
    );
    if (ok) onClose();
  }

  return (
    <Modal open title="Estender trial" onClose={loading ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        <Texto>
          Empresa: <strong>{nomeEmpresa}</strong>. Fim atual do trial: {formatDate(dataFimTrial)}.
        </Texto>
        <TextField
          label="Dias a somar (1 a 90)"
          inputMode="numeric"
          value={dias}
          error={erros.dias}
          hint={previa ? `Novo fim do trial: ${formatDate(previa.toISOString())}` : undefined}
          onChange={(e) => setDias(e.target.value)}
        />
        <TextField label="Motivo (opcional)" value={motivo} error={erros.motivo} onChange={(e) => setMotivo(e.target.value)} />
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            Estender trial
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
