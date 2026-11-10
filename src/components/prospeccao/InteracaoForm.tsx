"use client";

import { useState, type FormEvent } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useAcoesProspect } from "@/hooks/admin/useMutacoes";
import { useExecutar } from "@/hooks/useExecutar";
import { errosPorCampo } from "@/lib/schemas/autenticacao";
import { vazioParaUndefined } from "@/lib/schemas/cobrancas";
import { interacaoSchema } from "@/lib/schemas/prospect";

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[3]}px;
  max-width: 560px;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

export function InteracaoForm({ prospectId }: { prospectId: number }) {
  const { registrarInteracao } = useAcoesProspect();
  const { executar, loading } = useExecutar();
  const [anotacao, setAnotacao] = useState("");
  const [data, setData] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = interacaoSchema.safeParse(vazioParaUndefined({ anotacao, data }));
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const d = resultado.data;
    const ok = await executar(
      () =>
        registrarInteracao.mutateAsync({
          prospectId,
          // Vazio = agora (o back aplica o padrão).
          body: { anotacao: d.anotacao, data: d.data ? new Date(d.data).toISOString() : null },
        }),
      "Interação registrada.",
    );
    if (ok) {
      setAnotacao("");
      setData("");
    }
  }

  return (
    <Form onSubmit={enviar} noValidate>
      <TextField label="Anotação" value={anotacao} error={erros.anotacao} onChange={(e) => setAnotacao(e.target.value)} />
      <TextField
        label="Quando aconteceu"
        type="datetime-local"
        value={data}
        error={erros.data}
        hint="Vazio = agora."
        onChange={(e) => setData(e.target.value)}
      />
      <div>
        <Button type="submit" loading={loading}>
          Registrar interação
        </Button>
      </div>
    </Form>
  );
}
