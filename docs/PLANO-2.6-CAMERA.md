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
- [~] 2.6.3 — Limites X/Y testados por E2E desktop; rodada ampliada para os dois eixos em desktop e layouts mobile em andamento.
- [~] 2.6.4 — HUD permanece em scroll factor zero; E2E verifica barra inferior sem sobrepor o HUD em retrato/paisagem; rodada ampliada em andamento.

## Critério de aceite
Câmera segue o jogador sem tremer, não ultrapassa o mundo, mantém a área jogável visível em três formatos e mantém UI fixa no viewport.


## Evidências

- Teste de câmera inicial passou no workflow [49727406800](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49727406800).
- Nova rodada com checagem de limite X/Y e separação HUD/barra: [49812069955](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49812069955).
