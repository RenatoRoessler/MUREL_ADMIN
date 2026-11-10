# Tasks: Prospecção

Referências: ./prd.md, ./techspec.md. Depende de `admin-empresas` e do `SeletorEmpresa` de `admin-cobrancas` (T5).

- [x] T1 — Validadores de CNPJ e telefone
  - Arquivos: `src/lib/cnpj.ts` (copiado do GIPE), `src/lib/phone.ts`, testes
  - Pronto quando: dígito verificador do CNPJ, máscara e telefone de 10 e 11 dígitos validados; envio sempre só com dígitos.

- [x] T2 — Schemas
  - Arquivos: `src/lib/schemas/prospect.ts`, `src/lib/schemas/prospectFiltros.ts`, testes
  - Pronto quando: nome obrigatório; CNPJ, e-mail, telefone e UF validados; interação sem data futura; regras condicionais (Perdido exige anotação, Convertido exige `empresaGuid`).

- [x] T3 — Hooks de dados e mutações
  - Arquivos: `src/hooks/admin/useProspects.ts`, `useProspect.ts`, `useCriarProspect.ts`, `useAtualizarProspect.ts`, `useAlterarStatusProspect.ts`, `useRegistrarInteracao.ts`
  - Pronto quando: mutações invalidam lista, detalhe e auditoria.

- [ ] T4 — Confirmar o formato da interação
  - Arquivos: `src/types/admin.ts`
  - Pronto quando: existe o tipo `ProspectInteracao` a partir de uma interação real (criada em prospect de teste, com autorização) e `Prospect.interacoes` o usa.

- [x] T5 — Formulário de prospect
  - Arquivos: `src/components/prospeccao/FormProspect.tsx`, teste
  - Pronto quando: usado em criar e editar; erros junto ao campo; editar preserva etapa e histórico.

- [x] T6 — Lista de prospects
  - Arquivos: `src/components/prospeccao/ListaProspects.tsx`, `src/app/(admin)/prospeccao/page.tsx`
  - Pronto quando: busca, filtro de etapa, colunas do RF2, paginação; novo prospect criado aparece como "Novo".

- [x] T7 — Quadro por etapa
  - Arquivos: `src/components/prospeccao/QuadroProspects.tsx`
  - Pronto quando: alternância Lista | Quadro em `?visao=`; cinco colunas com cartões; mudar etapa pelo menu do cartão; limite por coluna com link para a lista filtrada.

- [x] T8 — Mudar etapa
  - Arquivos: `src/components/prospeccao/MudarEtapaDialog.tsx`, teste
  - Pronto quando: Convertido exige empresa (`SeletorEmpresa`), Perdido exige motivo, demais aceitam anotação opcional.

- [x] T9 — Ficha do prospect
  - Arquivos: `src/app/(admin)/prospeccao/[prospectId]/page.tsx`, `LinhaDoTempo.tsx`, `InteracaoForm.tsx`
  - Pronto quando: dados, interações da mais recente à mais antiga, registrar interação (data vazia = agora), empresa vinculada com link quando convertido, 404 tratado.

- [ ] T10 — Verificação final
  - Arquivos: —
  - Pronto quando: lint, testes e build passam; funil completo (criar → interagir → converter e → perder) testado com prospects de teste; última interação atualiza na lista.

## Registro de execução
- Implementadas e validadas com testes (suíte completa: 333 testes), lint limpo e build.
- Pendentes: **T4** (formato da interação no detalhe do prospect — tipo provisório) e **T10** (funil completo com prospects de teste; não executei nenhuma escrita na API real).
