> **REINÍCIO GLOBAL — 16/12/2026:** Plano suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Checklists reiniciados como não iniciados. Conteúdo preservado como histórico/referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até replanejamento sob a nova numeração.

# Plano 2.7 — Colisões do mundo

## Escopo
Colisores invisíveis separados da arte para perímetro da propriedade, abertura do portão, paredes externas da cabana e obstáculos fixos já definidos em `FarmMap.ts`. Não incluir árvores/objetos novos nem bloquear áreas sem referência no mapa.

## Subtarefas
- [ ] 2.7.1 — Criar camada de colisão isolada e independente da renderização.
- [ ] 2.7.2 — Construir perímetro com abertura do portão e geometria da cabana.
- [ ] 2.7.3 — Aplicar bloqueadores a árvores e pontos fixos já mapeados.
- [ ] 2.7.4 — Testar passagem pelo portão, bloqueio de paredes/obstáculos e ausência de atravessamento.
- [ ] 2.7.5 — Testar destruição dos colliders no shutdown sem vazamento.
