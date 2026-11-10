"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { usePlanos } from "@/hooks/admin/useDados";
import { useAcoesAssinatura } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { inicioDoDia } from "@/lib/dateRange";
import { metodoPagamentoLabel } from "@/lib/format/status";
import { planoLabel, planosOrdenados } from "@/lib/plano";
import { alterarPlanoSchema } from "@/lib/schemas/assinatura";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { METODO_PAGAMENTO } from "@/types/admin";
import { Acoes, Form, Texto } from "./Dialogs.styles";

type AlterarPlanoDialogProps = {
  open: boolean;
  empresaGuid: string;
  nomeEmpresa: string;
  onClose: () => void;
};

export function AlterarPlanoDialog(props: AlterarPlanoDialogProps) {
  return props.open ? <Formulario {...props} /> : null;
}

function Formulario({ empresaGuid, nomeEmpresa, onClose }: AlterarPlanoDialogProps) {
  const planos = usePlanos();
  const { alterarPlano } = useAcoesAssinatura(empresaGuid);
  const { executar, loading } = useExecutar();
  const [plano, setPlano] = useState("");
  const [valor, setValor] = useState("");
  const [metodo, setMetodo] = useState(String(METODO_PAGAMENTO.Pix));
  const [vencimento, setVencimento] = useState("");
  const [motivo, setMotivo] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = alterarPlanoSchema.safeParse(
      vazioParaUndefined({
        planoAdesaoId: plano,
        valorContratado: valor,
        metodoPagamento: metodo,
        primeiroVencimento: vencimento,
        motivo,
      }),
    );
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const dados = resultado.data;
    const ok = await executar(
      () =>
        alterarPlano.mutateAsync({
          planoAdesaoId: dados.planoAdesaoId,
          valorContratado: dados.valorContratado ?? null,
          metodoPagamento: dados.metodoPagamento,
          primeiroVencimento: dados.primeiroVencimento ? (inicioDoDia(dados.primeiroVencimento) ?? null) : null,
          motivo: dados.motivo ?? null,
        }),
      "Plano alterado.",
    );
    if (ok) onClose();
  }

  return (
    <Modal open title="Alterar plano" onClose={loading ? () => {} : onClose}>
      {planos.isError ? (
        <ErrorState message="Não foi possível carregar os planos." onRetry={() => planos.refetch()} />
      ) : (
        <Form onSubmit={enviar} noValidate>
          <Texto>
            Empresa: <strong>{nomeEmpresa}</strong>.
          </Texto>
          <SelectField
            label="Plano"
            value={plano}
            error={erros.planoAdesaoId}
            disabled={planos.isPending}
            onChange={(e) => setPlano(e.target.value)}
          >
            <option value="">{planos.isPending ? "Carregando…" : "Escolha o plano"}</option>
            {planosOrdenados(planos.data ?? []).map((item) => (
              <option key={item.planoAdesaoId} value={item.planoAdesaoId}>
                {planoLabel(item)}
              </option>
            ))}
          </SelectField>
          <TextField
            label="Valor contratado (R$)"
            inputMode="decimal"
            value={valor}
            error={erros.valorContratado}
            hint="Vazio = valor atual do plano (promocional, quando houver)."
            onChange={(e) => setValor(e.target.value)}
          />
          <SelectField label="Método de pagamento" value={metodo} error={erros.metodoPagamento} onChange={(e) => setMetodo(e.target.value)}>
            {Object.values(METODO_PAGAMENTO).map((m) => (
              <option key={m} value={m}>
                {metodoPagamentoLabel(m)}
              </option>
            ))}
          </SelectField>
          <TextField
            label="Primeiro vencimento"
            type="date"
            value={vencimento}
            error={erros.primeiroVencimento}
            hint="Vazio = dia seguinte ao fim do trial (se ainda vale) ou hoje."
            onChange={(e) => setVencimento(e.target.value)}
          />
          <TextField label="Motivo (opcional)" value={motivo} error={erros.motivo} onChange={(e) => setMotivo(e.target.value)} />
          <Acoes>
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Alterar plano
            </Button>
          </Acoes>
        </Form>
      )}
    </Modal>
  );
}
