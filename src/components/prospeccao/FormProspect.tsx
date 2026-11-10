"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { UFS } from "@/lib/estados";
import { formatCnpj } from "@/lib/format/cnpj";
import { formatPhone } from "@/lib/format/phone";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { prospectSchema } from "@/lib/schemas/prospect";
import type { Prospect } from "@/types/admin";
import { Acoes, Form } from "../assinaturas/Dialogs.styles";

type FormProspectProps = {
  open: boolean;
  // Sem `prospect` o formulário cria; com ele, edita.
  prospect?: Prospect | null;
  onClose: () => void;
};

export function FormProspect(props: FormProspectProps) {
  return props.open ? <Formulario {...props} /> : null;
}

function Formulario({ prospect, onClose }: FormProspectProps) {
  const { criar, atualizar } = useAcoesProspect();
  const { executar, loading } = useExecutar();
  const editando = Boolean(prospect);

  const [campos, setCampos] = useState({
    nome: prospect?.nome ?? "",
    cnpj: prospect?.cnpj ? formatCnpj(prospect.cnpj) : "",
    contatoNome: prospect?.contatoNome ?? "",
    email: prospect?.email ?? "",
    telefone: prospect?.telefone ? formatPhone(prospect.telefone) : "",
    cidade: prospect?.cidade ?? "",
    uf: prospect?.uf ?? "",
    observacao: prospect?.observacao ?? "",
  });
  const [erros, setErros] = useState<Record<string, string>>({});

  const campo = (nome: keyof typeof campos) => ({
    value: campos[nome],
    error: erros[nome],
    onChange: (event: { target: { value: string } }) => setCampos((atual) => ({ ...atual, [nome]: event.target.value })),
  });

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = prospectSchema.safeParse(vazioParaUndefined(campos));
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const d = resultado.data;
    const body = {
      nome: d.nome,
      cnpj: d.cnpj ?? null,
      contatoNome: d.contatoNome ?? null,
      email: d.email ?? null,
      telefone: d.telefone ?? null,
      cidade: d.cidade ?? null,
      uf: d.uf ?? null,
      observacao: d.observacao ?? null,
    };
    const ok = prospect
      ? await executar(() => atualizar.mutateAsync({ prospectId: prospect.prospectId, body }), "Prospect atualizado.")
      : await executar(() => criar.mutateAsync(body), "Prospect criado.");
    if (ok) onClose();
  }

  return (
    <Modal open title={editando ? "Editar prospect" : "Novo prospect"} onClose={loading ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        <TextField label="Nome da empresa" {...campo("nome")} />
        <TextField label="CNPJ (opcional)" inputMode="numeric" {...campo("cnpj")} />
        <TextField label="Contato (opcional)" {...campo("contatoNome")} />
        <TextField label="E-mail (opcional)" type="email" {...campo("email")} />
        <TextField label="Telefone com DDD (opcional)" inputMode="tel" {...campo("telefone")} />
        <TextField label="Cidade (opcional)" {...campo("cidade")} />
        <SelectField label="UF (opcional)" {...campo("uf")}>
          <option value="">—</option>
          {UFS.map((uf) => (
            <option key={uf} value={uf}>
              {uf}
            </option>
          ))}
        </SelectField>
        <TextField label="Observação (opcional)" {...campo("observacao")} />
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            {editando ? "Salvar" : "Criar prospect"}
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
