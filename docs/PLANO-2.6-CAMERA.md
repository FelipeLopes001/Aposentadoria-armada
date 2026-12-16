> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Plano 2.6 — Câmera e limites do mundo

## Diretrizes
- Fonte de dimensões: `src/world/FarmMap.ts` (52×36 tiles de 32 px).
- A câmera acompanha o protagonista suavemente, sem alterar coordenadas persistidas.
- O viewport deve respeitar os limites do mundo; zoom responsivo calculado a partir da largura/altura disponíveis.
- HUD e painéis usam scroll factor zero.
- Não adicionar transições de região nem veículos nesta etapa.

## Subtarefas
- [ ] 2.6.1 — Consolidar dimensões do mapa a partir da definição existente.
- [ ] 2.6.2 — Configurar follow, bounds e zoom responsivo.
- [ ] 2.6.3 — Limites X/Y validados por E2E desktop.
- [ ] 2.6.4 — HUD em scroll factor zero; E2E confirma barra inferior sem sobrepor o HUD em retrato/paisagem.

## Critério de aceite
Câmera segue o jogador sem tremer, não ultrapassa o mundo, mantém a área jogável visível em três formatos e mantém UI fixa no viewport.


## Evidências

- Teste de câmera inicial passou no workflow [49727406800](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49727406800).
- E2E final [49812069955](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49812069955): typecheck, unitários, build e 11 testes E2E aprovados, incluindo limites X/Y e separação HUD/barra em retrato/paisagem.
