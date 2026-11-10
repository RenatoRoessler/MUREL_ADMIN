"use client";

import { Button } from "@/components/ui/Button";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { FiltrosBar } from "@/components/ui/FiltrosBar";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { metodoPagamentoLabel, statusPagamentoInfo } from "@/lib/format/status";
import type { FiltrosCobranca } from "@/lib/cobrancas";
import { METODO_PAGAMENTO, STATUS_PAGAMENTO } from "@/types/admin";
import { SeletorEmpresa } from "./SeletorEmpresa";

type Patch = Record<string, string | number | boolean | null | undefined>;

type FiltrosCobrancasProps = {
  filtros: FiltrosCobranca;
  onChange: (patch: Patch) => void;
  onLimpar: () => void;
  ocultarEmpresa?: boolean;
  erros?: Record<string, string>;
};

const numeroOuUndefined = (valor: string) => (valor === "" ? undefined : Number(valor));

export function FiltrosCobrancas({ filtros, onChange, onLimpar, ocultarEmpresa, erros = {} }: FiltrosCobrancasProps) {
  return (
    <>
      <FiltrosBar>
        <SelectField
          label="Situação"
          value={filtros.status ?? ""}
          onChange={(event) => onChange({ status: numeroOuUndefined(event.target.value) })}
        >
          <option value="">Todas</option>
          {Object.values(STATUS_PAGAMENTO).map((status) => (
            <option key={status} value={status}>
              {statusPagamentoInfo(status).label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Método"
          value={filtros.metodo ?? ""}
          onChange={(event) => onChange({ metodo: numeroOuUndefined(event.target.value) })}
        >
          <option value="">Todos</option>
          {Object.values(METODO_PAGAMENTO).map((metodo) => (
            <option key={metodo} value={metodo}>
              {metodoPagamentoLabel(metodo)}
            </option>
          ))}
        </SelectField>
        {ocultarEmpresa ? null : (
          <SeletorEmpresa value={filtros.empresaGuid} onChange={(empresaGuid) => onChange({ empresaGuid })} />
        )}
        <TextField
          label="Vencimento de"
          type="date"
          value={filtros.vencimentoDe ?? ""}
          onChange={(event) => onChange({ vencimentoDe: event.target.value })}
        />
        <TextField
          label="Vencimento até"
          type="date"
          value={filtros.vencimentoAte ?? ""}
          error={erros.vencimentoAte}
          onChange={(event) => onChange({ vencimentoAte: event.target.value })}
        />
        <TextField
          label="Pagamento de"
          type="date"
          value={filtros.pagamentoDe ?? ""}
          onChange={(event) => onChange({ pagamentoDe: event.target.value })}
        />
        <TextField
          label="Pagamento até"
          type="date"
          value={filtros.pagamentoAte ?? ""}
          error={erros.pagamentoAte}
          onChange={(event) => onChange({ pagamentoAte: event.target.value })}
        />
        <CheckboxField
          label="Somente em atraso"
          checked={filtros.emAtraso ?? false}
          onChange={(event) => onChange({ emAtraso: event.target.checked })}
        />
        <Button variant="ghost" onClick={onLimpar}>
          Limpar filtros
        </Button>
      </FiltrosBar>
    </>
  );
}
