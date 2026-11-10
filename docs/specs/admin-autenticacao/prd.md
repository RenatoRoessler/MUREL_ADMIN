# PRD: Autenticação de administradores (login, 2FA e sessão)

## Problema
O painel dá acesso a dados financeiros e a ações irreversíveis sobre clientes (bloquear, cancelar, estornar). O acesso precisa ser restrito a administradores da Murel, com segunda verificação obrigatória, e a sessão precisa se manter sem obrigar novo login a toda hora nem deixar acesso aberto indefinidamente.

## Objetivo
Um administrador consegue ativar a conta pela primeira vez, entrar com e-mail, senha e código do app autenticador, permanecer logado de forma segura e sair; toda tela protegida só abre com sessão válida.

## Usuário-alvo
Administradores da Murel, em três situações: primeiro acesso (convite por e-mail), login diário e configuração inicial do app autenticador.

## Requisitos funcionais
- RF1: Primeiro acesso: o admin informa o e-mail para receber o link de ativação e, pelo link, define sua senha.
- RF2: Login com e-mail e senha. Erros de credencial não revelam se o e-mail existe.
- RF3: Quando a conta ainda não tem 2FA, o login conduz à configuração: exibe QR code e chave manual do app autenticador e exige um código válido para concluir.
- RF4: Quando a conta já tem 2FA, o login pede o código de 6 dígitos após a senha.
- RF5: Etapas intermediárias (configurar ou verificar 2FA) expiram em poucos minutos; ao expirar, o usuário é levado de volta ao login com mensagem clara.
- RF6: Sessão renovada automaticamente enquanto o admin trabalha; se a renovação falhar, o usuário volta ao login preservando a página que tentava acessar.
- RF7: Sair encerra a sessão no servidor e no navegador.
- RF8: Telas protegidas redirecionam para o login sem sessão; telas de login redirecionam para o painel com sessão.
- RF9: Tratamento do limite de tentativas: ao exceder, mostra mensagem de aguardar, sem permitir martelar o botão.
- RF10: A senha definida respeita regras exibidas antes do envio (tamanho mínimo e complexidade conforme a API) e há confirmação de senha.

## Fora de escopo
Esqueci minha senha para admin já ativo (não há endpoint); gestão/convite de outros admins; troca de senha dentro do painel; login social; lembrar dispositivo.

## Critérios de aceite
- [ ] Conta sem 2FA: login → QR code e chave → código correto → entra no painel.
- [ ] Conta com 2FA: login → código → entra; código errado mostra erro e permite nova tentativa.
- [ ] Link de primeiro acesso inválido ou expirado mostra mensagem e caminho para pedir outro.
- [ ] Sessão expirada em meio ao uso leva ao login e, após entrar, retorna à página de origem.
- [ ] Sair impede voltar a telas protegidas pelo botão "voltar" do navegador.
- [ ] Excesso de tentativas mostra aviso de espera e desabilita o envio.
- [ ] Nenhuma mensagem exibe senha, token ou segredo de 2FA além do próprio QR/chave na etapa de configuração.

## Métricas de sucesso
Todos os admins ativos conseguem concluir primeiro acesso e 2FA sem suporte; nenhuma tela protegida é acessível sem sessão.
