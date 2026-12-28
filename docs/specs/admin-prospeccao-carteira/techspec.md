# Tech Spec: Prospecção por carteira

## Referências
- PRD: ./prd.md
- Design: protótipo `prospeccao-murel.html` (fora do repo, em Downloads) é a especificação visual. Não houve passada por `claude-design`/`impeccable` por decisão do usuário. Os hex do protótipo são mapeados para tokens do tema (tabela abaixo).
- Contrato: swagger `GET http://localhost:5000/swagger/v1/swagger.json`, grupo `/api/v1/admin/prospeccao`.
- Spec anterior (substituída nesta tela): `../admin-prospeccao/`.

## Design

### Telas e estados
Uma única rota `/prospeccao` (já existe no menu). Estados: carregando (Skeleton), vazio por aba, vazio com busca (indica outro status com resultado), erro com "Tentar de novo".

Layout (de cima para baixo): cabeçalho com título + "Novo prospect" → placar de 6 KPIs → abas (role `tablist`) → barra de filtros (busca, estado, cidade, carteira, "Pegar próximos 10") → grupos de itens → modais (mensagem, resultado, novo prospect) e ficha lateral (dialog ancorado à direita).

A sidebar e o topo mobile já existem em `src/components/layout`; o protótipo não os redefine, então não são tocados.

### Mapa protótipo → tokens (`src/styles/theme.ts`)
| Protótipo | Token |
|---|---|
| `--fundo` #0c1628 | `colors.asfalto` |
| `--painel` | `colors.asfalto2` |
| `--card` #1b2a47 | `colors.superficieElevada` |
| `--linha` | `colors.faixaCinza` |
| `--borda` | `colors.bordaControle` |
| `--texto` | `colors.giz` |
| `--suave` | `colors.nevoa` |
| `--amarelo` | `colors.amarelo` |
| `--azul` / `--verde` / `--vermelho` / `--laranja` | `colors.info` / `colors.ok` / `colors.alerta` / `colors.aviso` |
| `--raio` 12px | `radii.md` (10px) |

Valores sem token (ex.: fundo `#33331f` do botão pressionado, `#ffd146` do hover do primário) usam `color-mix` sobre tokens existentes, sem hardcode. Se algum token novo for realmente necessário, entra em `theme.ts` e não no componente.

### Componentes do design system reaproveitados
`Button`, `TextField`, `SelectField`, `Modal` (dialogs de mensagem, resultado e novo prospect), `ErrorState`, `EmptyState`, `Skeleton`, `StatusBadge` (só se o tom coincidir com a "etapa" do protótipo; caso contrário, componente próprio), `useToast`, `useDebouncedValue`, `useUrlFilters`.

### Componentes novos (`src/components/prospeccao/`)
Todos Client Components (usam `theme`/estado).
- `ProspeccaoView.tsx` (reescrito): orquestra filtros, queries e modais.
- `PlacarProspeccao.tsx`: 6 KPIs (`<dl>`).
- `AbasStatus.tsx`: tablist com seta ←/→ e `aria-selected`.
- `FiltrosProspeccao.tsx`: busca, estado, cidade, carteira, botão de lote.
- `GrupoProspects.tsx` + `ItemProspect.tsx`: grupo com título e contagem; linha do prospect.
- `ProximaAcao.tsx`: bloco de status, ação, "quando" e atraso (formatação de data em `lib/prospeccao.ts`).
- `MensagemWhatsAppDialog.tsx`: modelos + textarea + abrir WhatsApp.
- `RegistrarResultadoDialog.tsx`: opções por status + passo dinâmico por resultado.
- `FichaProspectDrawer.tsx`: ficha lateral (dados, qualificação, objeções, histórico).
- `FormProspect.tsx` (ajustado): novo prospect (empresa, WhatsApp, endereço, cidade/UF).
- Removidos: `QuadroProspects`, `ListaProspects`, `MudarEtapaDialog`, `InteracaoForm`, `LinhaDoTempo` (histórico passa a viver na ficha) e `FichaProspect` antigo. `MudarEtapaDialog` (PUT `/status`, "corrigir status") sai da tela; o endpoint fica no serviço para uso futuro.
- `src/app/(admin)/prospeccao/[prospectId]/page.tsx`: vira redirect para `/prospeccao?ficha=<id>`, mantendo links antigos.

