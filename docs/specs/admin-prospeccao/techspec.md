# Tech Spec: Prospecção

## Referências
- PRD: ./prd.md
- Design: sistema em `../admin-fundacao/techspec.md`.
- Contratos: `POST/GET /admin/prospeccao`, `GET/PUT /admin/prospeccao/{id}`, `PUT .../status` (`AlterarStatusProspectRequest`), `POST .../interacoes` (`ProspectInteracaoRequest`). Tipos `Prospect`, `ProspectRequest`, `StatusProspect` em `src/types/admin.ts`. O item de `interacoes` (só no detalhe) nunca foi observado; tipar com dados reais.

## Design
- **`/prospeccao`:** alternância Lista | Quadro (`?visao=`). Lista: busca, filtro de etapa, tabela com nome, contato, cidade/UF, etapa (`StatusBadge`), responsável, última interação e paginação. Quadro: cinco colunas por etapa com cartões (nome, contato, última interação); mudar de etapa pelo menu do cartão (arrastar fica fora da primeira versão).
- **`/prospeccao/[prospectId]`:** dados e edição, linha do tempo de interações (mais recente primeiro) com formulário "Registrar interação", ação "Mudar etapa" e, se convertido, link para a empresa.
- **Diálogos:** Novo prospect; Editar; Mudar etapa (Convertido → `SeletorEmpresa` obrigatório; Perdido → motivo obrigatório; demais → anotação opcional).
- **Estados:** vazio por filtro, erro, 404 do prospect, esqueleto.
- **Componentes novos:** `src/components/prospeccao/ListaProspects.tsx`, `QuadroProspects.tsx`, `FormProspect.tsx`, `MudarEtapaDialog.tsx`, `LinhaDoTempo.tsx`, `InteracaoForm.tsx`. Reaproveita `SeletorEmpresa` (de `admin-cobrancas`), `DataTable`, `StatusBadge`.

## Arquitetura da solução
- `src/app/(admin)/prospeccao/page.tsx` e `[prospectId]/page.tsx` (Server, metadata) → views Client.
- Hooks `src/hooks/admin/`: `useProspects(filtros)`, `useProspect(id)`, `useCriarProspect`, `useAtualizarProspect`, `useAlterarStatusProspect`, `useRegistrarInteracao`. Mutations invalidam `prospeccao.list`, `prospeccao.detail(id)` e `auditoria`.
- **Validação** `src/lib/schemas/prospect.ts`: nome obrigatório; CNPJ (reaproveitar o algoritmo de dígito verificador do GIPE, copiado para `src/lib/cnpj.ts` com testes); e-mail; telefone de 10 ou 11 dígitos; UF da lista de estados; interação com data não futura; regras condicionais de etapa (Perdido exige anotação, Convertido exige `empresaGuid`).
- **Quadro:** agrupamento em memória dos itens carregados por etapa; para o quadro usa `tamanhoPagina` maior e uma consulta por etapa quando `?visao=quadro`, ou uma única consulta paginada se a contagem for pequena (decidir ao implementar com a contagem real).
- Máscara de CNPJ e telefone via formatadores da fundação; envio somente com dígitos.

## Decisões e trade-offs
- Mudança de etapa por menu, sem drag and drop: menos código e acessível por teclado; arrastar pode vir depois.
- Quadro como visão sobre a mesma fonte de dados, sem endpoint próprio.
- Interação só adiciona (a API não edita nem exclui interações).

## Riscos / pontos de atenção
- Quadro com muitos prospects: limite por coluna e link "ver todos" da lista filtrada.
- A API valida regras de etapa; refletir as mensagens do back quando divergirem das validações do cliente.
- Dados pessoais de contato: não registrar em logs nem em mensagens de erro.

## Fora de escopo técnico
Importação, atribuição a vendedores, lembretes, envio de mensagens, propostas, drag and drop.
