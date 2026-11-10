"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useEspera } from "@/hooks/useEspera";
import { ApiError } from "@/lib/api/errors";
import { errosPorCampo, primeiroAcessoSchema } from "@/lib/schemas/autenticacao";
import { adminAutenticacao } from "@/services/admin";
import { AuthCard } from "./AuthCard";
import { Alerta, Form, Links } from "./FormularioAuth.styles";

const ESPERA_LIMITE_S = 30;

export function PrimeiroAcessoForm() {
  const [email, setEmail] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erro, setErro] = useState<string>();
  const [enviado, setEnviado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const espera = useEspera();

  async function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = primeiroAcessoSchema.safeParse({ email: email.trim() });
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    setErro(undefined);
    setCarregando(true);
    try {
      await adminAutenticacao.primeiroAcesso({ email: resultado.data.email });
      setEnviado(true);
    } catch (error) {
      if (error instanceof ApiError && error.kind === "rate_limited") espera.iniciar(ESPERA_LIMITE_S);
      setErro(error instanceof ApiError ? error.message : "Ocorreu um erro inesperado.");
    } finally {
      setCarregando(false);
    }
  }

  if (enviado) {
    return (
      <AuthCard title="Verifique seu e-mail">
        {/* Mesma resposta exista ou não o cadastro: a tela não confirma quais e-mails são de admins. */}
        <Alerta $tom="info" role="status">
          Se este e-mail estiver cadastrado como administrador, você receberá um link para definir a senha.
        </Alerta>
        <Links>
          <Link href="/login">Voltar ao login</Link>
        </Links>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Primeiro acesso" subtitle="Informe seu e-mail para receber o link de ativação.">
      <Form onSubmit={enviar} noValidate>
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          error={erros.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        {erro ? (
          <Alerta $tom="erro" role="alert">
            {erro}
          </Alerta>
        ) : null}
        <Button type="submit" loading={carregando} disabled={carregando || espera.restante > 0}>
          {espera.restante > 0 ? `Aguarde ${espera.restante}s` : "Enviar link"}
        </Button>
      </Form>
      <Links>
        <Link href="/login">Voltar ao login</Link>
      </Links>
    </AuthCard>
  );
}