### Responsividade (do protótipo)
- ≤ 900px: item em 2 colunas, ações em linha própria; placar em `auto`.
- ≤ 620px: placar em 3×2, abas em grade, filtros em coluna cheia, item em 1 coluna, ações em grade 2 colunas, passo do resultado em 1 coluna.
- Ficha: `min(520px, 100vw)`. Alvos de toque ≥ 44px. Breakpoints via `theme.breakpoints` (sm 480 / md 768 / lg 1024); onde o protótipo usa 620/900, usar o `md`/`lg` mais próximo e conferir visualmente.

## Arquitetura da solução

### Serviço (`src/services/admin/prospeccao.ts`)
Acrescenta, mantendo `criar`, `listar`, `obter`, `atualizar`, `alterarStatus`, `registrarInteracao`:
- `opcoes()` → `GET /opcoes`
- `responsaveis()` → `GET /responsaveis`
- `resumo(params)` → `GET /resumo` (`responsavelGuid`, `busca`, `uf`, `cidade`)
- `localidades(params)` → `GET /localidades` (`status`, `responsavelGuid`, `uf`)
- `adicionarNaCarteira(id)` → `POST /{id}/carteira`
- `pegarLote(params)` → `POST /carteira/lote` (filtros na **query**: `busca`, `uf`, `cidade`)
- `registrarResultado(id, body)` → `POST /{id}/resultados`
- `salvarQualificacao(id, body)` → `PUT /{id}/qualificacao`
- `listar` passa a aceitar `grupo` e `responsavelGuid`.

### Tipos (`src/types/admin.ts`)
- `STATUS_PROSPECT` passa a `{ Novo: 1, EmContato: 2, Convertido: 4, Perdido: 5, EmTeste: 6, NaoExiste: 7 }` (o 3/Proposta foi extinto e não é reaproveitado). Atualizar `PROSPECT` em `lib/format/status.ts`, `prospectFiltrosSchema`, `mudarEtapaSchema` e testes que citem `Proposta`.
- Novos `as const` + tipos: `RESULTADO_PROSPECT` (1–12), `MOTIVO_PROSPECT` (1–5, 11–13), `CANAL_PROSPECT` (1 WhatsApp, 2 Ligação), `GRUPO_PROSPECT` (1–8). Valores e nomes conforme `x-enum-varnames` do swagger.
- `RegistrarResultadoProspectRequest { resultado; canal?; data?; hora?; motivo?; anotacao?; empresaGuid? }` e `ProspectQualificacaoRequest { vagas?; sistemaAtual?; decisor?; maiorProblema? }` (confirmados no swagger).
- `ListarProspectsParams` ganha `grupo?`, `responsavelGuid?`.
- `Prospect` ganha os campos novos da carteira (ver "Formatos a confirmar").

