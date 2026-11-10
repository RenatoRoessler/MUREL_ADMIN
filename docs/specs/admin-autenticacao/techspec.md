# Tech Spec: Autenticação de administradores

## Referências
- PRD: ./prd.md
- Design: sistema definido em `../admin-fundacao/techspec.md`.
- Contrato da API (observado): `POST /admin/autenticacao/login` devolve `AdminLoginResponse` com três situações: (a) `requiresTwoFactorSetup: true` + `stepToken` (purpose de setup); (b) `requiresTwoFactor: true` + `stepToken` (verificação); (c) `accessToken` + `refreshToken` + `admin` (sessão pronta). `stepToken` vale 10 min e é enviado como `Authorization: Bearer` nas chamadas de 2FA; access token vale ~1 h e refresh ~11 h.

## Design
- **Telas (grupo `(auth)`, layout centrado, sem menu):** `/login` (e-mail + senha), `/login/2fa` (código de 6 dígitos), `/login/2fa/configurar` (QR code, chave manual copiável, campo de código), `/primeiro-acesso` (pedir link por e-mail) e `/primeiro-acesso/definir-senha?token=...` (nova senha + confirmação com regras visíveis).
- **Estados:** carregando no botão, erro de credencial genérico, código inválido, etapa expirada (volta ao login com aviso), limite de tentativas (mensagem de espera e botão desabilitado).
- **Reaproveita:** `Button`, `TextField`, `FormField`, `ErrorState`, `useToast` da fundação.
- **Componentes novos:** `src/components/auth/AuthCard`, `CodigoInput` (6 dígitos, `inputmode="numeric"`, `autocomplete="one-time-code"`), `QrCodeSetup`.

## Arquitetura da solução
- **Armazenamento:** `src/lib/auth.ts` ganha o `stepToken` em `sessionStorage` (não em cookie) via `saveStepToken/getStepToken/clearStepToken`; access e refresh continuam em cookies (`murel_admin_token`, `murel_admin_refresh`). O refresh deve ter vida de 11 h (hoje 7 dias no cookie; alinhar ao `refreshExpiresAt` retornado).
- **Cliente HTTP:** `src/lib/api/client.ts` ganha um interceptor de resposta 401 que, uma única vez por requisição e com fila compartilhada (single-flight), chama `adminAutenticacao.refresh`, grava os novos tokens e repete a chamada; se falhar, `clearTokens()` e redireciona para `/login?next=<rota>`. Rotas de autenticação e as que usam `stepToken` são excluídas do refresh automático.
- **Sessão:** `src/contexts/SessionContext.tsx` + `src/hooks/useSession.ts` (Client): carrega o admin via `adminAutenticacao.eu` quando há token; expõe `admin`, `status` (`carregando | autenticado | anonimo`) e `sair()` (chama `logout`, limpa tokens e cache do React Query, vai ao login).
- **Fluxo de login:** `src/hooks/useLoginFlow.ts` encapsula a máquina de estados: senha → (`setup` | `2fa` | `pronto`). Resultado `pronto` grava tokens e navega para `next` ou `/`.
- **Proteção de rotas:** `src/proxy.ts` (convenção `proxy` do Next 16) redireciona para `/login?next=` quando falta o cookie de acesso nas rotas do grupo `(admin)` e para `/` quando há cookie nas rotas de login. É só checagem de presença; a validade real é decidida pela API (401).
- **Validação:** schemas zod em `src/lib/schemas/autenticacao.ts` (e-mail, senha com as regras exibidas, código `^\d{6}$`, confirmação igual). Regras exatas de senha devem ser confirmadas com a API antes da implementação.
- **QR code:** biblioteca `qrcode` (geração no cliente a partir de `otpAuthUri`; o segredo nunca vai a nenhum serviço externo).
- **Client/Server:** páginas são Server Components finos; formulários e fluxo são Client Components.

## Decisões e trade-offs
- `stepToken` em `sessionStorage`: some ao fechar a aba e não é enviado automaticamente em requisições; cookie seria mais exposto sem ganho.
- Refresh no interceptor, não por timer: renova só quando necessário e evita corridas entre abas; o single-flight impede dois refreshes simultâneos (o refresh token é de uso único possível: confirmar).
- Cookies não-httpOnly (ver decisão da fundação) aceitos nesta versão.
- Mensagem de erro de login genérica (RF2) mesmo que a API retorne detalhe.

## Riscos / pontos de atenção
- Refresh token rotativo: duas abas renovando juntas podem invalidar uma a outra; mitigar com `BroadcastChannel` ou re-leitura do cookie antes de falhar.
- Limite de tentativas (429): tratar `rate_limited` e exibir tempo de espera quando a API informar.
- Segredo do 2FA aparece na tela de configuração: sem logs, sem armazenamento, sem captura em ferramentas de analytics.
- Link de primeiro acesso carrega o token na URL: remover da URL após ler (`router.replace`) e não registrar em logs.

## Fora de escopo técnico
"Esqueci minha senha" de admin ativo, convite de admins, troca de senha logado, BFF com cookie httpOnly.

## Ajustes feitos na implementação
- **Cookies:** access e refresh vivem até o fim do refresh (`refreshExpiresAt`). O JWT vence antes, mas é o 401 da API que dispara a renovação; se o cookie sumisse junto com o JWT a sessão renovável seria perdida. O `proxy.ts` considera sessão qualquer um dos dois cookies.
- **Etapa do login:** além do token, guarda o tipo (`2fa` | `setup`) e o `expiresAt`; etapa vencida é tratada como inexistente.
- **Formulários:** `useState` + schemas zod, sem `@tanstack/react-form` (dois campos por tela; a dependência não se paga).
- **Segredo do 2FA:** `GET`/`POST configurar` gera um segredo novo a cada chamada; a tela usa cache sem revalidação e o descarta ao confirmar.
- **Destino pós-login (`next`):** só caminhos internos (`safeNext`), nunca URL externa.
- **Mensagens neutras:** primeiro acesso responde igual para qualquer e-mail.
