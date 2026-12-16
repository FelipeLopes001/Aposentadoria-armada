# Inventário do repositório antes do workspace Rust
**Data:** 16/12/2026  
**Branch:** `refatoramento`  
**Commit-base:** `9beee276cc354d41d950bcdcf6ff1998e12ffef2`

| Área | Caminho | Estado / proteção |
|---|---|---|
| Jogo HTML5 legado | `src/`, `index.html`, `package.json`, `vite.config.ts` | Phaser 4 + TypeScript + Vite; preservar em paralelo. |
| Testes web | `tests/unit/`, `tests/e2e/` | Vitest/Playwright do app web. |
| Assets publicados | `public/assets/`, `public/farm-atlas.svg` | Preservar arquivos e metadados. |
| Specs de arte | `art/specs/` | Fonte do SpriteKiln; não mover. |
| Pipeline de sprites | `tools/sprite-studio/`, `spritekiln.toml`, `requirements-sprites.txt`, workflow de sprites | Não alterar. |
| Android | `android/`, `capacitor.config.ts` | Wrapper existente, fora do aceite do workspace web Rust. |
| Documentação | `docs/` | GDD e sistemas seguem como fonte de requisitos; stack Phaser superada pela decisão posterior de Rust. |
| Spike Macroquad | `engine-spike/` | Prova isolada native/WASM/Chromium; manter como evidência histórica. |
| Spike ECS | `engine-spike/ecs-comparison/` | Comparação exploratória; não escolhe ECS definitiva. |
| Workflows legados | `build.yml`, `deploy-pages.yml`, `generate-sprites.yml`, `prepare-android.yml` | Preservar sem alterações. |

## Árvore nova
```text
engine/
  Cargo.toml
  README.md
  apps/aa_desktop/
  apps/aa_web/
  crates/aa_engine_core/
  crates/aa_engine_sim/
  crates/aa_engine_render/
  crates/aa_engine_assets/
  crates/aa_engine_platform/
  crates/aa_game/
  web/index.html
  web/smoke.mjs
```

## Fronteiras
- core: contratos portáveis sem I/O.
- sim: depende de core e permanece headless.
- render/assets/platform: dependem de core.
- game: compõe os cinco crates da engine.
- desktop/web: pontos de entrada por target.
- Nenhum código de `src/` é importado; nenhum crate novo é importado pelo app legado.

## Evidência de inspeção
- Árvore recursiva de 405 entradas Git consultada, sem truncamento.
- Root, `src/`, `tests/`, `tools/`, `art/`, `public/assets/`, `docs/`, spikes e workflows examinados.
- Nenhum workspace Cargo de produção preexistente; somente spikes isolados em `engine-spike/`.
- `engine/` não colide com código legado.
- Nenhuma alteração na branch `main`; nenhum arquivo legado foi movido ou apagado.
