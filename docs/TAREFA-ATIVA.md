# Tarefa ativa — Plano 0: Engine própria em Rust

**Status:** etapas 0.1–0.3 e subtarefas 0.4.1–0.4.5 concluídas e validadas.
**Branch:** `refatoramento` (a branch `main` permanece preservada).
**Próxima subtarefa:** 0.4.6 — câmera follow, bounds, zoom e conversão mundo/tela.
**Plano completo:** [PLANO-0-ENGINE-RUST.md](PLANO-0-ENGINE-RUST.md)

## Checklist do Plano 0

- [x] 0.1 — Pesquisa, requisitos e decisões arquiteturais.
- [x] 0.2 — Workspace Rust e pipeline de compilação.
- [x] 0.3 — Núcleo, runtime e relógio.
- [ ] 0.4 — Renderização 2D e câmera.
  - [x] 0.4.1 — Contrato RenderBackend e adaptador Miniquad.
  - [x] 0.4.2 — SpriteInstance e SpriteRenderer.
  - [x] 0.4.3 — Parser do atlas SpriteKiln e regiões nomeadas.
  - [x] 0.4.4 — Ordenação estável por camada/profundidade.
  - [x] 0.4.5 — Culling por viewport e batching ordenado.
  - [ ] 0.4.6 — Câmera follow, limites, zoom e conversão mundo/tela.
  - [ ] 0.4.7 — Testes visuais/capturas de referência e aceite da etapa.
- [ ] 0.5 — Mundo tilemap e recursos.
- [ ] 0.6 — Entidades, animação e input.
- [ ] 0.7 — Colisão e consultas espaciais.
- [ ] 0.8 — Áudio, UI e serviços de plataforma.
- [ ] 0.9 — Integração do primeiro cenário do jogo.
- [ ] 0.10 — Robustez, performance e release.

## Fechamento de 0.4.5

Implementação validada no código de `aa_engine_render`:

- Culling por viewport aplicado depois da ordenação de layer/depth.
- Bounds de sprites rotacionados calculados pelos quatro cantos em torno do pivô.
- Sprites parcialmente visíveis mantidos; sprites totalmente fora do viewport descartados.
- Opção explícita para desativar culling.
- Batches agrupam apenas comandos consecutivos da mesma textura, até 256 sprites por batch, sem reordenar grupos incompatíveis.
- Testes cobrem interseção, rotação, ordem, culling habilitado/desabilitado e capacidade/limites dos batches.

**Evidência:** [Engine CI #50071961077](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961077), commit `8844cb0ba069d64eed4bbcdf6240f43258369403`, sucesso em todos os gates: fmt, Clippy, 60 testes, build nativo, cargo-deny, WebAssembly, pacote HTML5, Chromium smoke e artefatos. Smoke: WASM HTTP 200, resize 960×540 → 640×720, zero erros JS. [Deploy Pages #50071961124](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961124) também passou.

**Limite registrado:** não foi executado benchmark de FPS/GPU em hardware físico; a subtarefa comprova o comportamento funcional do culling e do batching. A medição de performance fica para 0.10, sem antecipar otimizações não medidas.

## Regras operacionais

- Máximo de 20 tentativas por ciclo de verificação/correção.
- Não declarar build, teste, browser ou deploy sem evidência real.
- Se a atividade for apenas acompanhar um workflow já iniciado, aguardar 20 segundos antes da próxima consulta.
- Preservar GDD, assets-fonte, saves e a branch `main`.
- Não inventar mecânicas de gameplay nem tomar decisões técnicas reservadas ao usuário.
- Não iniciar a próxima etapa sem decompor a tarefa em subtarefas e registrar critérios de aceite.


**Subtarefas 0.4.5 — culling e batching (concluídas):**
- [x] 0.4.5.1 Revisar a fila ordenada e semântica do viewport.
- [x] 0.4.5.2 Calcular bounds visíveis de sprites, incluindo rotação em torno do pivô.
- [x] 0.4.5.3 Remover sprites totalmente fora do viewport e manter os parcialmente visíveis.
- [x] 0.4.5.4 Permitir desativar culling explicitamente; padrão habilitado.
- [x] 0.4.5.5 Agrupar somente sprites consecutivos com a mesma textura, com limite de 256 sprites por batch.
- [x] 0.4.5.6 Garantir que mudanças de textura e ordem visual interrompam o batch, sem reordenação global.
- [x] 0.4.5.7 Testar limites de batch, textura alternada, culling parcial/total, desativação e ordem estável.
- [x] 0.4.5.8 Executar Engine CI, Build HTML5 e Deploy Pages.

**Resultado técnico:** SpriteRenderer ordena primeiro por SpriteOrder, calcula o AABB do sprite já rotacionado, elimina somente os que não intersectam o viewport e preserva a ordem dos restantes. O culling pode ser desativado por set_culling_enabled(false). MiniquadRenderBackend agrupa batches de até 256 sprites consecutivos que usam o mesmo TextureHandle; não reorganiza sprites por textura, portanto transparência e sobreposição mantêm a ordem visual definida.

**Evidência 0.4.5:** Engine CI [#50071961077](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961077), SHA 8844cb0ba069d64eed4bbcdf6240f43258369403, success: fmt, Clippy, 60 testes, build nativo, cargo-deny, WASM, pacote HTML e Chromium smoke. Build HTML5 [#50071961217](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961217), tentativa 2, success: TypeScript, testes unitários/persistência, build de produção e 11 testes E2E. Deploy Pages [#50071961124](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961124), success. Na primeira tentativa do Build HTML5 houve uma falha intermitente no teste legado de colisão em foundation.spec.ts (posição 281.5 vs limite 280); o retry sem alteração de código passou nos 11 testes. O Engine CI anterior falhou primeiro por formatação e depois por expectativa incorreta no teste recém-adicionado; ambos foram corrigidos antes da execução aprovada.

**Limite:** culling é feito em coordenadas de tela, antes do backend. Ainda não existe transformação de câmera/mundo; a próxima subtarefa 0.4.6 deve definir esse contrato antes de alterar SpriteInstance.

**Próxima tarefa — 0.4.6: Camera2D e transformação mundo/tela.**
- [~] 0.4.6.1 Levantar requisitos de câmera do GDD e contratos atuais de SpriteInstance/RenderViewport.
- [ ] 0.4.6.2 Propor API Camera2D, semântica de centro/posição, zoom, rotação e viewport.
- [ ] 0.4.6.3 Definir política de conversão world-space para screen-space e ordem de aplicação dos transforms.
- [ ] 0.4.6.4 Apresentar a proposta para aprovação antes da implementação, pois os detalhes de comportamento ainda não foram aprovados.
- [ ] 0.4.6.5 Implementar apenas após aprovação.
