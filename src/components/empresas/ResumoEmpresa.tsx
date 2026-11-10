"use client";

import styled from "styled-components";
import { Mono, Mutado } from "@/components/ui/FiltrosBar";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCnpj } from "@/lib/format/cnpj";
import { formatDate, formatDateTime } from "@/lib/format/date";
import { formatMoney } from "@/lib/format/money";
import { formatPhone } from "@/lib/format/phone";
import { tipoEmpresaLabel } from "@/lib/format/tipoEmpresa";
import { statusAssinaturaInfo } from "@/lib/format/status";
import type { EmpresaDetalhe } from "@/types/admin";

const Secao = styled.section`
  margin-bottom: ${({ theme }) => theme.space[5]}px;
`;

const Titulo = styled.h2`
  margin: 0 0 ${({ theme }) => theme.space[3]}px;
  font-size: 1.0625rem;
`;

const Lista = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
  margin: 0;

  dt {
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.colors.nevoa};
  }

  dd {
    margin: 2px 0 0;
  }
`;

const Cartoes = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: ${({ theme }) => theme.space[3]}px;
`;

function Item({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const vazio = <Mutado>—</Mutado>;

function endereco(e: EmpresaDetalhe): string {
  const rua = [e.logradouro, e.numero].filter(Boolean).join(", ");
  const cidade = [e.cidade, e.estado].filter(Boolean).join("/");
  return [rua, e.bairro, cidade, e.cep].filter(Boolean).join(" · ");
}

export function ResumoEmpresa({ empresa }: { empresa: EmpresaDetalhe }) {
  const assinatura = statusAssinaturaInfo(empresa.statusAssinatura);

  return (
    <>
      <Secao>
        <Titulo>Cadastro</Titulo>
        <Lista>
          <Item rotulo="Razão social">{empresa.razaoSocial}</Item>
          <Item rotulo="Nome fantasia">{empresa.nomeFantasia || vazio}</Item>
          <Item rotulo="CNPJ">
            <Mono>{formatCnpj(empresa.cnpj)}</Mono>
          </Item>
          <Item rotulo="Tipo">{tipoEmpresaLabel(empresa.tipoEmpresa)}</Item>
          <Item rotulo="Endereço">{endereco(empresa) || vazio}</Item>
          <Item rotulo="Telefone">{empresa.telefone ? formatPhone(empresa.telefone) : vazio}</Item>
          <Item rotulo="Site">{empresa.site || vazio}</Item>
          <Item rotulo="Situação">
            <StatusBadge label={empresa.ativo ? "Ativa" : "Inativa"} tone={empresa.ativo ? "ok" : "neutro"} />
          </Item>
          <Item rotulo="Cliente desde">{formatDate(empresa.dataCriacao)}</Item>
        </Lista>
      </Secao>

      <Secao>
        <Titulo>Assinatura</Titulo>
        <Lista>
          <Item rotulo="Situação">
            <StatusBadge label={assinatura.label} tone={assinatura.tone} />
          </Item>
          <Item rotulo="Plano">{empresa.plano || vazio}</Item>
          <Item rotulo="Valor contratado">{formatMoney(empresa.valorContratado)}</Item>
          <Item rotulo="Início">{formatDate(empresa.dataInicioAssinatura)}</Item>
          <Item rotulo="Fim do trial">{formatDate(empresa.dataFimTrial)}</Item>
          <Item rotulo="Próxima cobrança">{formatDate(empresa.dataProximaCobranca)}</Item>
          <Item rotulo="Validade (meses)">{empresa.validadeDuracaoMeses ?? vazio}</Item>
          <Item rotulo="Cancelada em">{formatDate(empresa.dataCancelamento)}</Item>
          <Item rotulo="Motivo do cancelamento">{empresa.motivoCancelamento || vazio}</Item>
        </Lista>
      </Secao>

      <Secao>
        <Titulo>Uso do sistema</Titulo>
        <Cartoes>
          <StatCard label="Usuários ativos" value={String(empresa.uso.usuariosAtivos)} />
          <StatCard label="Mensalistas ativos" value={String(empresa.uso.mensalistasAtivos)} />
          <StatCard label="Veículos no pátio" value={String(empresa.uso.veiculosNoPatio)} />
          <StatCard label="Entradas (30 dias)" value={String(empresa.uso.entradasUltimos30Dias)} />
          <StatCard label="Última entrada" value={empresa.uso.ultimaEntrada ? formatDateTime(empresa.uso.ultimaEntrada) : "Sem uso"} />
        </Cartoes>
      </Secao>
    </>
  );
}
