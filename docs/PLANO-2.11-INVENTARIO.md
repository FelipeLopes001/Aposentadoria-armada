# Plano 2.11 — Inventário

- [x] 2.11.1 — Projetar painel que não modifica GameState.
- [x] 2.11.2 — Listar somente IDs e quantidades positivas do inventário persistido.
- [x] 2.11.3 — Busca textual e categorias de consulta sem criar itens.
- [x] 2.11.4 — Favoritos temporários de sessão, sem alterar save/schema.
- [ ] 2.11.5 — Validar atualização após recarga, busca/categorias, foco e navegação por toque.
- [ ] 2.11.6 — Comparação de atributos: bloqueada até existir catálogo com atributos reais; não comparar propriedades inventadas.

Implementação: `src/ui/inventory/InventoryPanel.ts`. A tela não consome, move, empilha ou cria itens.
