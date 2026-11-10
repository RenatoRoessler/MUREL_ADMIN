"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { useLoginFlow } from "@/hooks/useLoginFlow";
import { getStep } from "@/lib/auth";
import { codigoSchema, errosPorCampo } from "@/lib/schemas/autenticacao";
import { AuthCard } from "./AuthCard";
import { CodigoInput } from "./CodigoInput";
import { Alerta, Form, Links } from "./FormularioAuth.styles";

export function VerificarCodigoForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { verificarCodigo, carregando, erro, esperaRestante } = useLoginFlow(next);
  const [codigo, setCodigo] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  // Sem etapa em andamento (aba nova, etapa vencida) não há o que verificar: recomeça pelo login.
  useEffect(() => {
    if (getStep()?.kind !== "2fa") router.replace("/login?aviso=etapa-expirada");
  }, [router]);

  function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = codigoSchema.safeParse({ codigo });
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    void verificarCodigo(resultado.data.codigo);
  }

  return (
    <AuthCard title="Verificação em duas etapas" subtitle="Digite o código de 6 dígitos do seu app autenticador.">
      <Form onSubmit={enviar} noValidate>
        <CodigoInput value={codigo} onChange={setCodigo} error={erros.codigo} autoFocus />
        {erro ? (
          <Alerta $tom="erro" role="alert">
            {erro}
          </Alerta>
        ) : null}
        <Button type="submit" loading={carregando} disabled={carregando || esperaRestante > 0}>
          {esperaRestante > 0 ? `Aguarde ${esperaRestante}s` : "Verificar"}
        </Button>
      </Form>
      <Links>
        <Link href="/login">Voltar ao login</Link>
      </Links>
    </AuthCard>
  );
}
