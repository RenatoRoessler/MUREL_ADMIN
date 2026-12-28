# Tasks: Prospecção por carteira

Referências: ./prd.md, ./techspec.md

## Fundação (contrato, tipos, dados)

- [x] T1 — Confirmar os formatos de resposta da API numa chamada autenticada
  - Arquivos: `docs/specs/admin-prospeccao-carteira/techspec.md` (seção "Formatos a confirmar")
  - Pronto quando: respostas reais de `opcoes`, `responsaveis`, `resumo`, `localidades`, `GET /prospeccao` (com `grupos`) e `GET /{id}` foram vistas (com o usuário logado ou JSON fornecido por ele) e a seção do techspec foi atualizada com os nomes de campo reais, sem "⚠ não verificado".

- [x] T2 — Atualizar enums e tipos de prospecção
  - Arquivos: `src/types/admin.ts`, `src/lib/format/status.ts`
  - Pronto quando: `STATUS_PROSPECT` = Novo 1, EmContato 2, Convertido 4, Perdido 5, EmTeste 6, NaoExiste 7 (sem Proposta); existem `RESULTADO_PROSPECT`, `MOTIVO_PROSPECT`, `CANAL_PROSPECT`, `GRUPO_PROSPECT` e os tipos de requisição/resposta definidos em T1; `statusProspectInfo` cobre todos os status; `npm run lint` e `tsc` sem erros de tipo causados pela troca.

- [x] T3 — Ampliar o serviço de prospecção
  - Arquivos: `src/services/admin/prospeccao.ts`, `src/services/admin/admin.test.ts`
  - Pronto quando: existem `opcoes`, `responsaveis`, `resumo`, `localidades`, `adicionarNaCarteira`, `pegarLote` (filtros na query), `registrarResultado`, `salvarQualificacao`; `listar` aceita `grupo` e `responsavelGuid`; teste confirma método, URL e params de cada chamada nova.

- [x] T4 — Query keys e hooks de leitura e escrita
  - Arquivos: `src/lib/queryKeys.ts`, `src/hooks/admin/useDados.ts`, `src/hooks/admin/useMutacoes.ts`
  - Pronto quando: existem `useOpcoesProspeccao`, `useResponsaveisProspeccao`, `useResumoProspeccao`, `useLocalidadesProspeccao`; `useAcoesProspect` expõe `adicionarNaCarteira`, `pegarLote`, `registrarResultado`, `salvarQualificacao`, todas invalidando `prospeccao.all` e auditoria.

- [x] T5 — Schemas Zod e filtros de URL
  - Arquivos: `src/lib/schemas/prospect.ts`, `src/lib/schemas/filtros.ts`, `src/lib/schemas/prospect.test.ts`
  - Pronto quando: `resultadoSchema` valida por resultado (canal em 1; hora HH:mm em 5; motivo 1–5 em 9 e 11–13 em 11; data não passada); `qualificacaoSchema` existe; `prospectFiltrosSchema` tem `status` (padrão 2), `busca`, `uf`, `cidade`, `responsavelGuid`, `ficha`, paginação; remove `mudarEtapaSchema` se sem uso; testes cobrem os casos de erro e de sucesso.

- [x] T6 — Helpers de domínio da tela
  - Arquivos: `src/lib/prospeccao.ts`, `src/lib/prospeccao.test.ts`
  - Pronto quando: há funções puras para link do WhatsApp (`wa.me/55…`), link do Google Maps, formatação de telefone, texto de "quando" (hoje/amanhã/data/atrasado há N dias, sem erro de fuso) e "último contato", mais os 4 modelos de mensagem; testes unitários passam.

## Interface

- [x] T7 — Estrutura da tela: cabeçalho, placar e abas
  - Arquivos: `src/components/prospeccao/ProspeccaoView.tsx`, `PlacarProspeccao.tsx`, `AbasStatus.tsx`
  - Pronto quando: a tela mostra título, "Novo prospect", 6 KPIs vindos de `resumo` e 5 abas (Convertidos só no placar); aba ativa vai na URL; navegação por setas e `aria-selected` funcionam; estados de carregamento e erro com "tentar de novo".

- [x] T8 — Barra de filtros
  - Arquivos: `src/components/prospeccao/FiltrosProspeccao.tsx`
  - Pronto quando: busca com debounce, estado e cidade com contagem vindos de `localidades` (cidade desabilitada sem estado; trocar estado limpa a cidade), carteira com "Todas / Minha / pessoa" vinda de `responsaveis`; botão "Pegar próximos 10" só aparece na aba Novos sem carteira filtrada; tudo persiste na URL.

