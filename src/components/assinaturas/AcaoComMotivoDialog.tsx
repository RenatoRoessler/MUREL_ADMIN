"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { useAcoesAssinatura } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { acaoComMotivoSchema } from "@/lib/schemas/assinatura";
import { Acoes, Form, Texto } from "./Dialogs.styles";

export type AcaoComMotivo = "cancelar" | "cortesia" | "bloquear" | "reativar";

const CONFIG: Record<
  AcaoComMotivo,
  { titulo: string; descricao: string; confirmar: string; sucesso: string; destrutiva: boolean }
> = {
  cancelar: {
    titulo: "Cancelar assinatura",
    descricao: "A empresa perde o acesso conforme as regras do cancelamento.",
    confirmar: "Cancelar assinatura",
    sucesso: "Assinatura cancelada.",
    destrutiva: true,
  },
  bloquear: {
    titulo: "Bloquear assinatura",
    descricao: "A empresa fica impedida de usar o sistema até ser reativada.",
    confirmar: "Bloquear",
    sucesso: "Assinatura bloqueada.",
    destrutiva: true,
  },
  cortesia: {
    titulo: "Conceder cortesia",
    descricao: "A empresa passa a usar o sistema sem cobrança.",
    confirmar: "Conceder cortesia",
    sucesso: "Cortesia concedida.",
    destrutiva: false,
  },
  reativar: {
    titulo: "Reativar assinatura",
    descricao: "A empresa volta a ter acesso ao sistema.",
    confirmar: "Reativar",
    sucesso: "Assinatura reativada.",
    destrutiva: false,
  },
};

type AcaoComMotivoDialogProps = {
  acao: AcaoComMotivo | null;
  empresaGuid: string;
  nomeEmpresa: string;
  onClose: () => void;
};

export function AcaoComMotivoDialog(props: AcaoComMotivoDialogProps) {
  // Remontar por ação limpa motivo e confirmação digitada.
  return props.acao ? <Formulario key={props.acao} {...props} acao={props.acao} /> : null;
}

function Formulario({ acao, empresaGuid, nomeEmpresa, onClose }: AcaoComMotivoDialogProps & { acao: AcaoComMotivo }) {
  const config = CONFIG[acao];
  const { comMotivo } = useAcoesAssinatura(empresaGuid);
  const { executar, loading } = useExecutar();
  const [motivo, setMotivo] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  // Ações destrutivas pedem para digitar o nome da empresa: impede o clique distraído.
  const confirmaNome = config.destrutiva;
  const nomeConfere = !confirmaNome || confirmacao.trim().toLowerCase() === nomeEmpresa.trim().toLowerCase();

  async function enviar(event: FormEvent) {
    event.preventDefault();
    if (!nomeConfere) {
      setErros({ confirmacao: "Digite o nome da empresa para confirmar." });
      return;
    }
    const resultado = acaoComMotivoSchema.safeParse({ motivo: motivo || undefined });
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const ok = await executar(
      () => comMotivo.mutateAsync({ acao, motivo: resultado.data.motivo }),
      config.sucesso,
    );
    if (ok) onClose();
  }

  return (
    <Modal open title={config.titulo} onClose={loading ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        <Texto>
          {config.descricao} Empresa: <strong>{nomeEmpresa}</strong>.
        </Texto>
        <TextField label="Motivo" value={motivo} error={erros.motivo} onChange={(e) => setMotivo(e.target.value)} />
        {confirmaNome ? (
          <TextField
            label={`Digite "${nomeEmpresa}" para confirmar`}
            value={confirmacao}
            error={erros.confirmacao}
            autoComplete="off"
            onChange={(e) => setConfirmacao(e.target.value)}
          />
        ) : null}
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Voltar
          </Button>
          <Button type="submit" variant={config.destrutiva ? "danger" : "primary"} loading={loading}>
            {config.confirmar}
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
