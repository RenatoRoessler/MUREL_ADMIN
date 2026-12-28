"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { useResumoProspeccao } from "@/hooks/admin/useDados";
import { ROTULO_STATUS } from "@/lib/prospeccao";
import { STATUS_PROSPECT, type FiltrosProspeccao, type StatusProspect } from "@/types/admin";

const Caixa = styled.div`
  margin-top: ${({ theme }) => theme.space[4]}px;
  padding: ${({ theme }) => theme.space[6]}px ${({ theme }) => theme.space[4]}px;
  text-align: center;
  border: 1px dashed ${({ theme }) => theme.colors.faixaCinza};
  border-radius: ${({ theme }) => theme.radii.md};

  h2 {
    margin: 0;
    font-size: 1.0625rem;
  }
  p {
    margin: ${({ theme }) => theme.space[1]}px 0 ${({ theme }) => theme.space[3]}px;
    color: ${({ theme }) => theme.colors.nevoa};
  }
`;

const Acoes = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.space[2]}px;
`;

type ListaVaziaProps = {
  status: StatusProspect;
  filtros: FiltrosProspeccao;
  onTrocarAba: (status: StatusProspect) => void;
  onLimpar: () => void;
  onVerDisponiveis: () => void;
};

export function ListaVazia({ status, filtros, onTrocarAba, onLimpar, onVerDisponiveis }: ListaVaziaProps) {
  const filtrado = Boolean(filtros.busca || filtros.uf || filtros.cidade);
  // Onde a mesma busca tem resultado: o resumo com os filtros da tela, sem o status.
  const resumo = useResumoProspeccao(filtros, filtrado);
  const noutros = (resumo.data ?? []).filter(
    (i) => i.status !== status && i.status !== STATUS_PROSPECT.Convertido && i.quantidade > 0,
  );
  const rotulo = ROTULO_STATUS[status];

  if (filtrado) {
    return (
      <Caixa>
        <h2>Nenhum resultado em “{rotulo}”</h2>
        <p>{noutros.length > 0 ? "Encontrado em outro status:" : "Tente outra cidade ou outro nome."}</p>
        <Acoes>
          {noutros.map((i) => (
            <Button key={i.status} variant="secondary" onClick={() => onTrocarAba(i.status)}>
              {ROTULO_STATUS[i.status]} ({i.quantidade.toLocaleString("pt-BR")})
            </Button>
          ))}
          <Button variant="ghost" onClick={onLimpar}>
            Limpar filtros
          </Button>
        </Acoes>
      </Caixa>
    );
  }

  return (
    <Caixa>
      <h2>Nenhum prospect em “{rotulo}”</h2>
      <p>Eles aparecem aqui conforme os contatos são registrados.</p>
      {status === STATUS_PROSPECT.Novo && filtros.responsavelGuid ? (
        <Button variant="secondary" onClick={onVerDisponiveis}>
          Ver disponíveis
        </Button>
      ) : null}
    </Caixa>
  );
}
