> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Plano 2.10 — Barra rápida de nove posições

- [ ] 2.10.1 — Criar nove slots estáveis.
- [ ] 2.10.2 — Vincular somente as sete ferramentas declaradas em `src/data/tools.ts`; posições 8 e 9 ficam vazias.
- [ ] 2.10.3 — Seleção por toque/clique e teclado 1–9.
- [ ] 2.10.4 — Navegação por rolagem.
- [ ] 2.10.5 — Atualizar `GameState.selectedTool` e persistir via SaveService.
- [ ] 2.10.6 — Validar seleção, estados vazios, responsividade e recarga em E2E.

Implementação: `src/ui/hotbar/Quickbar.ts` e `src/platform/input/PlayerInputAdapter.ts`. Não há criação de ferramentas adicionais nesta etapa.