### Formatos das respostas (verificados em 27/12/2026 contra a API real)
Todas as respostas são JSON, sem envelope. IDs de enums são numéricos.
- `GET /opcoes`: `{ tamanhoLote, maximoTentativas, diasPausa, diasTeste, diasUsoParado, status[{ id, descricao, resultados: number[] }], resultados[{ id, descricao, diasPadrao: number|null }], canais[{ id, descricao }], motivosPerda[{ id, descricao }], motivosNaoExiste[{ id, descricao }] }`. `status` já vem na ordem do placar (1, 2, 6, 5, 7, 4); `resultados` de cada status indica os botões válidos; `diasPadrao` null = sem data (8, 9, 11).
- `GET /responsaveis`: `[{ adminGuid, nome, logado }]`, logado primeiro.
- `GET /resumo`: `[{ status, descricao, quantidade }]`, todos os status, mesma ordem de `opcoes.status`.
- `GET /localidades`: `{ total, itens: [{ uf, cidade: string|null, quantidade }] }`. Sem `uf`, `cidade` é null e cada item é um estado; com `uf`, um item por cidade.
- `GET /prospeccao`: `{ items, page, pageSize, totalRecords, totalPages, grupos: [{ grupo, descricao, quantidade }] }` (mesmo `PaginaAdmin` de hoje, mais `grupos`). `grupos` vem vazio quando o status não tem grupos.
- Item (`items[]` e detalhe): campos já existentes de `Prospect` (`prospectId`, `nome`, `cnpj`, `contatoNome`, `email`, `telefone`, `cidade`, `uf`, `observacao` = endereço, `status`, `statusDescricao`, `empresaId`, `empresaGuid`, `empresaRazaoSocial`, `adminNome` = quem cadastrou, `dataCriacao`, `dataAlteracao`, `dataUltimaInteracao`, `interacoes`) mais:
  - carteira: `responsavelId`, `responsavelGuid`, `responsavelNome` (null = disponível), `minhaCarteira: boolean`;
  - lista: `grupo` (1–8);
  - próxima ação: `proximaAcao: number|null`, `proximaAcaoDescricao`, `proximaAcaoData` ("yyyy-MM-dd"), `proximaAcaoHora` ("HH:mm"|null);
  - `tentativas: number`, `respondeu: boolean`, `motivo`, `motivoDescricao`;
  - qualificação: `vagas`, `sistemaAtual`, `decisor`, `maiorProblema` (strings|null);
  - teste: `dataInicioTeste`, `diasRestantesTeste`, `entradasUltimos7Dias`, `ultimaEntrada`, `diasSemEntrada`, `usoParado: boolean|null`, `usoDescricao`.
- `interacoes[]` (só no detalhe, mais recente primeiro): `{ prospectInteracaoId, adminNome, resultado, resultadoDescricao, canal, canalDescricao, motivo, motivoDescricao, anotacao, data }`. Os campos de resultado/canal/motivo são null em registros antigos (só `anotacao`).
- Telefone chega só com dígitos; a formatação `(DD) NNNNN-NNNN` é feita no cliente.
- Observações dos dados: com a API atual, 9.667 prospects em Novo (grupo 3, disponíveis), 12 em Contato (todos atrasados) e nenhum em teste. `GET /prospeccao` sem `grupo` traz todos os grupos do status. A carteira "minha" é `minhaCarteira` (ou `responsavelGuid` = `adminGuid` logado).
- Não verificado (só leitura foi feita): corpo de resposta dos `POST`/`PUT` (carteira, lote, resultados, qualificacao). Assumir que devolvem o prospect atualizado e conferir na T10/T12.

### Hooks
- `useDados.ts`: `useOpcoesProspeccao` (staleTime longo), `useResponsaveisProspeccao`, `useResumoProspeccao`, `useLocalidadesProspeccao`, e `useProspects` com os novos filtros.
- `useMutacoes.ts` / `useAcoesProspect`: acrescenta `adicionarNaCarteira`, `pegarLote`, `registrarResultado`, `salvarQualificacao`. Invalidação continua `queryKeys.prospeccao.all` + auditoria.
- `queryKeys.prospeccao`: `opcoes`, `responsaveis`, `resumo(filtros)`, `localidades(filtros)`.

### Filtros e URL
`useUrlFilters` + `prospectFiltrosSchema` com: `status` (aba, padrão 2 Em contato como no protótipo), `busca`, `uf`, `cidade`, `responsavelGuid`, `ficha`, `pagina`, `tamanhoPagina`. Trocar o estado limpa a cidade; trocar a aba mantém os filtros. A busca usa debounce de 300ms.

### Listagem e agrupamento
O agrupamento vem do servidor: cada item traz `grupo` e a resposta traz `grupos` (totais). A tela ordena como veio e quebra em seções pela mudança de `grupo`. Não reimplementa a regra de atrasado/hoje/próximo no cliente. A lista é paginada (`tamanhoPagina` 20, padrão do servidor); "Carregar mais"/paginação reaproveita `Pagination`. Totais de cada grupo vêm de `grupos`, não da página.

