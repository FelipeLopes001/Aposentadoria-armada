# Catálogo de conteúdo — arquitetura de dados

O GDD define os sistemas; este catálogo define apenas o formato de dados para acrescentar conteúdo sem duplicar lógica.

## Metas aprovadas
- 100 mobs, entre comuns, raros, domesticáveis e chefes.
- 400 plantas, contando árvores, flores, cultivos, arbustos, cogumelos e espécies mágicas.
- Itens com raridade: comum, incomum, raro, épico, lendário e mítico.
- Passivas associadas a itens, criaturas e efeitos de infusão.
- Infusão mágica em itens com elemento, catalisadores, proficiência e estabilidade.

## Regras
1. Cada registro usa ID estável, único e legível.
2. Conteúdo é data-driven; não implementar comportamento individual dentro da cena.
3. Raridade informa expectativa de obtenção e valor, não substitui função ou identidade.
4. Passivas têm gatilho, efeito e descrição explícitos.
5. Infusão não apaga o item-base; registra elemento, nível e estabilidade.
6. Os dez elementos do GDD são a lista de referência; elementos novos exigem atualização do GDD.
7. Os 100 mobs e 400 plantas serão cadastrados em lotes validados, com habitats, comportamento/uso, ciclo e dados de gameplay — não como nomes vazios.

## Tipos
- `src/data/items.ts`: raridade, slots, passivas e infusão.
- `src/data/mobs.ts`: disposição, funções, domesticação, combate, utilidade e drops.
- `src/data/plants.ts`: tipo, estação, crescimento, regrowth, colheita, uso, magia e mutação.

## Ordem de conteúdo
1. Criaturas e plantas necessárias à primeira área jogável.
2. Conteúdo de floresta, loja, cultivo e primeira invasão.
3. Completar os 100 mobs e 400 plantas por lotes, cobrindo regiões e progressão.
4. Validar duplicidade de IDs, referências de itens, chances, tempos e estações em CI.
