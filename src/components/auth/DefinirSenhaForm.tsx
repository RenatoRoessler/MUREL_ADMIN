"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useEspera } from "@/hooks/useEspera";
import { useToast } from "@/hooks/useToast";
import { ApiError } from "@/lib/api/errors";
import { definirSenhaSchema, errosPorCampo } from "@/lib/schemas/autenticacao";
import { adminAutenticacao } from "@/services/admin";
import { AuthCard } from "./AuthCard";
import { Alerta, Form, Links } from "./FormularioAuth.styles";
import { RegrasSenha } from "./RegrasSenha";

const ESPERA_LIMITE_S = 30;

export function DefinirSenhaForm() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  // O token do e-mail é lido uma vez e tirado da URL: não fica no histórico, no Referer nem em logs.
  const params = useSearchParams();
  const [token] = useState(() => params.get("token"));
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erro, setErro] = useState<string>();
  const [carregando, setCarregando] = useState(false);
  const espera = useEspera();

  useEffect(() => {
    if (window.location.search) router.replace(pathname);
  }, [pathname, router]);

  async function enviar(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    const resultado = definirSenhaSchema.safeParse({ novaSenha: senha, confirmacao });
    if (!resultado.success) {
      setErros(errosPorCampo(resultado.error));
      return;
    }
    setErros({});
    setErro(undefined);
    setCarregando(true);
    try {
      await adminAutenticacao.definirSenha({ token, novaSenha: resultado.data.novaSenha });
      toast.sucesso("Senha definida. Entre para continuar.");
      router.replace("/login");
    } catch (error) {
      if (error instanceof ApiError && error.kind === "rate_limited") espera.iniciar(ESPERA_LIMITE_S);
      setErro(error instanceof ApiError ? error.message : "Ocorreu um erro inesperado.");
      setCarregando(false);
    }
  }

  if (!token) {
    return (
      <AuthCard title="Link inválido ou expirado">
        <Alerta $tom="erro" role="alert">
          Não encontramos um link de ativação válido. Peça um novo para continuar.
        </Alerta>
        <Links>
          <Link href="/primeiro-acesso">Pedir novo link</Link>
        </Links>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Defina sua senha" subtitle="Use uma senha forte e exclusiva para este painel.">
      <Form onSubmit={enviar} noValidate>
        <TextField
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          value={senha}
          error={erros.novaSenha}
          onChange={(event) => setSenha(event.target.value)}
        />
        <RegrasSenha senha={senha} />
        <TextField
          label="Confirme a senha"
          type="password"
          autoComplete="new-password"
          value={confirmacao}
          error={erros.confirmacao}
          onChange={(event) => setConfirmacao(event.target.value)}
        />
        {erro ? (
          <Alerta $tom="erro" role="alert">
            {erro}
          </Alerta>
        ) : null}
        <Button type="submit" loading={carregando} disabled={carregando || espera.restante > 0}>
          {espera.restante > 0 ? `Aguarde ${espera.restante}s` : "Definir senha"}
        </Button>
      </Form>
      <Links>
        <Link href="/primeiro-acesso">O link expirou? Pedir novo</Link>
      </Links>
    </AuthCard>
  );
}