### Regras sensíveis
- "Pegar próximos 10": só chama `POST /carteira/lote`; o tamanho 10 e a concorrência são do servidor. Resposta vazia → aviso "Não há novos prospects com esses filtros".
- Registrar resultado: o formulário monta o passo por resultado (canal para 1; data para 2/3/4/5/6/7/10/12; hora para 5; motivo para 9 e 11; `empresaGuid` opcional para 8 e sem campo na v1). Data vazia = prazo padrão do `opcoes`. Validação em Zod (`resultadoSchema`, com `superRefine` por resultado) alinhada ao swagger: `canal` obrigatório em 1; `hora` `HH:mm` obrigatória em 5; `motivo` 1–5 em 9 e 11–13 em 11; data não pode ser anterior a hoje.
- Aviso de 3ª tentativa: usa `tentativas` do prospect e o `maxTentativas` do `opcoes`; é só informativo (o servidor decide).
- WhatsApp: abre `https://wa.me/55<digitos>?text=...` em nova aba com `rel="noopener"`, depois abre o modal de resultado com canal WhatsApp e "Aguardando retorno" pré-selecionado. Ligar usa `tel:`. Modelos de mensagem ficam em `lib/prospeccao.ts` (texto de marketing, não é regra de negócio do servidor).
- Link do mapa: `https://www.google.com/maps/search/?api=1&query=<endereço, cidade - UF>` com `encodeURIComponent`.
- Novo prospect: `POST /prospeccao` com `{ nome, telefone, observacao (endereço), cidade, uf }`; erros de duplicidade (telefone/CNPJ) vêm do servidor e são exibidos no campo.
- Conversão ("Virou cliente"): o servidor vincula a empresa; o toast informa que o cadastro segue em Empresas, com link.

### Server vs Client
`page.tsx` continua Server Component (metadata). Todo o resto é Client (estado, queries, `theme`). Sem dados no servidor: sessão/token vive no cliente (axios).

## Decisões técnicas e trade-offs
- **Regras vindas de `GET /opcoes`**, não constantes locais: evita divergência com o servidor se os prazos mudarem; custo é depender dessa chamada para montar abas/diálogos (tratada com Skeleton/erro).
- **Agrupamento no servidor** (`grupo`): corrige o risco de a página cortar um grupo no meio e de "atrasado" depender do fuso do cliente.
- **Reescrever em vez de adaptar** `ProspeccaoView`: o modelo mudou de funil/quadro para carteira; a reutilização real é o serviço, hooks, schemas e `ui/`.
- **Ficha em drawer com `?ficha=`**: deep-link e botão voltar funcionam; rota `[prospectId]` mantida como redirect.
- **Sem token novo no tema** por padrão; usar `color-mix`.
- **Sem "Quadro"**: o PRD não o pede; a visão por abas e grupos substitui.

## Riscos / pontos de atenção
- **Respostas dos POST/PUT não verificadas** (só leitura foi feita): conferir o corpo de carteira, lote, resultados e qualificação na primeira chamada real (T10/T12).
- Breaking change em `STATUS_PROSPECT` (remove `Proposta`): grep e testes existentes (`prospeccao.test.tsx`, `prospect.test.ts`, `admin.test.ts`) precisam ser atualizados.
- Next.js desta versão tem breaking changes (AGENTS.md): ler `node_modules/next/dist/docs/` antes de mexer em rota/redirect/`useSearchParams`.
- `<dialog>` modal + drawer: foco inicial, retorno de foco e `Esc`; reaproveitar `Modal` e estender para variante "lateral".
- Datas: "hoje/amanhã/atrasado" calculadas no cliente a partir de datas do servidor; tratar fuso (datas só-data como local, sem `new Date("yyyy-mm-dd")` em UTC).
- Concorrência no lote: dois cliques rápidos; desabilitar o botão durante a mutação.
- Lista grande (milhares de prospects): depende de paginação e filtros do servidor; não carregar tudo.

## Fora de escopo técnico
Regras de prazo/tentativa no cliente (são do servidor); escolha de empresa ao "Virou cliente" (vazio, o servidor resolve por vínculo/CNPJ); edição de CNPJ/e-mail na ficha (continua via `PUT /{id}`, sem UI nesta versão além do que o protótipo mostra); "corrigir status" (`PUT /status`); virtualização de lista; testes E2E (cobertos depois por `executar-qa`).
