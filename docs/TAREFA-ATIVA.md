# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** 0.1.3, 0.1.4 e arquitetura-base 0.1.5 aprovadas; ADRs registrados; etapa 0.1.6 em andamento.
**Branch:** `refatoramento` (não modificar `main`).
**Plano:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Objetivo imediato
Construir uma engine 2D dedicada ao Aposentadoria Armada, com núcleo Rust independente de plataforma, build nativo e alvo WebAssembly/HTML5 comprovado.

## Checklist do Plano 0
- [~] 0.1 — Pesquisa, requisitos e decisões arquiteturais (0.1.1–0.1.5 aprovadas; 0.1.6 em andamento).
- [ ] 0.2 — Workspace Rust e pipeline de compilação.
- [ ] 0.3 — Núcleo, runtime e relógio.
- [ ] 0.4 — Renderização 2D e câmera.
- [ ] 0.5 — Mundo tilemap e recursos.
- [ ] 0.6 — Entidades, animação e input.
- [ ] 0.7 — Colisão e consultas espaciais.
- [ ] 0.8 — Áudio, UI e serviços de plataforma.
- [ ] 0.9 — Integração do primeiro cenário do jogo.
- [ ] 0.10 — Robustez, performance e release.

## Tarefa ativa
**0.1.6 — Fechar riscos, critérios de substituição e gates técnicos antes do workspace.**

O spike Macroquad foi aprovado no workflow #49903784449. A comparação ECS foi aprovada no workflow #49907358545, com 3 testes unitários, workload nativo, check WASM e smoke Chromium aprovados. Evidências e limitações estão registradas em `docs/PLANO-0-ENGINE-RUST.md`.

## Próximas subtarefas 0.1.5
- [x] 0.1.5.1 Registrar fronteiras de crates e dependências permitidas.
- [x] 0.1.5.2 Registrar tipos/unidades e convenções de coordenadas propostas.
- [x] 0.1.5.3 Registrar política de dependências, features por target e versionamento.
- [x] 0.1.5.4 Revisar proposta inicial contra requisitos e riscos do GDD.
- [x] 0.1.5.5 Revisar e fechar contratos/ADRs com aprovação técnica.
- [ ] 0.1.6 Consolidar riscos, critérios de substituição e gates técnicos.

A arquitetura-base foi aprovada pelo usuário em 16/12/2026 e os ADRs 001–010 foram registrados em `docs/PLANO-0-ENGINE-RUST.md`. Permanecem adiadas as escolhas concretas de ECS, áudio, formatos finais de assets/mapas/saves e detalhes de plataforma. Nenhum workspace de produção foi criado; o próximo gate é concluir 0.1.6 antes de 0.2.

## Regras operacionais
- Limite de 20 tentativas por ciclo de verificação/correção.
- Não declarar build, teste, execução browser ou deploy sem evidência real.
- Preservar GDD, assets, saves e histórico.
- Não inventar mecânicas de gameplay.
- Não iniciar a etapa seguinte antes do aceite da atual.

## Reinício dos planos anteriores
A decisão de 16/12/2026 reiniciou os checklists dos planos anteriores para não iniciados. Os documentos antigos foram preservados como referência histórica, mas suas entregas não contam como concluídas na nova execução. Ver [Índice e renumeração](INDICE-PLANOS.md).
