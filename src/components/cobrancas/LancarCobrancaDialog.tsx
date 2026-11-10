"use client";

import { useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useAcoesCobranca } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { inicioDoDia } from "@/lib/dateRange";
import { metodoPagamentoLabel } from "@/lib/format/status";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { lancarCobrancaSchema, vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { METODO_PAGAMENTO } from "@/types/admin";
import { SeletorEmpresa } from "./SeletorEmpresa";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
`;

const Acoes = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space[2]}px;
`;

type LancarCobrancaDialogProps = {
  open: boolean;
  onClose: () => void;
  // Quando vem da ficha da empresa, a empresa já está definida.
  empresaGuid?: string;
};

export function LancarCobrancaDialog(props: LancarCobrancaDialogProps) {
  // Remontar a cada abertura limpa o formulário.
  return props.open ? <Formulario {...props} /> : null;
}

function Formulario({ open, onClose, empresaGuid: fixa }: LancarCobrancaDialogProps) {
  const { lancar } = useAcoesCobranca();
  const { executar, loading } = useExecutar();
  const [empresaGuid, setEmpresaGuid] = useState(fixa);
  const [valor, setValor] = useState("");
  const [vencimento, setVencimento] = useState("");
  const [metodo, setMetodo] = useState(String(METODO_PAGAMENTO.Pix));
  const [observacao, setObservacao] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = lancarCobrancaSchema.safeParse(
      vazioParaUndefined({ empresaGuid, valor, vencimento, metodoPagamento: metodo, observacao }),
    );
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const dados = resultado.data;
    const ok = await executar(
      () =>
        lancar.mutateAsync({
          empresaGuid: dados.empresaGuid,
          valor: dados.valor,
          vencimento: inicioDoDia(dados.vencimento) ?? dados.vencimento,
          metodoPagamento: dados.metodoPagamento,
          observacao: dados.observacao ?? null,
        }),
      "Cobrança lançada.",
    );
    if (ok) onClose();
  }

  return (
    <Modal open={open} title="Lançar cobrança" onClose={loading ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        {fixa ? null : <SeletorEmpresa value={empresaGuid} onChange={setEmpresaGuid} error={erros.empresaGuid} />}
        <TextField label="Valor (R$)" inputMode="decimal" value={valor} error={erros.valor} onChange={(e) => setValor(e.target.value)} />
        <TextField label="Vencimento" type="date" value={vencimento} error={erros.vencimento} onChange={(e) => setVencimento(e.target.value)} />
        <SelectField label="Método de pagamento" value={metodo} error={erros.metodoPagamento} onChange={(e) => setMetodo(e.target.value)}>
          {Object.values(METODO_PAGAMENTO).map((m) => (
            <option key={m} value={m}>
              {metodoPagamentoLabel(m)}
            </option>
          ))}
        </SelectField>
        <TextField label="Observação (opcional)" value={observacao} error={erros.observacao} onChange={(e) => setObservacao(e.target.value)} />
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            Lançar cobrança
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
