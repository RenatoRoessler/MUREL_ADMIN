"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { LIMITE_ATENCAO_DIAS, LIMITE_URGENTE_DIAS } from "@/lib/trials";

const Barra = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: ${({ theme }) => theme.space[2]}px;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

const Campo = styled.div`
  width: 180px;
`;

type Patch = Record<string, string | number | boolean | null | undefined>;

type FiltrosTrialsProps = {
  filtros: { vencendoEmDias?: number; vencidos?: boolean };
  onChange: (patch: Patch) => void;
};

export function FiltrosTrials({ filtros, onChange }: FiltrosTrialsProps) {
  const todos = !filtros.vencidos && filtros.vencendoEmDias === undefined;
  const atalho = (rotulo: string, ativo: boolean, patch: Patch) => (
    <Button variant={ativo ? "primary" : "secondary"} aria-pressed={ativo} onClick={() => onChange(patch)}>
      {rotulo}
    </Button>
  );

  return (
    <Barra role="group" aria-label="Filtros de trials">
      {atalho("Todos", todos, { vencidos: undefined, vencendoEmDias: undefined })}
      {atalho(`${LIMITE_URGENTE_DIAS} dias`, filtros.vencendoEmDias === LIMITE_URGENTE_DIAS, {
        vencidos: undefined,
        vencendoEmDias: LIMITE_URGENTE_DIAS,
      })}
      {atalho(`${LIMITE_ATENCAO_DIAS} dias`, filtros.vencendoEmDias === LIMITE_ATENCAO_DIAS, {
        vencidos: undefined,
        vencendoEmDias: LIMITE_ATENCAO_DIAS,
      })}
      {atalho("Vencidos", Boolean(filtros.vencidos), { vencendoEmDias: undefined, vencidos: true })}
      <Campo>
        <TextField
          label="Vencendo em (dias)"
          inputMode="numeric"
          value={filtros.vencendoEmDias ?? ""}
          onChange={(e) => {
            const digitos = e.target.value.replace(/\D/g, "");
            onChange({ vencidos: undefined, vencendoEmDias: digitos === "" ? undefined : Number(digitos) });
          }}
        />
      </Campo>
    </Barra>
  );
}
