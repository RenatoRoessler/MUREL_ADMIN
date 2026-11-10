"use client";

import { useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { TextField } from "./TextField";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
`;

const Description = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space[2]}px;
`;

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  danger?: boolean;
  // Sem `motivo` o diálogo não pede texto; "opcional" e "obrigatorio" mostram o campo.
  motivo?: "opcional" | "obrigatorio";
  loading?: boolean;
  onConfirm: (motivo?: string) => void;
  onCancel: () => void;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  // Remontar a cada abertura zera o motivo digitado e o erro de validação.
  return props.open ? <ConfirmDialogAberto {...props} /> : null;
}

function ConfirmDialogAberto({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  danger = false,
  motivo,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string>();

  function enviar(event: FormEvent) {
    event.preventDefault();
    // `loading` impede reenvio enquanto a ação anterior não terminou.
    if (loading) return;
    const limpo = texto.trim();
    if (motivo === "obrigatorio" && !limpo) {
      setErro("Informe o motivo.");
      return;
    }
    onConfirm(motivo ? limpo || undefined : undefined);
  }

  return (
    <Modal open={open} title={title} onClose={loading ? () => {} : onCancel}>
      <Form onSubmit={enviar} noValidate>
        {description ? <Description>{description}</Description> : null}
        {motivo ? (
          <TextField
            label={motivo === "obrigatorio" ? "Motivo" : "Motivo (opcional)"}
            value={texto}
            error={erro}
            onChange={(event) => {
              setTexto(event.target.value);
              setErro(undefined);
            }}
          />
        ) : null}
        <Actions>
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant={danger ? "danger" : "primary"} loading={loading}>
            {confirmLabel}
          </Button>
        </Actions>
      </Form>
    </Modal>
  );
}
