# Tarefa ativa — Plano 2: personagem, mundo e interface

**Status:** arquitetura definida e aprovada; auditoria 2.1 e projeto 2.2 concluídos; próxima subtarefa: 2.3 — arte original do protagonista.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Plano detalhado:** [PLANO-2.md](PLANO-2.md)  
**Arquitetura:** [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md)

## Checklist

- [x] 2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.
- [x] 2.2 — Projeto de integração da cena jogável; arquitetura nova modular aprovada.
- [ ] 2.3 — Arte original do protagonista.
- [ ] 2.4 — Controlador e animações do personagem.
- [ ] 2.5 — Controles desktop e touch.
- [ ] 2.6 — Câmera e limites do mundo.
- [ ] 2.7 — Colisões do mundo.
- [ ] 2.8 — Interação contextual.
- [ ] 2.9 — HUD principal.
- [ ] 2.10 — Barra rápida de nove posições.
- [ ] 2.11 — Interface de inventário.
- [ ] 2.12 — Responsividade e navegação por toque.
- [ ] 2.13 — Integração e validação final.

## Evidências e decisões

- `GameApplication` compõe Phaser e `SaveService`; a inicialização assíncrona precisa ser coordenada antes de consumir o estado.
- `GameState` é a fonte canônica para posição/direção, vida, vigor, mundo, dinheiro, ferramenta selecionada e inventário.
- `SaveService`/codec/repositório do Plano 1 serão reaproveitados como fronteira de persistência.
- Nova `WorldScene`, novos módulos de personagem, input, mundo, colisão, interação e UI serão criados; não haverá dependência de `FarmScene`.
- `FoundationScene` permanece isolada para regressão. Nenhum arquivo legado ou save será apagado.
- A arquitetura detalhada, responsabilidades, fluxo de estado e matriz de reaproveitamento estão em [ARQUITETURA-PLANO-2.md](ARQUITETURA-PLANO-2.md).

## Limites

Sem relógio avançando, agricultura, crafting, cozinha, economia, NPCs, animais, criaturas, espíritos, combate ou sistemas de etapas posteriores. Não alterar `main`, não remover saves legados e não introduzir regras fora do GDD.

## Próxima ação

Executar somente a subtarefa 2.3: definir e produzir a arte original do protagonista, validar dimensões, pivô, transparência, grade de animação e leitura em escala de jogo antes de integrar qualquer código de personagem.
