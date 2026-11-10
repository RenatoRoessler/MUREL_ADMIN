"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { FiltrosBar, Mutado } from "@/components/ui/FiltrosBar";
import { SelectField } from "@/components/ui/SelectField";
import { StatCard } from "@/components/ui/StatCard";
import { TextField } from "@/components/ui/TextField";
import { useRecebimentos } from "@/hooks/admin/useDados";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { inicioDoDia, fimDoDia } from "@/lib/dateRange";
import { atalhosDePeriodo } from "@/lib/financeiro/periodos";
import { paraPontos, ticketMedio } from "@/lib/financeiro/series";
import { formatMoney } from "@/lib/format/money";
import { recebimentosFiltrosSchema } from "@/lib/schemas/filtros";
import { GraficoBarras } from "./GraficoBarras";
import { TabelaSerie } from "./TabelaSerie";

const Cartoes = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
  margin-bottom: ${({ theme }) => theme.space[4]}px;
`;

const Atalhos = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[2]}px;
  margin-bottom: ${({ theme }) => theme.space[3]}px;
`;

export function RecebimentosView() {
  const { filtros, atualizar } = useUrlFilters(recebimentosFiltrosSchema);
  const padrao = atalhosDePeriodo().esteMes;
  const de = filtros.de ?? padrao.de;
  const ate = filtros.ate ?? padrao.ate;

  const periodoInvalido = de > ate;
  const consulta = useRecebimentos({ de: inicioDoDia(de), ate: fimDoDia(ate), agrupar: filtros.agrupar }, !periodoInvalido);
  const dados = consulta.data;
  const pontos = paraPontos(dados?.periodos ?? []);
  const atalhos = atalhosDePeriodo();

  return (
    <>
      <Atalhos role="group" aria-label="Períodos rápidos">
        <Button variant="secondary" onClick={() => atualizar({ de: atalhos.esteMes.de, ate: atalhos.esteMes.ate })}>
          Este mês
        </Button>
        <Button variant="secondary" onClick={() => atualizar({ de: atalhos.mesPassado.de, ate: atalhos.mesPassado.ate })}>
          Mês passado
        </Button>
        <Button variant="secondary" onClick={() => atualizar({ de: atalhos.ultimos90.de, ate: atalhos.ultimos90.ate })}>
          Últimos 90 dias
        </Button>
      </Atalhos>
      <FiltrosBar>
        <TextField label="De" type="date" value={de} onChange={(e) => atualizar({ de: e.target.value })} />
        <TextField
          label="Até"
          type="date"
          value={ate}
          error={periodoInvalido ? "O fim do período deve ser depois do início." : undefined}
          onChange={(e) => atualizar({ ate: e.target.value })}
        />
        <SelectField label="Agrupar por" value={filtros.agrupar} onChange={(e) => atualizar({ agrupar: e.target.value })}>
          <option value="mes">Mês</option>
          <option value="dia">Dia</option>
        </SelectField>
      </FiltrosBar>

      {periodoInvalido ? (
        <Mutado>Corrija o período para ver os recebimentos.</Mutado>
      ) : consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : (
        <>
          <Cartoes>
            <StatCard label="Total recebido" value={formatMoney(dados?.total ?? 0)} tone="ok" large />
            <StatCard label="Quantidade" value={String(dados?.quantidade ?? 0)} />
            <StatCard
              label="Ticket médio"
              value={formatMoney(ticketMedio(dados?.total ?? 0, dados?.quantidade ?? 0))}
            />
          </Cartoes>
          <GraficoBarras pontos={pontos} titulo="Recebimentos por período" />
          <TabelaSerie
            caption="Recebimentos por período"
            rotuloPeriodo="Período"
            pontos={pontos}
            loading={consulta.isPending}
            vazio="Nenhum recebimento no período"
          />
        </>
      )}
    </>
  );
}
