"use client";

import { useId, useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Mutado } from "@/components/ui/FiltrosBar";
import { TextField } from "@/components/ui/TextField";
import { useEmpresa, useEmpresas } from "@/hooks/admin/useDados";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatCnpj } from "@/lib/format/cnpj";

const Lista = styled.ul`
  margin: ${({ theme }) => theme.space[1]}px 0 0;
  padding: 0;
  list-style: none;
  border: 1px solid ${({ theme }) => theme.colors.asfalto3};
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
`;

const Opcao = styled.button`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto};
  color: inherit;
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.asfalto3};
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.asfalto3};
  }
`;

const Escolhida = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[2]}px;
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  background: ${({ theme }) => theme.colors.asfalto};
  border: 1px solid ${({ theme }) => theme.colors.bordaControle};
  border-radius: ${({ theme }) => theme.radii.md};
`;

type SeletorEmpresaProps = {
  label?: string;
  value?: string;
  onChange: (empresaGuid: string | undefined) => void;
  error?: string;
};

// Escolha de empresa por busca remota: a base pode crescer, então não carrega todas de uma vez.
export function SeletorEmpresa({ label = "Empresa", value, onChange, error }: SeletorEmpresaProps) {
  const listaId = useId();
  const [texto, setTexto] = useState("");
  const busca = useDebouncedValue(texto.trim(), 300);

  const escolhida = useEmpresa(value ?? "");
  const resultados = useEmpresas({ busca: busca || undefined, incluirConveniadas: true, tamanhoPagina: 8 });

  if (value) {
    const nome = escolhida.data?.nomeFantasia || escolhida.data?.razaoSocial;
    return (
      <div>
        <Mutado as="span" id={`${listaId}-rotulo`}>
          {label}
        </Mutado>
        <Escolhida>
          <span aria-labelledby={`${listaId}-rotulo`}>{escolhida.isPending ? "Carregando…" : (nome ?? value)}</span>
          <Button variant="ghost" onClick={() => onChange(undefined)}>
            Trocar
          </Button>
        </Escolhida>
      </div>
    );
  }

  const itens = resultados.data?.items ?? [];

  return (
    <div>
      <TextField
        label={label}
        value={texto}
        error={error}
        hint="Busque pelo nome ou CNPJ."
        autoComplete="off"
        onChange={(event) => setTexto(event.target.value)}
      />
      {texto.trim() ? (
        <Lista aria-label="Empresas encontradas">
          {resultados.isFetching && itens.length === 0 ? <Mutado as="li">Buscando…</Mutado> : null}
          {!resultados.isFetching && itens.length === 0 ? <Mutado as="li">Nenhuma empresa encontrada.</Mutado> : null}
          {itens.map((empresa) => (
            <li key={empresa.empresaGuid}>
              <Opcao
                type="button"
                onClick={() => {
                  onChange(empresa.empresaGuid);
                  setTexto("");
                }}
              >
                <span>{empresa.nomeFantasia || empresa.razaoSocial}</span>
                <Mutado>{formatCnpj(empresa.cnpj)}</Mutado>
              </Opcao>
            </li>
          ))}
        </Lista>
      ) : null}
    </div>
  );
}
