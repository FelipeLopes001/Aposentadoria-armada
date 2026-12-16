# Plano 2.6 — Câmera e limites do mundo

## Diretrizes
- Fonte de dimensões: `src/world/FarmMap.ts` (52×36 tiles de 32 px).
- A câmera acompanha o protagonista suavemente, sem alterar coordenadas persistidas.
- O viewport deve respeitar os limites do mundo; zoom responsivo calculado a partir da largura/altura disponíveis.
- HUD e painéis usam scroll factor zero.
- Não adicionar transições de região nem veículos nesta etapa.

## Subtarefas
- [x] 2.6.1 — Consolidar dimensões do mapa a partir da definição existente.
- [x] 2.6.2 — Configurar follow, bounds e zoom responsivo.
- [ ] 2.6.3 — Validar limites em desktop, retrato e paisagem por E2E.
- [ ] 2.6.4 — Validar que HUD e viewport não se sobrepõem nem deixam áreas inacessíveis.

## Critério de aceite
Câmera segue o jogador sem tremer, não ultrapassa o mundo, mantém a área jogável visível em três formatos e mantém UI fixa no viewport.
