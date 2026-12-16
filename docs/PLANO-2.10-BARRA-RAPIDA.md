# Plano 2.10 — Barra rápida de nove posições

- [x] 2.10.1 — Criar nove slots estáveis.
- [x] 2.10.2 — Vincular somente as sete ferramentas declaradas em `src/data/tools.ts`; posições 8 e 9 ficam vazias.
- [x] 2.10.3 — Seleção por toque/clique e teclado 1–9.
- [x] 2.10.4 — Navegação por rolagem.
- [x] 2.10.5 — Atualizar `GameState.selectedTool` e persistir via SaveService.
- [ ] 2.10.6 — Validar seleção, estados vazios, responsividade e recarga em E2E.

Implementação: `src/ui/hotbar/Quickbar.ts` e `src/platform/input/PlayerInputAdapter.ts`. Não há criação de ferramentas adicionais nesta etapa.
