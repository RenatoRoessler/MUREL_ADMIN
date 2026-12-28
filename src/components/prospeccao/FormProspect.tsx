"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useToast } from "@/hooks/useToast";
import { ApiError } from "@/lib/api/errors";
import { NOMES_UF, UFS } from "@/lib/estados";
import { maskPhone } from "@/lib/format/phone";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { novoProspectSchema } from "@/lib/schemas/prospect";
import { Acoes, Form } from "../assinaturas/Dialogs.styles";

type FormProspectProps = {
  open: boolean;
  onClose: () => void;
  /** Chamado depois de salvar, para a tela mostrar o prospect na carteira de quem cadastrou. */
  onCriado?: () => void;
};

export function FormProspect(props: FormProspectProps) {
  return props.open ? <Formulario {...props} /> : null;
}

const VAZIO = { nome: "", telefone: "", observacao: "", cidade: "", uf: "" };

function Formulario({ onClose, onCriado }: FormProspectProps) {
  const toast = useToast();
  const { criar } = useAcoesProspect();
  const [campos, setCampos] = useState(VAZIO);
  const [erros, setErros] = useState<Record<string, string>>({});

  const campo = (nome: keyof typeof VAZIO, mascara?: (valor: string) => string) => ({
    value: campos[nome],
    error: erros[nome],
    onChange: (event: { target: { value: string } }) =>
      setCampos((atual) => ({ ...atual, [nome]: mascara ? mascara(event.target.value) : event.target.value })),
  });

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = novoProspectSchema.safeParse(vazioParaUndefined(campos));
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const d = resultado.data;
    try {
      await criar.mutateAsync({
        nome: d.nome,
        telefone: d.telefone,
        observacao: d.observacao ?? null,
        cidade: d.cidade,
        uf: d.uf,
      });
      toast.sucesso("Prospect salvo na sua carteira.");
      onCriado?.();
      onClose();
    } catch (erro) {
      const mensagem = erro instanceof ApiError ? erro.message : "Ocorreu um erro inesperado.";
      // Telefone repetido: o servidor diz em quem já está cadastrado; a mensagem fica junto do campo.
      if (/telefone/i.test(mensagem)) setErros({ telefone: mensagem });
      else toast.erro(mensagem);
    }
  }

  const enviando = criar.isPending;
  return (
    <Modal open title="Novo prospect" onClose={enviando ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        <TextField label="Empresa" autoComplete="off" {...campo("nome")} />
        <TextField label="WhatsApp" type="tel" inputMode="tel" placeholder="(19) 99999-9999" {...campo("telefone", maskPhone)} />
        <TextField label="Endereço (opcional)" placeholder="Rua, número e bairro" {...campo("observacao")} />
        <TextField label="Cidade" {...campo("cidade")} />
        <SelectField label="Estado" {...campo("uf")}>
          <option value="">Escolha o estado</option>
          {UFS.map((uf) => (
            <option key={uf} value={uf}>
              {NOMES_UF[uf]}
            </option>
          ))}
        </SelectField>
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button type="submit" loading={enviando}>
            Salvar prospect
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
