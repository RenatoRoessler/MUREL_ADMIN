# Tasks: Autenticação de administradores

Referências: ./prd.md, ./techspec.md. Depende de `admin-fundacao` (T3, T5–T8, T12).

- [ ] T1 — Confirmar com a API as regras de senha e o comportamento do refresh
  - Arquivos: `docs/specs/admin-autenticacao/techspec.md` (seção de riscos atualizada)
  - Pronto quando: regras de senha (tamanho, complexidade) e se o refresh token é de uso único estão anotadas.

- [x] T2 — Armazenamento de tokens e etapa
  - Arquivos: `src/lib/auth.ts`, `src/lib/auth.test.ts`
  - Pronto quando: `stepToken` em `sessionStorage` (`saveStepToken/getStepToken/clearStepToken`); validade do cookie de refresh alinhada ao `refreshExpiresAt`; `clearTokens` limpa os três; testes passam.

- [x] T3 — Schemas de validação
  - Arquivos: `src/lib/schemas/autenticacao.ts`, teste
  - Pronto quando: e-mail, senha (regras da T1), confirmação igual e código `^\d{6}$` validados com mensagens em português.

- [x] T4 — Refresh automático no cliente HTTP
  - Arquivos: `src/lib/api/client.ts`, `src/lib/api/client.test.ts`
  - Pronto quando: 401 dispara um único refresh compartilhado (single-flight), grava tokens e repete a requisição; falha limpa a sessão e redireciona para `/login?next=`; rotas de autenticação e chamadas com `stepToken` ficam fora do refresh; testes cobrem sucesso, falha e concorrência.

- [x] T5 — Contexto e hook de sessão
  - Arquivos: `src/contexts/SessionContext.tsx`, `src/hooks/useSession.ts`, teste
  - Pronto quando: `status` (`carregando | autenticado | anonimo`), `admin` vindo de `eu` e `sair()` (logout na API, limpa tokens e cache do React Query, vai ao login); montado no registry.

- [x] T6 — Máquina do fluxo de login
  - Arquivos: `src/hooks/useLoginFlow.ts`, teste
  - Pronto quando: senha → (`setup` | `2fa` | `pronto`); `pronto` grava tokens e navega para `next` ou `/`; etapa expirada volta ao login com aviso; 429 expõe estado de espera.

- [x] T7 — Componentes de autenticação
  - Arquivos: `src/components/auth/AuthCard.tsx`, `CodigoInput.tsx`, `QrCodeSetup.tsx`, testes
  - Pronto quando: `CodigoInput` aceita só 6 dígitos (`inputmode="numeric"`, `autocomplete="one-time-code"`); `QrCodeSetup` gera o QR localmente (dependência `qrcode`) e oferece cópia da chave manual.

- [x] T8 — Telas de login e 2FA
  - Arquivos: `src/app/(auth)/layout.tsx`, `login/page.tsx`, `login/2fa/page.tsx`, `login/2fa/configurar/page.tsx`
  - Pronto quando: conta sem 2FA conclui pela configuração; conta com 2FA pelo código; erros de credencial e de código exibidos; botão desabilitado no limite de tentativas.

- [x] T9 — Telas de primeiro acesso
  - Arquivos: `src/app/(auth)/primeiro-acesso/page.tsx`, `primeiro-acesso/definir-senha/page.tsx`
  - Pronto quando: pedir link por e-mail, definir senha com regras visíveis e confirmação; token removido da URL após leitura; link inválido ou expirado mostra mensagem e caminho para pedir outro.

- [x] T10 — Proteção de rotas
  - Arquivos: `src/proxy.ts`, teste
  - Pronto quando: sem cookie de acesso, rotas de `(admin)` redirecionam para `/login?next=`; com cookie, rotas de login redirecionam para `/`; matcher exclui assets.

- [x] T11 — Ligar sessão ao shell
  - Arquivos: `src/components/layout/AdminShell.tsx`
  - Pronto quando: cabeçalho mostra o nome do admin e "Sair"; sair impede voltar a telas protegidas pelo botão "voltar".

- [ ] T12 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; fluxo completo testado manualmente (conta sem 2FA, com 2FA, sessão expirada, sair); nenhum token ou segredo aparece em logs ou mensagens.

## Registro de execução
- T2–T11: implementadas e validadas (162 testes no projeto, lint limpo, build com `Proxy`).
- **T1 pendente:** exige a API. As regras de senha ficaram provisórias (as mesmas do GIPE: 8+ caracteres, maiúscula, minúscula, número e símbolo; a API continua sendo a palavra final e seus erros aparecem na tela). Falta confirmar se o refresh token é de uso único; o cliente já se protege com renovação única compartilhada.
- **T12 pendente:** o fluxo completo contra a API real (conta sem 2FA, com 2FA, sessão expirada, sair) e a revisão de que nenhum token/segredo aparece em logs ainda não foram feitos; dependem do túnel SSH para `localhost:5000`.
