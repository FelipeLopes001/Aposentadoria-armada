# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** Plano 0.1 concluído; arquitetura e ADRs aprovados; gate técnico para 0.2 liberado.
**Branch:** `refatoramento` (não modificar `main`).
**Plano:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Objetivo imediato
Construir uma engine 2D dedicada ao Aposentadoria Armada, com núcleo Rust independente de plataforma, build nativo e alvo WebAssembly/HTML5 comprovado.

## Checklist do Plano 0
- [x] 0.1 — Pesquisa, requisitos e decisões arquiteturais (0.1.1–0.1.6 concluídas).
- [~] 0.2 — Workspace Rust e pipeline de compilação (estrutura criada; build nativo validado; backend bloqueado por advisory).
- [ ] 0.3 — Núcleo, runtime e relógio.
- [ ] 0.4 — Renderização 2D e câmera.
- [ ] 0.5 — Mundo tilemap e recursos.
- [ ] 0.6 — Entidades, animação e input.
- [ ] 0.7 — Colisão e consultas espaciais.
- [ ] 0.8 — Áudio, UI e serviços de plataforma.
- [ ] 0.9 — Integração do primeiro cenário do jogo.
- [ ] 0.10 — Robustez, performance e release.

## Tarefa ativa
**0.2.3.5.2 — Validar protótipo Miniquad direto e auditar dependências.**

O spike Macroquad foi aprovado no workflow #49903784449. A comparação ECS foi aprovada no workflow #49907358545, com 3 testes unitários, workload nativo, check WASM e smoke Chromium aprovados. Evidências e limitações estão registradas em `docs/PLANO-0-ENGINE-RUST.md`.

O protótipo Miniquad 0.4.11 foi iniciado nos executáveis desktop e web, removendo Macroquad desses dois manifests. O ponto de entrada usa EventHandler/GlContext e ainda é somente uma tela de cor sólida. A alteração está sem validação CI; não marcar como concluída até fmt, Clippy, testes, build nativo, WASM, cargo-deny e smoke Chromium passarem. O conector GitHub disponível nesta sessão permite ler/escrever arquivos e consultar execuções, mas não oferece disparo manual de workflow; commits via API não produziram execução consultável. É necessário obter uma execução real do workflow `Rust Engine — Native and Web` antes de aceitar o backend. Detalhes em `DECISAO-BACKEND-GRAFICO.md`.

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


## Bloqueio atual — backend gráfico
A decisão Macroquad está suspensa após o CI detectar RUSTSEC-2025-0035. Ver [análise de backend e alternativas](DECISAO-BACKEND-GRAFICO.md) no Plano 0. O próximo passo é escolher a alternativa; não suprimir o advisory.
