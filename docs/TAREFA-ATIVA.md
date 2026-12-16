# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** subtarefa 0.1.2 concluída documentalmente; protótipo nativo/WASM ainda pendente.
**Branch:** `refatoramento` (não modificar `main`).
**Plano:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Objetivo imediato
Construir uma engine 2D dedicada ao Aposentadoria Armada, com núcleo Rust independente de plataforma, build nativo e alvo WebAssembly/HTML5 comprovado.

## Checklist do Plano 0
- [~] 0.1 — Pesquisa, requisitos e decisões arquiteturais (0.1.1 e 0.1.2 concluídas; protótipo e ADRs pendentes).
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
**0.1.3 — Prototipar build mínimo nativo e WASM do backend candidato; executar no navegador real.**

A comparação 0.1.2 foi registrada em `docs/PLANO-0-ENGINE-RUST.md`. Próxima ação: definir o spike mínimo e executar a prova nativa/browser. Cada subtarefa terá plano específico, critérios de aceite e evidência antes de ser marcada concluída.

## Regras operacionais
- Limite de 20 tentativas por ciclo de verificação/correção.
- Não declarar build, teste, execução browser ou deploy sem evidência real.
- Preservar GDD, assets, saves e histórico.
- Não inventar mecânicas de gameplay.
- Não iniciar a etapa seguinte antes do aceite da atual.

## Reinício dos planos anteriores
A decisão de 16/12/2026 reiniciou os checklists dos planos anteriores para não iniciados. Os documentos antigos foram preservados como referência histórica, mas suas entregas não contam como concluídas na nova execução. Ver [Índice e renumeração](INDICE-PLANOS.md).
