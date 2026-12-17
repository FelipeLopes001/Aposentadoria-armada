# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** etapas 0.1–0.3 e 0.4.1–0.4.4 concluídas e validadas. Etapa ativa: 0.4.5 — culling e batching preservando ordem.
**Branch:** `refatoramento` (não modificar `main`).
**Plano:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Objetivo imediato
Construir uma engine 2D dedicada ao Aposentadoria Armada, com núcleo Rust independente de plataforma, build nativo e alvo WebAssembly/HTML5 comprovado.

## Checklist do Plano 0
- [x] 0.1 — Pesquisa, requisitos e decisões arquiteturais (0.1.1–0.1.6 concluídas).
- [x] 0.2 — Workspace Rust e pipeline de compilação (Engine CI #49922710119; Build HTML5 #49924353914; Deploy Pages #49924353874, todos success).
- [x] 0.3 — Núcleo, runtime e relógio (0.3.1–0.3.6 concluídas).
- [ ] 0.4 — Renderização 2D e câmera.
- [ ] 0.5 — Mundo tilemap e recursos.
- [ ] 0.6 — Entidades, animação e input.
- [ ] 0.7 — Colisão e consultas espaciais.
- [ ] 0.8 — Áudio, UI e serviços de plataforma.
- [ ] 0.9 — Integração do primeiro cenário do jogo.
- [ ] 0.10 — Robustez, performance e release.

## Tarefa ativa
**0.4.5 — Implementar culling e batching de sprites sem reordenar comandos incompatíveis com a ordem visual.**

O Engine CI [#49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119), SHA `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`, concluiu com sucesso em todos os gates: fmt, Clippy, testes, build nativo, cargo-deny (advisories/licenças/bans/sources), build WASM, pacote HTML, smoke Chromium via HTTP e upload de artefato. O artefato `aa-engine-0.2-26abb2dd6efd76cdd252eb471c7d10b586d0ec06` foi gerado. Macroquad foi suspenso por RUSTSEC-2025-0035, sem supressão; Miniquad 0.4.11 é aprovado para continuar a prototipagem, ainda sem renderer 2D completo ou teste físico.

Build HTML5 legado [#49924353914](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353914) e Deploy Pages [#49924353874](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353874) passaram no head `0cdbb0c292b9c206466ba1e507ffd09c81054e4a`. O Engine CI foi executado em commit ancestral de código; comparação Git confirmou que commits posteriores até o head validado alteraram apenas documentação. `main`, GDD, saves, assets-fonte e pipeline Sprite Studio/SpriteKiln permanecem preservados.

**Tarefas 0.3.1–0.3.4 concluídas:** lifecycle/configuração, relógio lógico, orçamento de catch-up e FramePlan de fases passaram nos CI #49925082593, #49925979490, #49926524473 e #49927157974.

**Tarefa 0.3.5 concluída:** `aa_engine_sim::FrameRunner` integra SimulationClock, CatchUpLimit, EngineLifecycle e FramePlan sem depender de renderer/plataforma. Cinco testes headless passaram: avanço limitado, pausa sem acumular tempo, retomada, backlog preservado e rejeição de frames em estados inválidos. CI [#49928663601](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49928663601), SHA `9c00d5633efc01b6de232704c07f50721e3e60a7`, passou em fmt, Clippy, 22 testes, build nativo, cargo-deny, WASM, Chromium e artefato. Build HTML5 #49928663404 e Deploy Pages #49928663425 passaram no mesmo SHA.

Limite: FrameRunner produz plano e aplica lifecycle/orçamento; GameRuntime agora o chama a partir do update dos hosts desktop/web, mas ainda não executa callbacks dos sistemas de gameplay. O renderer 2D final e o gameplay continuam não implementados.

**Tarefa 0.3.6 concluída:** desktop e web usam `GameRuntime` compartilhado; os hosts injetam delta monotônico; o core/sim não importam Miniquad; `draw` não avança simulação. O [Engine CI #49934498037](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498037), SHA `bc3945b2a37170392080f0705365ce6c00781c4a`, passou com 30 testes, fmt, Clippy, build nativo, cargo-deny, WASM e Chromium. O smoke reportou HTTP 200, canvas 960×540 → 640×720 e zero erros JS. Build HTML5 #49934498032 e Deploy Pages #49934498060 passaram no mesmo SHA. O `engine/Cargo.lock` foi extraído do artefato validado e versionado no repositório para fixar a resolução das dependências.

**Relógio:** desktop usa `std::time::Instant`; WASM usa `miniquad::date::now()` com o import do loader alterado no empacotamento para `performance.now()`. `FrameTimeTracker` descarta deltas ≥1s e reestabelece baseline para não simular o tempo de suspensão. É heurística do host, pois o EventHandler utilizado não fornece uma notificação de foco/visibilidade uniforme para todas as plataformas.

**Limites:** o FramePlan ainda não executa callbacks de gameplay; não há renderer 2D final. O Chromium smoke valida inicialização do WASM e resize, não gameplay nem teste físico. Nenhum arquivo de `main`, GDD, saves ou assets legados foi alterado.

**Subtarefas 0.4.1 — concluídas:**
- [x] 0.4.1.1 Inspecionar `aa_engine_render`, GDD e fronteiras atuais dos hosts.
- [x] 0.4.1.2 Aprovar RenderFrame + RenderCommand::Sprite + TextureHandle generacional; coordenadas Y-down e filtro Nearest padrão.
- [x] 0.4.1.3 Implementar trait `RenderBackend`, tipos neutros e comandos de sprite/viewport/clear.
- [x] 0.4.1.4 Definir ciclo de vida explícito, validação RGBA8/regiões e rejeição de handles obsoletos.
- [x] 0.4.1.5 Criar FakeBackend headless e testes de contrato/ordem.
- [x] 0.4.1.6 Implementar adaptador Miniquad em desktop/WASM, feature-gated dentro de `aa_engine_render`.
- [x] 0.4.1.7 Executar fmt, Clippy, testes, cargo-deny, builds nativo/WASM e smoke Chromium.
- [x] 0.4.1.8 Registrar decisão, limitações e evidência de fechamento.

**Implementação validada:** `engine/crates/aa_engine_render/src/lib.rs` contém o contrato neutro, validações e FakeBackend; `engine/crates/aa_engine_render/src/miniquad_backend.rs` contém o adaptador Miniquad com shader GLSL/MSL, texturas RGBA8, atualização parcial, filtros Nearest/Linear, wrap, buffers, pipeline alpha e desenho de sprites com rotação/pivô/flip. `aa_desktop` e `aa_web` instanciam o adaptador somente na composição do host. O `aa_game` e a simulação não recebem tipos Miniquad.

**Evidência:** Engine CI [#49943048926](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49943048926), commit `8eacbae38b08d8e67321ea3fdbfe99d5647be725`, conclusão `success`: fmt, Clippy, 41 testes (16 core, 5 sim, 11 render, 5 platform, 4 game), build nativo, inspeção de dependências, cargo-deny, WASM, pacote web, Chromium smoke e upload de artefato. O `engine/Cargo.lock` registra a dependência opcional Miniquad do adaptador.

**Limites remanescentes da etapa:** ainda não há fachada de alto nível que gere comandos a partir de sprites/câmera do mundo, atlas, camadas/ordenação ou batching/culling. O smoke Chromium valida a inicialização do backend e o loop de apresentação; não é prova de gameplay nem teste físico de aparelho. Esses itens pertencem às subtarefas seguintes de 0.4.

**Próxima tarefa:** 0.4.2 — desenho de textura/sprite com origem, pivô, escala e flip, seguida por atlas, camadas, câmera e validação visual.

**Subtarefas ativas 0.4.2 — SpriteInstance e SpriteRenderer:**
- [x] 0.4.2.1 Revisar o contrato SpriteDraw e separar transform de sprite do comando final de backend.
- [x] 0.4.2.2 Implementar SpriteInstance com posição, origem normalizada, escala por eixo, rotação, tint e flip.
- [x] 0.4.2.3 Implementar fila SpriteRenderer preservando ordem e submetendo frames pelo trait neutro.
- [x] 0.4.2.4 Testar origem top-left/center, escala não uniforme, rotação, tint, flip e transform inválido.
- [x] 0.4.2.5 Executar fmt, Clippy, testes, cargo-deny, builds nativo/WASM e smoke Chromium.
- [x] 0.4.2.6 Registrar evidências e fechar a subtarefa.

**Arquivos:** engine/crates/aa_engine_render/src/sprite.rs, engine/crates/aa_engine_render/src/lib.rs e documentação.

**Evidência 0.4.2:** Engine CI [#49944182224](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49944182224), commit d9d960b8648139378795288a7504a0d24f2dbf17, success: fmt, Clippy, 46 testes (16 core, 5 sim, 16 render, 5 platform, 4 game), build nativo, cargo-deny, WASM, Chromium smoke e artefato. Build HTML5 [#49944182152](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49944182152) e Deploy Pages [#49944182151](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49944182151) também concluíram success.

**Aceite 0.4.2:** SpriteInstance converte transform explícito em SpriteDraw; SpriteRenderer preserva ordem e submete o frame ao RenderBackend. A origem padrão é top-left sem deslocamento implícito; scale é por eixo e baseada no tamanho da região-fonte. A conversão mundo/câmera permanece em 0.4.6.

**Subtarefas 0.4.4 — ordenação estável:**
- [x] 0.4.4.1 Revisar a fila atual e o contrato RenderCommand sem alterar o backend.
- [x] 0.4.4.2 Definir SpriteOrder com layer e depth explícitos, sem inferir ordenação a partir de posição.
- [x] 0.4.4.3 Implementar ordenação estável: valores menores primeiro; empates preservam inserção.
- [x] 0.4.4.4 Manter draw_sprite com ordem padrão e adicionar draw_sprite_with_order.
- [x] 0.4.4.5 Testar camadas, profundidade, empates, fila vazia e renderização.
- [x] 0.4.4.6 Executar CI completo e registrar evidências.

**Regra:** layer/depth são metadados de apresentação fornecidos pelo chamador; não alteram posição, física ou regras do jogo.

**Evidência 0.4.4:** Engine CI [#49947148107](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49947148107), commit e73f4857743e1d5b2e46bf2bbf3b0e1432aa98e5, success: fmt, Clippy, 55 testes, build nativo, cargo-deny, WASM, Chromium smoke e artefato. Build HTML5 [#49947148260](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49947148260) e Deploy Pages [#49947148109](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49947148109) também success.

**Inventário real do Sprite Studio/SpriteKiln concluído:** 18 JSONs de runtime usam frames, meta (compatível com Aseprite) e spritekiln (extensão própria). Cada asset tem seu próprio PNG/JSON; não há atlas global combinado. Os 18 arquivos atuais usam spritekiln.format=1 e RGBA8888; não usam frames rotated/trimmed atualmente, mas o parser preserva e valida ambos. O formato contém pivot fracionário, direções, durações, frameTags, animações, sockets/eventos e referências a mapas normal/emissive. O farm-atlas.svg é referência SVG, não atlas runtime. Nenhum produtor ou asset foi alterado.

**Implementação:** aa_engine_assets agora oferece SpriteAtlas, AtlasRegion, PixelRect e PixelSize, com parser JSON, regiões nomeadas, pivot normalizado, referências de PNG/normal/emissive, validação de dimensões, retângulos, trim/rotação, duração, direções e nomes de arquivos. Campos extras são tolerados para permitir evolução do formato sem perder compatibilidade. serde_json está fixado em 1.0.157 e o Cargo.lock foi atualizado com versões e checksums gerados pelo Cargo.

**Testes:** 8 testes do crate de assets, incluindo parsing de todos os 18 JSONs reais (178 regiões), frame trim/rotacionado, bounds, pivot, duração, caminhos e dimensões.

**Evidência 0.4.3:** Engine CI [#49946561103](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49946561103), commit bcbe310ccb6403ceb40f1758668fe25d50210200, success: fmt, Clippy, 54 testes, build nativo, cargo-deny, WASM, Chromium smoke e artefato. Build HTML5 [#49946561169](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49946561169) e Deploy Pages [#49946561110](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49946561110) também passaram.

**Limites:** o parser valida metadados; a leitura/decodificação da imagem PNG e a criação do TextureHandle permanecem no carregador de assets da etapa 0.5. Campos de animação são tolerados, mas sua execução pertence a 0.6.4. A etapa não modifica nem reexporta sprites.

**Próxima:** 0.4.4 — ordenação estável de sprites por camada e profundidade.
**Regra de coordenadas:** SpriteInstance.position é screen-space lógico. A conversão mundo/câmera será adicionada em 0.4.6; não há offsets implícitos, a origem inicial é top-left e a escala base deriva da região-fonte.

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


## Estado atual — backend gráfico e runtime
Macroquad permanece suspenso por RUSTSEC-2025-0035, sem supressão. Miniquad 0.4.11 passou no CI completo #49934498037, incluindo WASM/Chromium e patch de relógio monotônico; Build HTML5 e Deploy Pages passaram no mesmo SHA. O próximo passo é 0.4.1 — contrato RenderBackend. O renderer 2D final, execução nativa com display e teste físico em aparelho permanecem pendentes. Ver [análise e evidências](DECISAO-BACKEND-GRAFICO.md).
