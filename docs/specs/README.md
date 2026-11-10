# Murel Admin — Plano de PRDs

Painel interno da Murel para operar a base de empresas clientes do GIPE: acompanhar assinaturas e trials, cobrar, prospectar e auditar. Cada PRD abaixo é uma feature entregável de forma independente, na ordem sugerida.

## Ordem de entrega e dependências

| # | Slug | Feature | Depende de |
|---|------|---------|------------|
| 1 | `admin-fundacao` | Fundação do painel: navegação, estados padrão e componentes base | — |
| 2 | `admin-autenticacao` | Login, 2FA, primeiro acesso e sessão | 1 |
| 3 | `admin-dashboard` | Visão geral com indicadores do negócio | 1, 2 |
| 4 | `admin-empresas` | Lista e detalhe de empresas clientes | 1, 2 |
| 5 | `admin-assinaturas` | Ações sobre a assinatura de uma empresa | 4 |
| 6 | `admin-trials` | Acompanhamento de trials | 4, 5 |
| 7 | `admin-cobrancas` | Cobranças: listar, lançar, baixar, cancelar, estornar | 4 |
| 8 | `admin-financeiro` | Inadimplência, recebimentos e previsão | 7 |
| 9 | `admin-prospeccao` | Funil de prospecção (CRM leve) | 1, 2, 4 |
| 10 | `admin-auditoria` | Trilha de auditoria das ações dos admins | 2 |

Cada PRD segue o fluxo `criar-prd → claude-design → criar-techspec → criar-tasks → executar-task`. O design system do Murel Admin ainda não existe: a spec de design da primeira feature de UI (`admin-fundacao`) o define para as demais.

## Cobertura dos endpoints `/api/v1/admin/**` (34)

| PRD | Endpoints |
|-----|-----------|
| `admin-autenticacao` | `POST autenticacao/primeiro-acesso`, `definir-senha`, `login`, `2fa`, `2fa/configurar`, `2fa/confirmar`, `refresh`, `logout`; `GET autenticacao/eu` |
| `admin-dashboard` | `GET dashboard` |
| `admin-empresas` | `GET empresas`, `GET empresas/{empresaGuid}` |
| `admin-assinaturas` | `POST empresas/{guid}/assinatura/estender-trial`, `alterar-plano`, `cancelar`, `cortesia`, `bloquear`, `reativar` |
| `admin-trials` | `GET trials` |
| `admin-cobrancas` | `GET cobrancas`, `POST cobrancas`, `POST cobrancas/{id}/baixa`, `cancelar`, `estornar` |
| `admin-financeiro` | `GET financeiro/inadimplentes`, `financeiro/recebimentos`, `financeiro/previsao` |
| `admin-prospeccao` | `POST prospeccao`, `GET prospeccao`, `GET prospeccao/{id}`, `PUT prospeccao/{id}`, `PUT prospeccao/{id}/status`, `POST prospeccao/{id}/interacoes` |
| `admin-auditoria` | `GET auditoria` |

Fora da área `/admin`, a ação "alterar plano" precisa da lista de planos de adesão (`GET /api/v1/Plano`), cujo formato de resposta ainda não foi confirmado.

## Pontos em aberto (valem para vários PRDs)

- Formato dos itens de listas que vieram vazias na API real (cobranças, inadimplentes, períodos de recebimento, meses da previsão, histórico e administradores da empresa, interações do prospect). Os PRDs afetados dependem de confirmar isso com dados reais.
- Perfis/permissões entre admins: a API só expõe um tipo de admin; não há gestão de admins no escopo.
- As rotas atuais "Clientes", "Planos" e "Usuários" do esqueleto são provisórias e serão substituídas pela navegação definida em `admin-fundacao`.
