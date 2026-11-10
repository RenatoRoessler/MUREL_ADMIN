"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useLoginFlow } from "@/hooks/useLoginFlow";
import { errosPorCampo, loginSchema } from "@/lib/schemas/autenticacao";
import { AuthCard } from "./AuthCard";
import { Alerta, Form, Links } from "./FormularioAuth.styles";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const { entrar, carregando, erro, esperaRestante } = useLoginFlow(next);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  function enviar(event: FormEvent) {
    event.preventDefault();
    const resultado = loginSchema.safeParse({ email: email.trim(), senha });
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    void entrar(resultado.data.email, resultado.data.senha);
  }

  const bloqueado = carregando || esperaRestante > 0;

  return (
    <AuthCard title="Entrar" subtitle="Acesso restrito à equipe da Murel.">
      <Form onSubmit={enviar} noValidate>
        {params.get("aviso") === "etapa-expirada" ? (
          <Alerta $tom="info" role="status">
            Sua verificação expirou. Entre novamente.
          </Alerta>
        ) : null}
        <TextField
          label="E-mail"
          type="email"
          autoComplete="username"
          value={email}
          error={erros.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Senha"
          type="password"
          autoComplete="current-password"
          value={senha}
          error={erros.senha}
          onChange={(event) => setSenha(event.target.value)}
        />
        {erro ? (
          <Alerta $tom="erro" role="alert">
            {erro}
          </Alerta>
        ) : null}
        <Button type="submit" loading={carregando} disabled={bloqueado}>
          {esperaRestante > 0 ? `Aguarde ${esperaRestante}s` : "Entrar"}
        </Button>
      </Form>
      <Links>
        <Link href="/primeiro-acesso">Primeiro acesso</Link>
      </Links>
    </AuthCard>
  );
}