- [x] T9 — Lista agrupada e item
  - Arquivos: `src/components/prospeccao/GrupoProspects.tsx`, `ItemProspect.tsx`, `ProximaAcao.tsx`
  - Pronto quando: itens aparecem em seções por `grupo` com total de `grupos`; cada item mostra nome, contato, telefone, endereço com link do mapa, cidade, carteira (quando todas), status, próxima ação/quando/atraso e último contato ou situação do teste; ações corretas por estado (Adicionar na carteira / WhatsApp+Ligar+Registrar / Ver ficha); paginação; vazio, vazio com busca (sugere outro status) e "Limpar filtros".

- [x] T10 — Adicionar à carteira e lote
  - Arquivos: `ItemProspect.tsx`, `FiltrosProspeccao.tsx`, `ProspeccaoView.tsx`
  - Pronto quando: "Adicionar na minha carteira" e "Pegar próximos 10" chamam a API, atualizam placar e lista, mostram toast com a quantidade (ou "Não há novos prospects com esses filtros") e o botão fica desabilitado durante a chamada.

- [x] T11 — Diálogo de mensagem (WhatsApp) e Ligar
  - Arquivos: `src/components/prospeccao/MensagemWhatsAppDialog.tsx`
  - Pronto quando: escolhe o modelo, edita o texto e abre `wa.me` em nova aba (`rel="noopener"`); em seguida abre o diálogo de resultado com "Aguardando retorno" e canal WhatsApp pré-selecionados; "Ligar" usa `tel:` e abre o resultado com canal Ligação.

- [x] T12 — Diálogo de registrar resultado
  - Arquivos: `src/components/prospeccao/RegistrarResultadoDialog.tsx`
  - Pronto quando: lista apenas os resultados válidos para o status (de `opcoes`); cada resultado mostra o passo certo (canal, data com prazo padrão, hora, motivo); avisa na 3ª tentativa; valida com `resultadoSchema`; salva, fecha, atualiza a lista e mostra toast com a próxima ação; erros do servidor aparecem no diálogo.

- [x] T13 — Novo prospect
  - Arquivos: `src/components/prospeccao/FormProspect.tsx`
  - Pronto quando: campos empresa, WhatsApp (DDD), endereço opcional e cidade/UF; envia `observacao` = endereço; telefone/CNPJ duplicado do servidor aparece junto ao campo; ao salvar o prospect entra na minha carteira, aba Novos e toast.

- [x] T14 — Ficha lateral
  - Arquivos: `src/components/prospeccao/FichaProspectDrawer.tsx`, `src/components/ui/Modal.tsx` (variante lateral, se necessário), `src/app/(admin)/prospeccao/[prospectId]/page.tsx`
  - Pronto quando: abre por clique no nome e por `?ficha=<id>`; mostra dados, ação atual, atalhos, "Para entender o negócio" (4 campos salvos via `qualificacao`), objeções em `<details>` e histórico do mais recente ao mais antigo; foco preso e retornado, `Esc` fecha; a rota antiga redireciona para `/prospeccao?ficha=<id>`.

## Limpeza e acabamento

- [x] T15 — Remover código obsoleto e ajustar testes
  - Arquivos: `QuadroProspects.tsx`, `ListaProspects.tsx`, `MudarEtapaDialog.tsx`, `InteracaoForm.tsx`, `LinhaDoTempo.tsx`, `FichaProspect.tsx`, `src/components/prospeccao/prospeccao.test.tsx`
  - Pronto quando: nenhum arquivo obsoleto sem uso; testes de componente cobrem placar, filtros, lote, registrar resultado e ficha com a API mockada; `npm test` passa.

- [ ] T16 — Responsividade, acessibilidade e fidelidade visual
  - Arquivos: componentes de `src/components/prospeccao/*`
  - Pronto quando: tela confere com o protótipo em 360px, tablet e desktop, sem rolagem horizontal; alvos ≥ 44px, foco visível, contraste ok; nenhum valor visual hardcoded fora de `theme`.

- [ ] T17 — Verificação final
  - Arquivos: —
  - Pronto quando: `npm run lint`, `npm test` e `npm run build` passam e a tela foi exercitada no navegador contra a API real (abas, filtros, lote, resultado, ficha, novo prospect).
