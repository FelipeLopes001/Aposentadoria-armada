# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** Planos 0.1 e 0.2 concluídos; tarefas 0.3.1–0.3.3 concluídas com CI verde. Próxima tarefa: 0.3.4 — separação FixedUpdate/Update/Render.
**Branch:** `refatoramento` (não modificar `main`).
**Plano:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Objetivo imediato
Construir uma engine 2D dedicada ao Aposentadoria Armada, com núcleo Rust independente de plataforma, build nativo e alvo WebAssembly/HTML5 comprovado.

## Checklist do Plano 0
- [x] 0.1 — Pesquisa, requisitos e decisões arquiteturais (0.1.1–0.1.6 concluídas).
- [x] 0.2 — Workspace Rust e pipeline de compilação (Engine CI #49922710119; Build HTML5 #49924353914; Deploy Pages #49924353874, todos success).
- [ ] 0.3 — Núcleo, runtime e relógio.
- [ ] 0.4 — Renderização 2D e câmera.
- [ ] 0.5 — Mundo tilemap e recursos.
- [ ] 0.6 — Entidades, animação e input.
- [ ] 0.7 — Colisão e consultas espaciais.
- [ ] 0.8 — Áudio, UI e serviços de plataforma.
- [ ] 0.9 — Integração do primeiro cenário do jogo.
- [ ] 0.10 — Robustez, performance e release.

## Tarefa ativa
**0.3.4 — Separação das fases FixedUpdate, Update e Render.**

O Engine CI [#49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119), SHA `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`, concluiu com sucesso em todos os gates: fmt, Clippy, testes, build nativo, cargo-deny (advisories/licenças/bans/sources), build WASM, pacote HTML, smoke Chromium via HTTP e upload de artefato. O artefato `aa-engine-0.2-26abb2dd6efd76cdd252eb471c7d10b586d0ec06` foi gerado. Macroquad foi suspenso por RUSTSEC-2025-0035, sem supressão; Miniquad 0.4.11 é aprovado para continuar a prototipagem, ainda sem renderer 2D completo ou teste físico.

Build HTML5 legado [#49924353914](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353914) e Deploy Pages [#49924353874](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353874) passaram no head `0cdbb0c292b9c206466ba1e507ffd09c81054e4a`. O Engine CI foi executado em commit ancestral de código; comparação Git confirmou que commits posteriores até o head validado alteraram apenas documentação. `main`, GDD, saves, assets-fonte e pipeline Sprite Studio/SpriteKiln permanecem preservados.

**Tarefa 0.3.1 concluída:** contratos `EngineConfig`, `EngineState`, `EngineError` e `EngineLifecycle`; cinco testes específicos aprovados no CI #49925082593.

**Tarefa 0.3.2 concluída:** `Tick`, `TickRate` e `SimulationClock` implementam relógio lógico configurável e determinístico, com tempo injetado e sem wall clock. CI #49925979490: 11 testes passaram; fmt, Clippy, cargo-deny, build nativo/WASM e Chromium passaram.

**Tarefa 0.3.3 concluída:** `CatchUpLimit`, `FrameBudget`, ticks pendentes e `SimulationClock::consume` limitam o trabalho por frame sem descartar backlog. Doze testes passaram no [CI #49926524473](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49926524473), SHA `38878a1f9afc77539b45fba5872998f77af8f21b`; fmt, Clippy, cargo-deny, build nativo/WASM, Chromium e artefato também passaram.

Política de atraso: ticks pendentes são preservados e drenados dentro do orçamento de cada frame. Em perda de foco/aba inativa, o adaptador de plataforma deverá suspender a amostragem e reiniciar a referência temporal ao retomar, para não acumular o período suspenso. Integração fica para 0.3.5/0.8.

**Subtarefas da tarefa ativa 0.3.4:**
- [ ] 0.3.4.1 Definir resultado de frame: ticks, backlog e alpha de interpolação.
- [ ] 0.3.4.2 Definir ordem FixedUpdate → Update → Render, sem gameplay.
- [ ] 0.3.4.3 Separar dados interpolados de apresentação do estado autoritativo.
- [ ] 0.3.4.4 Definir renderização enquanto backlog existe, sem alterar/descartar ticks.
- [ ] 0.3.4.5 Testar ordem, alpha e invariância da simulação com FPS variável.
- [ ] 0.3.4.6 Rodar fmt, Clippy, testes, build nativo e WASM.
- [ ] 0.3.4.7 Revisar fronteiras core/sim/render e registrar evidência.

**Arquivos previstos:** contratos em `aa_engine_core`, integração headless em `aa_engine_sim` e testes.

**Aceite:** simulação avança somente em ticks fixos; Update/Render não alteram tick autoritativo; interpolação não mutante.

## Histórico e aceite da etapa 0.1
- [x] 0.1.5.1 Registrar fronteiras de crates e dependências permitidas.
- [x] 0.1.5.2 Registrar tipos/unidades e convenções de coordenadas propostas.
- [x] 0.1.5.3 Registrar política de dependências, features por target e versionamento.
- [x] 0.1.5.4 Revisar proposta inicial contra requisitos e riscos do GDD.
- [x] 0.1.5.5 Revisar e fechar contratos/ADRs com aprovação técnica.
- [x] 0.1.6.1 Matriz de riscos.
- [x] 0.1.6.2 Critérios de substituição de dependências/backends.
- [x] 0.1.6.3 Matriz de targets e features.
- [x] 0.1.6.4 Gates de CI e qualidade.
- [x] 0.1.6.5 Decisões adiadas e proteção do legado.
- [x] 0.1.6.6 Revisão final da etapa 0.1.

A arquitetura-base foi aprovada pelo usuário em 16/12/2026 e os ADRs 001–010 foram registrados em `docs/PLANO-0-ENGINE-RUST.md`. Permanecem adiadas as escolhas concretas de ECS, áudio, formatos finais de assets/mapas/saves e detalhes de plataforma. O inventário foi concluído e o workspace isolado foi criado em `engine/`. O CI Engine passou integralmente com Miniquad, incluindo cargo-deny, WASM e Chromium. Macroquad foi suspenso por RUSTSEC-2025-0035 sem ignorar o advisory. Nenhum gameplay foi implementado. O jogo legado, saves, assets-fonte, deploy, pipeline Sprite Studio/SpriteKiln e a branch main permanecem protegidos.

## Regras operacionais
- Limite de 20 tentativas por ciclo de verificação/correção.
- Não declarar build, teste, execução browser ou deploy sem evidência real.
- Preservar GDD, assets, saves e histórico.
- Não inventar mecânicas de gameplay.
- Não iniciar a etapa seguinte antes do aceite da atual.

## Reinício dos planos anteriores
A decisão de 16/12/2026 reiniciou os checklists dos planos anteriores para não iniciados. Os documentos antigos foram preservados como referência histórica, mas suas entregas não contam como concluídas na nova execução. Ver [Índice e renumeração](INDICE-PLANOS.md).


## Estado atual — backend gráfico
Macroquad está suspenso após RUSTSEC-2025-0035, sem supressão. Miniquad 0.4.11 passou no CI completo #49922710119 (fmt, Clippy, testes, build nativo, cargo-deny, WASM, Chromium e artefato). Ver [análise e evidências](DECISAO-BACKEND-GRAFICO.md). O próximo passo é implementar 0.3.1 — contratos do core. Teste nativo com display e teste físico em aparelho permanecem limitações registradas.
