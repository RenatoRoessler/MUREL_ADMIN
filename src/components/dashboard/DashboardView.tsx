"use client";

import styled from "styled-components";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Mutado } from "@/components/ui/FiltrosBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useDashboard } from "@/hooks/admin/useDados";
import { SECOES, formatarValor } from "./indicadores";
import { DistribuicaoAssinaturas } from "./DistribuicaoAssinaturas";

const Cabecalho = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]}px;
`;

const Secao = styled.section`
  margin-bottom: ${({ theme }) => theme.space[5]}px;
`;

const Titulo = styled.h2`
  margin: 0 0 ${({ theme }) => theme.space[3]}px;
  font-size: 1.0625rem;
`;

const Grade = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
`;

const hora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function DashboardView() {
  const consulta = useDashboard();
  const dashboard = consulta.data;

  return (
    <>
      <Cabecalho>
        <PageHeader title="Visão geral" description="Resumo da operação da Murel." />
        <div>
          {consulta.dataUpdatedAt ? <Mutado>Atualizado às {hora.format(consulta.dataUpdatedAt)} </Mutado> : null}
          <Button variant="secondary" loading={consulta.isFetching && !consulta.isPending} onClick={() => consulta.refetch()}>
            Atualizar
          </Button>
        </div>
      </Cabecalho>

      {consulta.isError ? (
        <ErrorState message={consulta.error.message} onRetry={() => consulta.refetch()} />
      ) : consulta.isPending || !dashboard ? (
        <Skeleton height="16rem" />
      ) : (
        <>
          {SECOES.map((secao) => (
            <Secao key={secao.id} aria-labelledby={`secao-${secao.id}`}>
              <Titulo id={`secao-${secao.id}`}>{secao.titulo}</Titulo>
              <Grade>
                {secao.indicadores.map((indicador) => {
                  const valor = indicador.valor(dashboard);
                  return (
                    <StatCard
                      key={indicador.id}
                      label={indicador.rotulo}
                      value={formatarValor(valor, indicador.formato)}
                      tone={valor > 0 && indicador.tomSeMaiorQueZero ? indicador.tomSeMaiorQueZero : "neutro"}
                      large={indicador.grande}
                      href={indicador.destino}
                    />
                  );
                })}
              </Grade>
              {secao.id === "assinaturas" ? (
                <>
                  <Titulo as="h3">Por situação</Titulo>
                  <DistribuicaoAssinaturas itens={dashboard.assinaturasPorStatus} />
                </>
              ) : null}
            </Secao>
          ))}
        </>
      )}
    </>
  );
}
