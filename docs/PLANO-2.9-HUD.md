> **REINÍCIO GLOBAL — 16/12/2026:** Plano suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Checklists reiniciados como não iniciados. Conteúdo preservado como histórico/referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até replanejamento sob a nova numeração.

# Plano 2.9 — HUD principal

- [ ] 2.9.1 — Projetar leitura compacta de dia, estação e horário já persistidos.
- [ ] 2.9.2 — Apresentar vida, vigor e dinheiro sem alterar seus valores.
- [ ] 2.9.3 — Exibir estado do autosave/último salvamento.
- [ ] 2.9.4 — Validar legibilidade, sobreposição e viewport em desktop/retrato/paisagem.
- [ ] 2.9.5 — Validar que HUD não captura input de movimento nem avança o relógio.

Implementação: `src/ui/hud/MainHud.ts`. O HUD é projeção do GameState; não contém lógica de relógio, recuperação ou economia.
