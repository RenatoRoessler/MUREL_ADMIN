"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLoginFlow } from "@/hooks/useLoginFlow";
import { queryKeys } from "@/lib/queryKeys";
import { codigoSchema, errosPorCampo } from "@/lib/schemas/autenticacao";
import { AuthCard } from "./AuthCard";
import { CodigoInput } from "./CodigoInput";
import { Alerta, Form, Links } from "./FormularioAuth.styles";
import { QrCodeSetup } from "./QrCodeSetup";

export function ConfigurarDoisFatoresForm() {
  const next = useSearchParams().get("next");
  const queryClient = useQueryClient();
  const { carregarConfiguracao, confirmarConfiguracao, carregando, erro, esperaRestante } = useLoginFlow(next);
  const [codigo, setCodigo] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  // Cada chamada gera um segredo novo no servidor. O cache sem revalidação garante uma única geração: nem
  // o foco na janela, nem a remontagem do React em desenvolvimento podem trocar o QR que o usuário escaneou.
  const configuracao = useQuery({
    queryKey: queryKeys.setup2fa,
    queryFn: carregarConfiguracao,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = codigoSchema.safeParse({ codigo });
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    const ok = await confirmarConfiguracao(resultado.data.codigo);
    // O segredo não precisa continuar em memória depois de confirmado.
    if (ok) queryClient.removeQueries({ queryKey: queryKeys.setup2fa });
  }

  return (
    <AuthCard
      title="Configurar verificação em duas etapas"
      subtitle="Cadastre a conta no app autenticador e confirme com o código que ele mostrar."
    >
      {configuracao.isPending ? <Skeleton height="260px" /> : null}
      {configuracao.isError ? (
        <ErrorState message={configuracao.error.message} onRetry={() => configuracao.refetch()} />
      ) : null}
      {configuracao.data ? (
        <Form onSubmit={enviar} noValidate>
          <QrCodeSetup otpAuthUri={configuracao.data.otpAuthUri} segredo={configuracao.data.segredo} />
          <CodigoInput value={codigo} onChange={setCodigo} error={erros.codigo} />
          {erro ? (
            <Alerta $tom="erro" role="alert">
              {erro}
            </Alerta>
          ) : null}
          <Button type="submit" loading={carregando} disabled={carregando || esperaRestante > 0}>
            {esperaRestante > 0 ? `Aguarde ${esperaRestante}s` : "Confirmar e entrar"}
          </Button>
        </Form>
      ) : null}
      <Links>
        <Link href="/login">Voltar ao login</Link>
      </Links>
    </AuthCard>
  );
}
