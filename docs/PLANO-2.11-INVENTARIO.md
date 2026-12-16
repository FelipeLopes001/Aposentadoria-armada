# Plano 2.11 — Inventário

- [x] 2.11.1 — Projetar painel que não modifica GameState.
- [x] 2.11.2 — Listar somente IDs e quantidades positivas do inventário persistido.
- [x] 2.11.3 — Busca textual e categorias de consulta sem criar itens.
- [x] 2.11.4 — Favoritos temporários de sessão, sem alterar save/schema.
- [x] 2.11.5 — Validar atualização, busca/categorias, foco, favoritos temporários e navegação; E2E em [49811513058](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49811513058) passou.
- [~] 2.11.6 — Comparação de atributos bloqueada até existir catálogo com atributos reais; não comparar propriedades inventadas.

Implementação: `src/ui/inventory/InventoryPanel.ts`. A tela não consome, move, empilha ou cria itens.


## Evidência

O E2E valida filtro de sementes/produtos, busca por texto, foco do campo, favorito e retenção do favorito durante a sessão. Favoritos continuam temporários e não alteram GameState/save. Comparação de atributos permanece explicitamente fora do escopo até a existência de dados reais.
