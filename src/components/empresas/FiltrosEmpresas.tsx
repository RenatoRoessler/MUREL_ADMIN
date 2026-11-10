"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { FiltrosBar } from "@/components/ui/FiltrosBar";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { usePlanos } from "@/hooks/admin/useDados";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { statusAssinaturaInfo } from "@/lib/format/status";
import { planoLabel, planosOrdenados } from "@/lib/plano";
import { STATUS_ASSINATURA, type ListarEmpresasParams } from "@/types/admin";

type Patch = Record<string, string | number | boolean | null | undefined>;

type FiltrosEmpresasProps = {
  filtros: ListarEmpresasParams;
  onChange: (patch: Patch) => void;
  onLimpar: () => void;
};

const numeroOuUndefined = (valor: string) => (valor === "" ? undefined : Number(valor));

export function FiltrosEmpresas({ filtros, onChange, onLimpar }: FiltrosEmpresasProps) {
  const planos = usePlanos();
  const [texto, setTexto] = useState(filtros.busca ?? "");
  const busca = useDebouncedValue(texto.trim(), 300);

  // A busca só vai para a URL depois da pausa na digitação (300 ms); o guard evita laço com o próprio valor da URL.
  useEffect(() => {
    if (busca !== (filtros.busca ?? "")) onChange({ busca });
  }, [busca, filtros.busca, onChange]);

  return (
    <FiltrosBar>
      <TextField label="Buscar" placeholder="Nome ou CNPJ" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <SelectField
        label="Situação"
        value={filtros.status ?? ""}
        onChange={(e) => onChange({ status: numeroOuUndefined(e.target.value) })}
      >
        <option value="">Todas</option>
        {Object.values(STATUS_ASSINATURA).map((status) => (
          <option key={status} value={status}>
            {statusAssinaturaInfo(status).label}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Plano"
        value={filtros.planoAdesaoId ?? ""}
        onChange={(e) => onChange({ planoAdesaoId: numeroOuUndefined(e.target.value) })}
      >
        <option value="">Todos</option>
        {planosOrdenados(planos.data ?? []).map((plano) => (
          <option key={plano.planoAdesaoId} value={plano.planoAdesaoId}>
            {planoLabel(plano)}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Vencendo em (dias)"
        inputMode="numeric"
        value={filtros.vencendoEmDias ?? ""}
        onChange={(e) => onChange({ vencendoEmDias: numeroOuUndefined(e.target.value.replace(/\D/g, "")) })}
      />
      <CheckboxField
        label="Somente inadimplentes"
        checked={filtros.inadimplente ?? false}
        onChange={(e) => onChange({ inadimplente: e.target.checked })}
      />
      <CheckboxField
        label="Incluir conveniadas"
        checked={filtros.incluirConveniadas ?? false}
        onChange={(e) => onChange({ incluirConveniadas: e.target.checked })}
      />
      <Button
        variant="ghost"
        onClick={() => {
          setTexto("");
          onLimpar();
        }}
      >
        Limpar filtros
      </Button>
    </FiltrosBar>
  );
}
