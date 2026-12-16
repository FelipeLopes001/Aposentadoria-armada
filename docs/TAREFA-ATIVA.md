# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** Planos 0.1 e 0.2 concluídos; tarefas 0.3.1–0.3.4 concluídas com CI verde. Próxima tarefa: 0.3.5 — runtime headless e integração do ciclo de vida.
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
**0.3.5 — Runtime headless e integração do ciclo de vida.**

O Engine CI [#49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119), SHA `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`, concluiu com sucesso em todos os gates: fmt, Clippy, testes, build nativo, cargo-deny (advisories/licenças/bans/sources), build WASM, pacote HTML, smoke Chromium via HTTP e upload de artefato. O artefato `aa-engine-0.2-26abb2dd6efd76cdd252eb471c7d10b586d0ec06` foi gerado. Macroquad foi suspenso por RUSTSEC-2025-0035, sem supressão; Miniquad 0.4.11 é aprovado para continuar a prototipagem, ainda sem renderer 2D completo ou teste físico.

Build HTML5 legado [#49924353914](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353914) e Deploy Pages [#49924353874](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353874) passaram no head `0cdbb0c292b9c206466ba1e507ffd09c81054e4a`. O Engine CI foi executado em commit ancestral de código; comparação Git confirmou que commits posteriores até o head validado alteraram apenas documentação. `main`, GDD, saves, assets-fonte e pipeline Sprite Studio/SpriteKiln permanecem preservados.

**Tarefas 0.3.1–0.3.3 concluídas:** contratos de lifecycle, relógio lógico, ticks pendentes e orçamento por frame foram implementados e validados nos CI #49925082593, #49925979490 e #49926524473. As evidências completas estão no Plano 0.

**Tarefa 0.3.4 concluída:** `InterpolationAlpha`, `FramePlan`, `FramePhase` e iterador de fases definem FixedUpdate repetido conforme ticks consumidos, seguido de Update e Render. Dezesseis testes passaram no [CI #49927157974](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49927157974), SHA `2419ad29dd9c614f057b44d4dd2373fefd527fed`; fmt, Clippy, cargo-deny, build nativo/WASM, Chromium e artefato passaram. Build HTML5 #49927158122 e Deploy Pages #49927157988 também passaram no mesmo SHA.

Limite: o FramePlan é ainda contrato imutável; callbacks/sistemas reais e runtime headless serão implementados em 0.3.5. Renderer real fica para 0.4.

**Subtarefas da tarefa ativa 0.3.5:**
- [ ] 0.3.5.1 Inspecionar contratos e dependências atuais de aa_engine_sim.
- [ ] 0.3.5.2 Definir FrameRunner headless em aa_engine_sim.
- [ ] 0.3.5.3 Integrar Running/Paused/Stopping; pausa não acumula nem consome tempo.
- [ ] 0.3.5.4 Definir retomada sem injetar período de aba inativa.
- [ ] 0.3.5.5 Testar start/pause/resume/stop, tempo injetado, orçamento e backlog.
- [ ] 0.3.5.6 Garantir ausência de loop interno ilimitado e wall clock.
- [ ] 0.3.5.7 Rodar fmt, Clippy, testes, build nativo/WASM e Chromium.
- [ ] 0.3.5.8 Revisar fronteiras core/sim/platform e fechar tarefa.

**Arquivos previstos:** `engine/crates/aa_engine_sim/src/lib.rs`, testes e documentação.

**Aceite:** runner headless respeita estado e orçamento, preserva backlog, ignora tempo suspenso e segue fases contratadas.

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
