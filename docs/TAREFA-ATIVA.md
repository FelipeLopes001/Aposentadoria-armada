# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** Plano 0.1 concluído; Plano 0.2 em validação final. Miniquad 0.4.11 passou no Engine CI nativo/WASM/Chromium; deploy legado Pages ainda precisa concluir.
**Branch:** `refatoramento` (não modificar `main`).
**Plano:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Objetivo imediato
Construir uma engine 2D dedicada ao Aposentadoria Armada, com núcleo Rust independente de plataforma, build nativo e alvo WebAssembly/HTML5 comprovado.

## Checklist do Plano 0
- [x] 0.1 — Pesquisa, requisitos e decisões arquiteturais (0.1.1–0.1.6 concluídas).
- [~] 0.2 — Workspace Rust e pipeline de compilação (Miniquad 0.4.11 passou em fmt, Clippy, testes, build nativo, cargo-deny, WASM e smoke Chromium; deploy Pages ainda pendente).
- [ ] 0.3 — Núcleo, runtime e relógio.
- [ ] 0.4 — Renderização 2D e câmera.
- [ ] 0.5 — Mundo tilemap e recursos.
- [ ] 0.6 — Entidades, animação e input.
- [ ] 0.7 — Colisão e consultas espaciais.
- [ ] 0.8 — Áudio, UI e serviços de plataforma.
- [ ] 0.9 — Integração do primeiro cenário do jogo.
- [ ] 0.10 — Robustez, performance e release.

## Tarefa ativa
**0.2.7 — Fechar aceite do workspace e pipeline após validação Miniquad.**

O spike Macroquad #49903784449 e a comparação ECS #49907358545 permanecem como evidências históricas. Macroquad foi suspenso por RUSTSEC-2025-0035, sem supressão do advisory. O protótipo Miniquad 0.4.11 foi implementado nos executáveis desktop/web e validado integralmente no [Engine CI #49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119), commit `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`: fmt, Clippy, testes, build nativo, cargo-deny (advisories/licenças/bans/sources), build WASM, pacote HTML, smoke Chromium via HTTP e upload de artefatos passaram. Artefato `aa-engine-0.2-26abb2dd6efd76cdd252eb471c7d10b586d0ec06` foi gerado (254.756 bytes). A branch avançou depois somente com duas alterações documentais, confirmadas por comparação Git.

Build HTML5 legado no commit documental `ecfebd9c7b29263779c27c91e247011a16f3f769` passou (#49923467683). Deploy Pages correspondente (#49923467672) estava em execução na última consulta. O runner não executou a janela nativa com display e não houve teste físico em celular; o código atual só apresenta tela de cor sólida, não renderer 2D nem gameplay. A decisão Miniquad é aprovada para continuar prototipagem, não release final. Nenhum código foi alterado em `main`; saves, GDD, assets-fonte e pipeline legado permanecem preservados.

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

A arquitetura-base foi aprovada pelo usuário em 16/12/2026 e os ADRs 001–010 foram registrados em `docs/PLANO-0-ENGINE-RUST.md`. Permanecem adiadas as escolhas concretas de ECS, áudio, formatos finais de assets/mapas/saves e detalhes de plataforma. O inventário foi concluído e o workspace isolado foi criado em `engine/`. O CI passou em fmt, Clippy, teste de composição, build nativo e grafo. O gate de dependências bloqueou Macroquad por RUSTSEC-2025-0035 (soundness/use-after-free sem versão corrigida). O build WASM/browser está suspenso até decidir entre Miniquad direto ou wgpu; o advisory não será ignorado. Nenhum gameplay foi implementado. O jogo legado, saves, assets-fonte, deploy, pipeline Sprite Studio/SpriteKiln e a branch main permanecem protegidos.

## Regras operacionais
- Limite de 20 tentativas por ciclo de verificação/correção.
- Não declarar build, teste, execução browser ou deploy sem evidência real.
- Preservar GDD, assets, saves e histórico.
- Não inventar mecânicas de gameplay.
- Não iniciar a etapa seguinte antes do aceite da atual.

## Reinício dos planos anteriores
A decisão de 16/12/2026 reiniciou os checklists dos planos anteriores para não iniciados. Os documentos antigos foram preservados como referência histórica, mas suas entregas não contam como concluídas na nova execução. Ver [Índice e renumeração](INDICE-PLANOS.md).


## Estado atual — backend gráfico
Macroquad está suspenso após RUSTSEC-2025-0035, sem supressão. Miniquad 0.4.11 passou no CI completo #49922710119 (fmt, Clippy, testes, build nativo, cargo-deny, WASM, Chromium e artefato). Ver [análise e evidências](DECISAO-BACKEND-GRAFICO.md). O próximo passo após fechar o deploy legado é concluir 0.2 e iniciar 0.3 — núcleo/runtime/relógio. Teste nativo com display e teste físico em aparelho permanecem limitações registradas.
