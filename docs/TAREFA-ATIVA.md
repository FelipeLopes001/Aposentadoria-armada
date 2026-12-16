# Tarefa ativa — Plano 2: personagem, mundo e interface

**Status:** planejamento registrado; auditoria 2.1 concluída; implementação ainda não iniciada.  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Plano detalhado:** [PLANO-2.md](PLANO-2.md)  
**Plano anterior:** [PLANO-1.md](PLANO-1.md)

## Checklist

- [x] 2.1 — Auditoria de cenas, dados, controles, colisões, persistência e testes.
- [ ] 2.2 — Projeto de integração da cena jogável.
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

## Evidência inicial

- `GameApplication` já compõe o `SaveService`.
- `BootScene` ainda inicia o harness técnico `FoundationScene`.
- `FarmScene` contém implementação parcial reaproveitável (mapa, personagem por atlas, câmera, colisões, HUD, barra rápida, touch e persistência), mas também agrega sistemas de etapas posteriores. Será auditada seletivamente antes de qualquer integração.
- `GameState` já persiste posição, direção, vida, vigor, horário, dinheiro, ferramenta selecionada e inventário.
- `WorldCollisionSystem` existe, mas seu ator é tipado como sprite Arcade.
- A barra rápida atual em `FarmScene` não cumpre ainda a especificação final de nove posições.
- Os testes E2E existentes cobrem o harness técnico e persistência; serão ampliados para o fluxo jogável.

## Limites

Sem agricultura completa, crafting, cozinha, economia, animais, criaturas, espíritos, combate ou relógio avançando. Não alterar `main`, não remover saves legados e não introduzir regras fora do GDD.

## Próxima ação

Executar a subtarefa 2.2: definir a integração da cena jogável com base no código auditado, listando componentes a reutilizar, adaptar e manter isolados. Só depois iniciar arte e implementação do personagem.
