"use client";

import { useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useAcoesCobranca } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { inicioDoDia } from "@/lib/dateRange";
import { formatDate } from "@/lib/format/date";
import { formatMoney } from "@/lib/format/money";
import { metodoPagamentoLabel } from "@/lib/format/status";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { baixaCobrancaSchema, vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { METODO_PAGAMENTO, type Cobranca } from "@/types/admin";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
`;

const Resumo = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const Acoes = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space[2]}px;
`;

type BaixaCobrancaDialogProps = { cobranca: Cobranca | null; onClose: () => void };

export function BaixaCobrancaDialog({ cobranca, onClose }: BaixaCobrancaDialogProps) {
  return cobranca ? <Formulario cobranca={cobranca} onClose={onClose} /> : null;
}

function Formulario({ cobranca, onClose }: { cobranca: Cobranca; onClose: () => void }) {
  const { baixar } = useAcoesCobranca();
  const { executar, loading } = useExecutar();
  const [dataPagamento, setDataPagamento] = useState("");
  const [metodo, setMetodo] = useState(String(cobranca.metodoPagamento ?? METODO_PAGAMENTO.Pix));
  const [valorPago, setValorPago] = useState("");
  const [observacao, setObservacao] = useState("");
  const [gerarProxima, setGerarProxima] = useState(true);
  const [erros, setErros] = useState<Record<string, string>>({});

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = baixaCobrancaSchema.safeParse(
      vazioParaUndefined({ dataPagamento, metodoPagamento: metodo, valorPago, observacao, gerarProxima }),
    );
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const dados = resultado.data;
    const ok = await executar(
      () =>
        baixar.mutateAsync({
          cobrancaId: cobranca.cobrancaId,
          body: {
            dataPagamento: dados.dataPagamento ? (inicioDoDia(dados.dataPagamento) ?? null) : null,
            metodoPagamento: dados.metodoPagamento,
            valorPago: dados.valorPago ?? null,
            observacao: dados.observacao ?? null,
            gerarProxima: dados.gerarProxima,
          },
        }),
      "Baixa registrada.",
    );
    if (ok) onClose();
  }

  return (
    <Modal open title="Dar baixa na cobrança" onClose={loading ? () => {} : onClose}>
      <Form onSubmit={enviar} noValidate>
        <Resumo>
          Cobrança de {formatMoney(cobranca.valor)} com vencimento em {formatDate(cobranca.vencimento)}.
        </Resumo>
        <TextField
          label="Data do pagamento"
          type="date"
          value={dataPagamento}
          error={erros.dataPagamento}
          hint="Vazio = agora."
          onChange={(e) => setDataPagamento(e.target.value)}
        />
        <SelectField label="Método de pagamento" value={metodo} error={erros.metodoPagamento} onChange={(e) => setMetodo(e.target.value)}>
          {Object.values(METODO_PAGAMENTO).map((m) => (
            <option key={m} value={m}>
              {metodoPagamentoLabel(m)}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Valor pago (R$)"
          inputMode="decimal"
          value={valorPago}
          error={erros.valorPago}
          hint={`Vazio = valor da cobrança (${formatMoney(cobranca.valor)}).`}
          onChange={(e) => setValorPago(e.target.value)}
        />
        <TextField label="Observação (opcional)" value={observacao} error={erros.observacao} onChange={(e) => setObservacao(e.target.value)} />
        <CheckboxField
          label="Gerar a cobrança do próximo período"
          checked={gerarProxima}
          onChange={(e) => setGerarProxima(e.target.checked)}
        />
        <Resumo>Só tem efeito em cobranças do plano de uma assinatura ativa.</Resumo>
        <Acoes>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            Registrar baixa
          </Button>
        </Acoes>
      </Form>
    </Modal>
  );
}
