"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { formatPhone } from "@/lib/format/phone";
import { mapaUrl } from "@/lib/prospeccao";
import { STATUS_PROSPECT, type Prospect } from "@/types/admin";
import { ProximaAcao } from "./ProximaAcao";

export type AcoesItem = {
  onFicha: (prospect: Prospect) => void;
  onAdicionar: (prospect: Prospect) => void;
  onWhatsApp: (prospect: Prospect) => void;
  onLigar: (prospect: Prospect) => void;
  onResultado: (prospect: Prospect) => void;
};

const Linha = styled.li`
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) auto;
  gap: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[4]}px;
  align-items: center;
  padding: ${({ theme }) => theme.space[3]}px ${({ theme }) => theme.space[3] + 2}px;
  background: ${({ theme }) => theme.colors.superficieElevada};
  border-radius: ${({ theme }) => theme.radii.md};

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Nome = styled.button`
  padding: 0;
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  font-size: 1.0625rem;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

const Detalhe = styled.div`
  margin-top: 2px;
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.nevoa};
`;

const Fone = styled.span`
  white-space: nowrap;
`;

const Mapa = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[1] + 2}px;
  padding: 6px 8px 6px 0;
  margin: -4px 0;
  color: ${({ theme }) => theme.colors.giz};
  text-decoration: underline;
  text-decoration-color: ${({ theme }) => theme.colors.bordaControle};
  text-underline-offset: 3px;
  overflow-wrap: anywhere;

  &:hover {
    text-decoration-color: ${({ theme }) => theme.colors.amarelo};
  }

  svg {
    flex: none;
    color: ${({ theme }) => theme.colors.amarelo};
  }
`;

const Acoes = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space[2]}px;

  button {
    min-height: 44px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-column: 1 / -1;
  }
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    margin-top: ${({ theme }) => theme.space[1]}px;
  }
`;


const PinMapa = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M12 2a7.5 7.5 0 0 0-7.5 7.5C4.5 15 12 22 12 22s7.5-7 7.5-12.5A7.5 7.5 0 0 0 12 2Zm0 10.2a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z"
    />
  </svg>
);

const ATIVOS: readonly number[] = [STATUS_PROSPECT.Novo, STATUS_PROSPECT.EmContato, STATUS_PROSPECT.EmTeste];

type ItemProspectProps = {
  prospect: Prospect;
  acoes: AcoesItem;
  /** Mostra "Carteira: nome" (só faz sentido quando a lista mistura carteiras). */
  mostrarCarteira: boolean;
  adicionando?: boolean;
  hoje?: Date;
};

export function ItemProspect({ prospect: p, acoes, mostrarCarteira, adicionando, hoje }: ItemProspectProps) {
  const disponivel = p.status === STATUS_PROSPECT.Novo && !p.responsavelGuid;
  const emAtendimento = ATIVOS.includes(p.status) && Boolean(p.responsavelGuid);
  const cidadeUf = [p.cidade, p.uf].filter(Boolean).join("/");

  return (
    <Linha>
      <div>
        <Nome type="button" onClick={() => acoes.onFicha(p)}>
          {p.nome}
        </Nome>
        <Detalhe>
          {p.contatoNome ? `${p.contatoNome} · ` : ""}
          <Fone>{formatPhone(p.telefone)}</Fone>
        </Detalhe>
        {p.observacao ? (
          <Detalhe>
            <Mapa
              href={mapaUrl(p.observacao, p.cidade, p.uf)}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir no Google Maps"
              aria-label={`${p.observacao}, abrir no Google Maps`}
            >
              <PinMapa />
              <span>{p.observacao}</span>
            </Mapa>
          </Detalhe>
        ) : null}
        {cidadeUf ? <Detalhe>{cidadeUf}</Detalhe> : null}
        {mostrarCarteira && p.responsavelNome ? <Detalhe>Carteira: {p.responsavelNome}</Detalhe> : null}
      </div>
      <ProximaAcao prospect={p} hoje={hoje} />
      <Acoes>
        {disponivel ? (
          <Button variant="secondary" loading={adicionando} onClick={() => acoes.onAdicionar(p)}>
            Adicionar na minha carteira
          </Button>
        ) : emAtendimento ? (
          <>
            <Button onClick={() => acoes.onWhatsApp(p)}>WhatsApp</Button>
            <Button variant="secondary" onClick={() => acoes.onLigar(p)}>
              Ligar
            </Button>
            <Button variant="secondary" onClick={() => acoes.onResultado(p)}>
              Registrar resultado
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => acoes.onFicha(p)}>
            Ver ficha
          </Button>
        )}
      </Acoes>
    </Linha>
  );
}
