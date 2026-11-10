"use client";

import styled from "styled-components";
import { ErrorState } from "@/components/ui/ErrorState";
import { FiltrosBar } from "@/components/ui/FiltrosBar";
import { SelectField } from "@/components/ui/SelectField";
import { StatCard } from "@/components/ui/StatCard";
import { usePrevisao } from "@/hooks/admin/useDados";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { paraPontos } from "@/lib/financeiro/series";
import { formatMoney } from "@/lib/format/money";
import { previsaoFiltrosSchema } from "@/lib/schemas/filtros";
import { GraficoBarras } from "./GraficoBarras";
import { TabelaSerie } from "./TabelaSerie";

const Cartoes = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

const OPCOES_MESES = Array.from({ length: 12 }, (_, i) => i + 1);

export function PrevisaoView() {
  const { filtros, atualizar } = useUrlFilters(previsaoFiltrosSchema);
  const consulta = usePrevisao({ meses: filtros.meses });
  const dados = consulta.data;
  const pontos = paraPontos(dados?.meses ?? []);

  return (
    <>
      <FiltrosBar>
        <SelectField label="Meses à frente" value={filtros.meses} onChange={(e) => atualizar({ meses: Number(e.target.value) })}>
          {OPCOES_MESES.map((m) => (
            <option key={m} value={m}>
              {m} {m === 1 ? "mês" : "meses"}
            </option>
          ))}
        </SelectField>
      </FiltrosBar>

      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : (
        <>
          <Cartoes>
            <StatCard
              label="Em atraso"
              value={formatMoney(dados?.emAtraso ?? 0)}
              tone={(dados?.emAtraso ?? 0) > 0 ? "alerta" : "neutro"}
              href="/financeiro/inadimplentes"
            />
            <StatCard label="Cobranças em atraso" value={String(dados?.quantidadeEmAtraso ?? 0)} />
            <StatCard label="Total previsto" value={formatMoney(dados?.totalPrevisto ?? 0)} tone="ok" large />
          </Cartoes>
          <GraficoBarras pontos={pontos} titulo="Previsão de receita por mês" />
          <TabelaSerie
            caption="Previsão de receita por mês"
            rotuloPeriodo="Mês"
            pontos={pontos}
            loading={consulta.isPending}
            vazio="Sem previsão para o período"
          />
        </>
      )}
    </>
  );
}
