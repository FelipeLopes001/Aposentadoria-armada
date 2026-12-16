# Registro de implementação — Aposentadoria Armada

## 15/16 de dezembro de 2026 — Primeira entrega da Fase 1 (em validação)

### Implementado nesta rodada
- Criado `src/data/recipes.ts` com receitas de crafting e cozinha orientadas a dados.
- Interior da casa agora possui uma bancada de crafting identificada, separada da mesa comum.
- Bancada abre uma interface com grade 3×3, receitas, ingredientes, quantidades e resultado.
- Receitas iniciais: tábua, peça de cerca e baú simples.
- Fogão abre uma interface de cozinha com receitas iniciais: refeição simples e sopa de ervas.
- Livro de receitas/projetos acessível ao lado da cama.
- Ingredientes só são consumidos depois da validação; resultados entram no inventário compartilhado.
- Refeições podem ser consumidas e recuperam saúde/vigor.
- Corrigido o salvamento da fazenda que antes sobrescrevia inventário e dinheiro com valores fixos. Agora esses dados são preservados do estado carregado.
- Adicionados estilos responsivos aos painéis de crafting e cozinha.

### Commits desta entrega
- `dbd4b96` — dados das receitas iniciais.
- `54ca608` — primeira implementação das estações da casa (commit intermediário com falha de formatação, corrigida em commit posterior).
- `03cc38e` — correção de formatação do código da cena.
- `77bfac0` — preservação de inventário/dinheiro no save.
- `fe9af20` — livro ao lado da cama e consumo de refeições.
- `5b4a4d1` — estilos finais dos botões de cozinha.

### Validação
- Build anterior ao último ajuste: TypeScript e build aprovados no run `49693797573`.
- Build do commit atual `5b4a4d1`: aguardando resultado do GitHub Actions.
- Teste real no navegador/desktop e em toque: ainda não executado; portanto, os itens permanecem `[~]` no roadmap e não estão marcados como concluídos.
- Próximo passo: aguardar build atual, corrigir qualquer erro, testar entrada/interação/fabricação/cozinha/consumo/sono/saída e persistência; só então fechar esta etapa.
