# Plano 0 — Engine própria em Rust para Aposentadoria Armada

**Estado:** etapas 0.1, 0.2 e 0.3 concluídas; 0.4.1–0.4.5 concluídas e validadas. Próxima subtarefa: 0.4.6 — câmera follow, bounds, zoom e conversão mundo/tela.
**Branch de trabalho:** `refatoramento`
**Branch preservada:** `main` (não modificar).
**Produto:** engine 2D exclusiva para Aposentadoria Armada; sem editor visual ou interface de criação genérica.
**Fonte de verdade de gameplay:** GDD e documentos de design existentes. A engine não autoriza inventar mecânicas.

## 0. Objetivo e princípios

Construir uma engine 2D modular em Rust, testável sem janela (headless), executável nativamente e preparada desde o início para WebAssembly/HTML5. O jogo será um cliente da engine, não parte inseparável dela.

Princípios:
1. Engine própria significa arquitetura, contratos, sistemas e runtime próprios. Podemos usar bibliotecas maduras como backends; não vamos reimplementar APIs de sistema operacional, GPU ou codecs sem necessidade.
2. O núcleo de simulação não conhece janela, DOM, GPU, teclado físico, IndexedDB ou filesystem.
3. O jogo não depende diretamente da biblioteca gráfica. Backend é substituível atrás de interfaces internas.
4. Sistemas devem ser testáveis em headless, determinísticos quando aplicável e observáveis por logs/diagnósticos.
5. Um plano principal por vez; cada tarefa é dividida antes em subtarefas com arquivos previstos, dependências e critérios de aceite.
6. Nenhum checklist vira concluído apenas por compilar. Exigir teste funcional e evidência.
7. Até 20 tentativas por ciclo de verificação/correção; depois parar, registrar o bloqueio e pedir orientação.
8. Saves existentes e documentos de design são preservados. Não apagar nem migrar dados sem plano aprovado.
9. Nenhum recurso ou regra de gameplay é inventado para preencher lacunas do GDD.

## 1. Arquitetura candidata

### 1.1 Núcleo e fronteiras

Workspace Cargo com crates separados por responsabilidade, ajustados conforme o protótipo:
- `aa_engine_core`: tipos fundamentais, relógio, eventos, IDs, configuração, ciclo de vida e contratos.
- `aa_engine_sim`: mundo de simulação, ECS/entidades, sistemas e atualização fixa.
- `aa_engine_render`: abstrações de renderização, câmera, sprites, atlas, camadas, ordenação e animação visual.
- `aa_engine_platform`: adaptadores de janela, tempo, entrada, áudio e armazenamento.
- `aa_engine_assets`: catálogo, carregamento, validação, cache, atlas e pipeline de recursos.
- `aa_game`: regras, cenas/conteúdo e composição específica do Aposentadoria Armada.
- `aa_web` e `aa_desktop` (ou bins equivalentes): pontos de entrada por plataforma, sem lógica de gameplay.

A separação em crates será confirmada no 0.1. Não fragmentar em excesso antes de haver necessidade real.

### 1.2 Backend inicial a validar

Macroquad 0.4.16 foi suspenso após RUSTSEC-2025-0035. Miniquad 0.4.11 está sendo validado como backend direto, encapsulado nos executáveis; o renderer 2D próprio ainda será implementado em 0.4. wgpu permanece alternativa se Miniquad apresentar limitação comprovada. Ver `docs/DECISAO-BACKEND-GRAFICO.md`.

### 1.3 Bibliotecas candidatas, sujeitas a protótipos

- ECS: começar comparando ECS próprio mínimo com `bevy_ecs` isolado. Decidir com benchmark simples e teste de ergonomia; não adotar Bevy App/Renderer.
- Matemática: tipos pequenos próprios ou glam, sem misturar coordenadas de tela e mundo.
- Colisão 2D: iniciar com formas AABB/círculo/segmento e consultas espaciais adequadas ao mapa; avaliar rapier2d apenas se o GDD exigir solver/recursos físicos que justifiquem a dependência.
- Dados: serde para formatos de conteúdo/saves; formato textual legível para definições de desenvolvimento e formato compacto opcional para distribuição, após medir.
- Áudio: backend encapsulado; avaliar Macroquad audio versus kira/rodio de acordo com WASM, latência e formatos necessários.
- Testes: cargo test, testes de integração, testes determinísticos e browser automation para build WebAssembly.
- Ferramentas: cargo fmt, clippy, deny/auditoria de dependências e logs estruturados.

Nenhuma dependência candidata é considerada aprovada antes da subtarefa de spike e verificação de licenças, manutenção, versões e suporte wasm.

## 2. Sistemas que a engine deverá suportar

1. Runtime e ciclo de vida: inicialização, atualização, renderização, pausa, foco, resize, encerramento e recuperação de falhas.
2. Tempo: passo fixo de simulação, renderização independente, interpolação visual, limite de catch-up e política para pausa/aba de navegador inativa.
3. Renderização 2D: sprites RGBA, atlas, regiões, pivôs, escala, flip, tint, alpha, ordenação por camada/profundidade, batching e culling.
4. Mundo: coordenadas de mundo/tela, tilemaps em camadas, chunks, mapas grandes, objetos posicionados livremente e dados de cenário.
5. Câmera: follow, limites, zoom, viewport, conversão de coordenadas e suporte a resoluções/razões de aspecto diferentes.
6. Animação: clips nomeados, frames, duração, loop, transições e eventos de animação; animação visual separada da simulação.
7. Entidades e componentes: entidades com IDs estáveis durante a sessão, componentes de transform, sprite, animação, collider, tags e componentes de gameplay; sistemas independentes.
8. Física/colisão: colisão estática e dinâmica necessária ao jogo, sensores, consultas de proximidade, camadas/máscaras, debug draw e regras explícitas de bloqueio.
9. Input: teclado, mouse, controle e toque; ações abstratas, mapeamento configurável, bordas pressed/released e prevenção de input duplicado.
10. Assets: carregamento assíncrono quando suportado, cache, validação, mensagens de erro claras, referências estáveis e ferramentas de inspeção headless.
11. Áudio: efeitos, música, volume por grupo, pausa, foco e fallback silencioso em ambientes sem áudio.
12. UI de jogo: camada 2D para HUD, menus e inventário, sem exigir editor ou toolkit de UI de engine.
13. Persistência: interface de armazenamento independente da plataforma; adaptadores nativo e navegador; versionamento, validação, backup e migração definidos no plano de jogo, sem perder saves legados.
14. Debug/diagnóstico: overlay opcional de FPS/tick, entidades, colisores, bounds, draw calls, logs e captura de estado.
15. Testabilidade: runtime headless, relógio controlável, RNG com seed, snapshots e testes reproduzíveis.
16. Distribuição: build nativa e WebAssembly, pacote HTML, assets com caminhos relativos, compressão e CI com artefatos.

## 3. Etapas principais

| Status | Etapa | Resultado esperado |
|---|---|---|
| [x] | 0.1 — Pesquisa, requisitos e decisões arquiteturais | ADRs, matriz de dependências, riscos e prova de backend nativo/WASM. |
| [x] | 0.2 — Workspace Rust e pipeline de compilação | Workspace limpo, lint, testes, builds desktop e wasm no CI. |
| [x] | 0.3 — Núcleo, runtime e relógio | App loop, ciclo de vida, fixed timestep, interpolação e modo headless. |
| [ ] | 0.4 — Renderização 2D e câmera | Sprites, atlas, pivôs, camadas, ordenação, câmera e resize. |
| [ ] | 0.5 — Mundo tilemap e recursos | Tilemaps em camadas/chunks, objetos, catálogo e carregador de assets. |
| [ ] | 0.6 — Entidades, animação e input | ECS/entidades, clips, controles abstratos e integração de personagem. |
| [ ] | 0.7 — Colisão e consultas espaciais | Corpos/colliders, sensores, camadas, debug visual e testes de bloqueio. |
| [ ] | 0.8 — Áudio, UI e serviços de plataforma | Áudio, HUD/UI 2D, armazenamento nativo/WASM e foco/pausa. |
| [ ] | 0.9 — Integração do primeiro cenário do jogo | Fazenda mínima jogável com personagem, cenário, câmera, colisões e assets reais disponíveis. |
| [ ] | 0.10 — Robustez, performance e release | Testes integrados, benchmark, regressão, artefatos desktop/WASM e documentação. |

## 4. Detalhamento preliminar das subtarefas



### 0.1.3 — Spike Macroquad nativo e WASM (CONCLUÍDO)

**Escopo:** protótipo isolado em `engine-spike/`, sem substituir o jogo legado nem alterar o deploy atual.

Subtarefas:
- [x] 0.1.3.1 Criar crate Rust independente com Macroquad 0.4.16.
- [x] 0.1.3.2 Criar cena 2D de teste com desenho, teclado, ponteiro e limites do viewport.
- [x] 0.1.3.3 Criar página HTML e loader Miniquad para WASM.
- [x] 0.1.3.4 Criar smoke test Playwright para carregamento, canvas, teclado, resize e erros JS.
- [x] 0.1.3.5 Criar workflow isolado para build nativo, build WASM e Chromium.
- [x] 0.1.3.6 Executar workflow e verificar resultado no GitHub Actions.
- [x] 0.1.3.7 Registrar evidência e limitações.

**Evidência real:** execução GitHub Actions #49903784449, conclusão `success`, em 16/12/2026. Todas as etapas concluíram com sucesso: dependências Linux, toolchain Rust, build nativo, build wasm32-unknown-unknown, preparação do pacote web, instalação Playwright/Chromium, servidor HTTP, smoke test Chromium e upload de artefatos.

URL: https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49903784449

**Limitações ainda abertas:** o runner compilou o binário nativo, mas não executou a janela nativa em desktop com display; Chromium validou o browser, mas não substitui teste em aparelho físico. O smoke test exercita teclado e resize; não faz análise de pixels para provar deslocamento do marcador. Macroquad foi posteriormente suspenso por advisory; esse spike permanece somente como histórico.



### 0.1.4 — Comparação prática de ECS (CONCLUÍDA)

**Objetivo:** avaliar o custo de usar `bevy_ecs` isolado versus um núcleo ECS mínimo próprio, sem incorporar ainda qualquer opção à engine definitiva.

Subtarefas:
- [x] 0.1.4.1 Registrar versão candidata atual de bevy_ecs e verificar disponibilidade do pacote/documentação.
- [x] 0.1.4.2 Criar harness isolado de comparação, sem dependência do jogo.
- [x] 0.1.4.3 Modelar workload representativo com Position, Velocity, Health e Kind.
- [x] 0.1.4.4 Incluir baseline de arrays densos e handle com geração.
- [x] 0.1.4.5 Integrar teste, execução comparativa e verificação WASM ao GitHub Actions.
- [x] 0.1.4.6 Acompanhar CI e corrigir falhas (máximo de 20 tentativas).
- [x] 0.1.4.7 Analisar tempo, checksum, build/WASM, ergonomia, lifecycle e lacunas do baseline.
- [x] 0.1.4.8 Registrar recomendação e decisão pendente, sem assumir que o microbenchmark escolhe sozinho.

**Arquivos:** `engine-spike/ecs-comparison/Cargo.toml`, `src/main.rs`, `README.md`; workflow `.github/workflows/engine-spike.yml`.

**Evidência CI:** execução #49907358545, conclusão `success`. Três testes unitários passaram (checksum equivalente, handle reciclado rejeitado e índice fora dos limites rejeitado); workload nativo executado; `cargo check` WASM aprovado; smoke test Chromium `PASS`, sem erros JS; artefatos enviados. URL: https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49907358545

**Medição observada nesta execução:** 20.000 entidades × 120 atualizações: `bevy_ecs 0.20.1` = 8.081 µs; baseline arrays fixos = 3.756 µs; checksum de ambos = 200979380.3675. O baseline é especializado e não implementa a semântica completa de ECS genérica; os números não são comparáveis como prova de superioridade geral. A medição é exploratória e não seleciona sozinha a arquitetura.

**Recomendação provisória:** manter `bevy_ecs` isolado como candidato real e construir um protótipo próprio apenas se os requisitos de lifecycle/ergonomia justificarem. A decisão fica para ADR após 0.1.5/0.1.6.

**Referência de versão:** docs.rs lista `bevy_ecs 0.20.1` como release publicada em 28/10/2026, usada no spike. Isso é uma dependência experimental isolada; não significa adoção do Bevy completo.

**Limitação metodológica:** o baseline próprio é um layout fixo especializado, não um ECS genérico completo. Tem custo de query/iteração comparável no workload, mas não implementa registro dinâmico, composição arbitrária, remoção/reciclagem completa, comandos, eventos ou scheduler. Resultados serão tratados como dados exploratórios, não como benchmark universal.

### 0.1 — Pesquisa, requisitos e decisões arquiteturais
- 0.1.1 Inventariar requisitos do GDD que dependem de engine: top-down 2D, tilemap, entidades, animações, colisão, UI, áudio, salvamento e plataformas.
- 0.1.2 Comparar Macroquad, wgpu+windowing e outras opções Rust relevantes, usando critérios explícitos: desktop, WASM, maturidade, manutenção, licença, renderização, input, áudio e risco.
- 0.1.3 Prototipar build mínimo nativo e WASM do backend preferido; confirmar execução real no navegador, não apenas compilação.
- 0.1.4 Comparar ECS próprio mínimo e bevy_ecs isolado; medir custo/complexidade e validar compilação wasm.
- 0.1.5 Definir fronteiras de crates, tipos públicos, convenções de coordenadas, unidades e política de dependências.
- 0.1.6 Registrar ADRs, riscos, decisões adiadas e critérios de substituição do backend.
Aceite: decisões documentadas e spike que compile/execute nas plataformas-alvo, ou bloqueios explicitamente documentados.

### 0.2 — Workspace e CI
- 0.2.1 Inventariar o repositório e criar workspace Cargo isolado com seis crates e dois executáveis.
- 0.2.2 Fixar toolchain Rust, dependências e features por target.
- 0.2.3 Configurar fmt, clippy, testes de composição e auditoria de dependências.
- 0.2.4 Configurar build nativo e cache no GitHub Actions.
- 0.2.5 Configurar WASM/HTML5 com loader, smoke Chromium e pacote web.
- 0.2.6 Gerar artefatos nomeados, reter logs/capturas e documentar reprodução.
- 0.2.7 Revisar gates, proteger workflows legados e fechar aceite.
Aceite: pipeline reproduzível com builds e testes verdes; nenhum passo depende de máquina local não documentada.

### 0.3 — Núcleo e runtime (concluído)
- 0.3.1 Contratos de configuração, erros e ciclo de vida.
- 0.3.2 Relógio lógico e acumulador de passo fixo.
- 0.3.3 Orçamento limitado de catch-up e backlog observável.
- 0.3.4 Fases FixedUpdate, Update e Render; interpolação somente de apresentação.
- 0.3.5 Runtime headless integrado ao ciclo de vida.
- 0.3.6 Integração do loop com hosts desktop e web, com tempo monotônico injetado.
Aceite: core/sim headless; limite por frame respeitado; hosts nativo/web usam o mesmo contrato; suspensão não injeta tempo inativo; draw não avança a simulação.

### 0.4 — Renderização 2D e câmera
- [x] 0.4.1 Definir RenderBackend e comandos de desenho independentes da biblioteca escolhida. Fechado no CI #49943048926.
- [x] 0.4.2 Carregar e desenhar textura/sprite com origem/pivô, escala e flip. Fechado no CI #49944182224.
- [x] 0.4.3 Definir atlas e regiões nomeadas, validar metadados e limites. Fechado no CI #49946561103.
- [x] 0.4.4 Implementar ordenação estável de sprites por camada/profundidade, preservando ordem de inserção nos empates. Fechado no CI #49947148107.
- [x] 0.4.5 Implementar culling e batching de sprites sem reordenar comandos incompatíveis. Fechado no Engine CI #50071961077.
- 0.4.3 Definir atlas e regiões nomeadas, validar metadados e limites.
- 0.4.4 Implementar camadas, profundidade e ordenação estável.
- 0.4.5 Implementar batching/culling medido.
- 0.4.6 Implementar câmera follow, bounds, zoom e conversão mundo/tela.
- 0.4.7 Criar testes de imagem/capturas de referência para pivôs e ordenação.
Aceite: cena de teste com sprites e atlas reais, sem offsets mágicos, capturas comparáveis e testes de coordenadas.

### Resultado da subtarefa 0.4.1 — contrato RenderBackend e adaptador Miniquad (17/12/2026)

**Aprovação:** o usuário aprovou as três decisões da proposta 0.4.1: contrato neutro `RenderFrame`/`RenderCommand::Sprite`, handles generacionais; coordenadas Y-down com 1 unidade de mundo equivalente a 1 pixel lógico; Nearest padrão para pixel art e Linear explícito.

**Código entregue:**
- `aa_engine_render` contém `RenderBackend`, `TextureHandle`, `TextureDescriptor`, `TextureRegion`, `RenderViewport`, `Color`, `ScreenRect`, `SpriteDraw`, `RenderFrame` e erros portáveis.
- Upload e atualização RGBA8 são validados; regiões fora dos limites e handles obsoletos são rejeitados.
- `FakeBackend` valida lifecycle, ordem dos comandos, viewport, clear color, dimensões e atualização parcial.
- O módulo opcional `miniquad_backend` encapsula todos os tipos Miniquad, seleciona GLSL/OpenGL-WebGL ou MSL/Metal, cria shader/pipeline/buffers, gerencia texturas e desenha sprites com pivô, rotação, tint e flip.
- Os executáveis desktop e web criam o adaptador na raiz de composição e apresentam frames pelo trait. O jogo e a simulação não dependem de Miniquad.
- `shutdown` libera recursos explicitamente enquanto o contexto está válido; o adaptador não depende de `Drop` para liberar recursos gráficos.

**Evidência:** [Engine CI #49943048926](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49943048926), commit `8eacbae38b08d8e67321ea3fdbfe99d5647be725`, `success`. Passaram `cargo fmt`, Clippy, 41 testes, build nativo, cargo-deny, build WebAssembly, preparação HTML5 e Chromium smoke. Macroquad continua suspenso por RUSTSEC-2025-0035, sem supressão.

**Limites conhecidos:** o adaptador desenha comandos de sprite individuais e preserva sua ordem, mas ainda não há batching, culling, atlas, camada de mundo, câmera ou teste de imagem comparativa. A criação de uma janela nativa foi compilada, mas não foi executada num desktop com display nesta validação. O smoke browser valida inicialização, apresentação e resize, não gameplay nem hardware físico.

### Resultado do inventário 0.4.3.1 — Sprite Studio/SpriteKiln (17/12/2026)

A inspeção dos 18 JSONs de runtime confirmou o formato real: raiz com `frames`, `meta` (compatível com Aseprite) e `spritekiln` (extensão própria). Cada asset é exportado como um PNG/JSON individual; não há um atlas global combinado. Todos os 18 usam `spritekiln.format=1`, `RGBA8888`, e atualmente não usam rotação nem trim. O formato registra retângulos de frame, sourceSize, spriteSourceSize, duração, pivot fracionário, direções, frameTags, animações, sockets e mapas normal/emissive. O parser será tolerante a campos adicionais para não bloquear metadados futuros, mas validará rigorosamente os campos que afetam geometria e caminhos.

A ferramenta e os assets gerados permanecem fora do runtime; o engine consome metadados e imagens. O SVG `public/assets/farm-atlas.svg` é uma referência de arte, não o atlas runtime SpriteKiln. Nenhum produtor, workflow ou arquivo de arte foi modificado.


### Resultado da subtarefa 0.4.5 — culling e batching ordenado (17/12/2026)

- `SpriteRenderer` aplica culling no viewport após ordenar os comandos por layer/depth; sprites totalmente fora são descartados e sprites parcialmente visíveis permanecem.
- Bounds de sprites rotacionados são calculados a partir dos quatro cantos transformados em torno do pivô; isso evita descartar um sprite que cruza a borda somente após a rotação.
- O culling pode ser explicitamente desativado pelo chamador para diagnóstico e casos de uso que precisem manter comandos fora do viewport.
- O backend Miniquad agrupa somente sprites consecutivos que usam a mesma textura, com limite de 256 sprites por batch. A ordem original é preservada entre grupos; não há reordenação global por textura que altere transparência ou sobreposição.
- Testes cobrem interseção parcial, descarte fora da tela, bounds rotacionados, preservação da ordem dos sprites visíveis, desativação do culling e limites/compatibilidade de textura dos batches.
- Engine CI [#50071961077](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961077), commit `8844cb0ba069d64eed4bbcdf6240f43258369403`, conclusão `success`: fmt, Clippy, 60 testes, build nativo, cargo-deny, build WebAssembly, pacote HTML5, Chromium smoke e upload de evidências. O smoke confirmou WASM HTTP 200, viewport 960×540 → 640×720 e zero erros JavaScript.
- Build HTML5 #566 estava em execução durante o registro desta atualização; Deploy Pages #546 concluiu com sucesso no mesmo commit.

**Limite preservado:** o batching é por sequência contígua de textura, deliberadamente sem reordenar sprites incompatíveis. Não foi registrado benchmark comparativo de FPS/GPU nesta subtarefa; otimização baseada em medição de performance permanece no escopo 0.10. A validação atual comprova agrupamento funcional e regressões automatizadas, não ganho numérico de desempenho em hardware físico.


### 0.5 — Mundo e assets
- 0.5.1 Definir coordenadas, tile size, grid e conversões.
- 0.5.2 Definir formato versionado de mapa e camadas.
- 0.5.3 Implementar tilemap em chunks e culling por câmera.
- 0.5.4 Suportar objetos de cenário fora da grade com pivôs explícitos.
- 0.5.5 Criar AssetCatalog, handles, cache e carregamento.
- 0.5.6 Validar arquivos ausentes/corrompidos com erro identificável.
- 0.5.7 Ferramentas de validação de atlas/mapa no CI.
Aceite: mapa reproduzível e sem textura de chão repetida artificialmente por lógica de renderização; erros de asset detectáveis antes do jogo.

### 0.6 — Entidades, animação e input
- 0.6.1 Selecionar e integrar ECS/registro de entidades.
- 0.6.2 Definir componentes fundamentais e ciclo de vida.
- 0.6.3 Implementar sistemas ordenados e eventos/comandos.
- 0.6.4 Implementar clips de animação por nome e metadados.
- 0.6.5 Implementar máquina simples de estados visuais sem acoplar regras.
- 0.6.6 Mapear teclado/mouse/controle/toque para ações.
- 0.6.7 Tratar pressed/released, foco e captura por UI.
Aceite: personagem de teste movimenta e anima com input real em desktop e browser; lógica testável sem janela.

### 0.7 — Colisão
- 0.7.1 Definir collider shapes, origem e unidades.
- 0.7.2 Implementar broad phase adequada ao mapa e narrow phase necessária.
- 0.7.3 Separar bloqueadores, sensores e áreas de interação.
- 0.7.4 Definir layers/masks e regras de resposta.
- 0.7.5 Criar debug draw de colisores sempre alinhado aos dados usados.
- 0.7.6 Testar passagem, bloqueio, cantos, diagonais e objetos sobrepostos.
Aceite: todo bloqueador possui fonte de dados rastreável e representação de depuração; decoração atravessável não bloqueia.

### 0.8 — Áudio, UI e serviços
- 0.8.1 Definir abstração de áudio e grupos de volume.
- 0.8.2 Implementar efeitos/música com fallback sem áudio.
- 0.8.3 Criar camada UI 2D com layout/anchors e input capture.
- 0.8.4 Definir StorageBackend e contratos de dados versionados.
- 0.8.5 Implementar adaptador nativo.
- 0.8.6 Implementar adaptador browser sem depender de filesystem/threads indisponíveis.
- 0.8.7 Testar pausa, foco, resize e persistência.
Aceite: mesmos contratos de jogo em desktop e browser, com adaptadores específicos isolados.

### 0.9 — Primeiro cenário integrado
- 0.9.1 Mapear conteúdo do cenário inicial já definido no GDD.
- 0.9.2 Carregar mapa e assets aprovados.
- 0.9.3 Integrar personagem e animações.
- 0.9.4 Integrar câmera e colisões.
- 0.9.5 Integrar HUD mínimo sem inventar sistemas futuros.
- 0.9.6 Validar controles desktop e toque em navegador.
- 0.9.7 Testar salvar/carregar somente quando contrato de persistência estiver aprovado.
Aceite: experiência integrada executável, não mock isolado.

### 0.10 — Robustez e release
- 0.10.1 Testes unitários, integração, determinismo e regressão.
- 0.10.2 Testes de browser automatizados e captura visual.
- 0.10.3 Medir CPU/GPU/memória e tamanho wasm; otimizar gargalos medidos.
- 0.10.4 Testar resolução, proporções, foco, aba em background e falhas de assets.
- 0.10.5 Build release nativa e wasm com artefatos.
- 0.10.6 Documentar execução local, CI, arquitetura e limitações.
Aceite: checklist completo, evidências anexadas e nenhuma falha crítica conhecida sem decisão registrada.



### Resultado da subtarefa 0.1.1 — inventário do GDD (16/12/2026)

Fonte lida: `docs/GDD-APOSENTADORIA-ARMADA.md`, versão 1.0.

Requisitos confirmados para a engine:
- Plataforma e formato: PC e mobile via navegador HTML5; single-player; 2D; pixel art HD.
- Mundo: mapas desenhados manualmente para fazenda, vila, floresta, minas, pântano, montanhas e ruínas; tilemaps, objetos fora da grade, regiões e carregamento por área.
- Renderização: sprites e atlas; personagens grandes (referência inicial 48x64 a 64x80), tiles de referência 32x32; cenário com água, vegetação e clima animados; profundidade/oclusão coerente.
- Câmera e viewport: acompanhar protagonista, enquadrar regiões e UI responsiva a desktop/mobile.
- Animação: movimento, ferramentas, combate, interação, criaturas, animais, efeitos ambientais e chefes; clips com nomes e metadados.
- Simulação: dia/noite, quatro estações, clima, crescimento e rotinas; atualização desacoplada do frame de renderização.
- Entidades: protagonista, NPCs com rotinas, animais domésticos, criaturas domesticáveis, espíritos, monstros, objetos, cultivos, construções, efeitos e projéteis.
- Colisão e consultas: obstáculos, cercas/portões, sensores/proximidade, áreas de interação, movimento em tempo real e defesa/invasões.
- Input: teclado/mouse no PC e toque em mobile; alvos grandes e barra rápida de nove posições.
- UI: HUD, inventário, menus contextuais e interfaces específicas de estações, sem necessidade de editor visual da engine.
- Áudio: música e efeitos por ambiente, clima, combate e eventos; precisa funcionar com fallback em navegador sem áudio.
- Persistência: múltiplos slots, autosave, backup, exportação/importação, validação/versionamento e resistência a fechamento inesperado.
- Desempenho: estabilidade em celulares médios e desktop; carregamento por região, atlas, pooling e limites de partículas/entidades.
- Testabilidade: reproduzir estados de simulação, validar save/load, movimento, colisões, rotinas e sistemas conectados sem exigir renderização.

Fora do requisito: 3D, multiplayer, editor de fases, editor de animação e engine genérica para outros jogos.

**Conflito documental registrado:** a seção 18 do GDD ainda cita Phaser 4 + TypeScript + Vite. A decisão posterior do usuário em 16/12/2026 substitui essa stack para a nova execução: engine própria em Rust. O GDD continua sendo fonte de requisitos de gameplay/conteúdo; a seção tecnológica deve ser tratada como histórico até receber adendo formal, sem alterar silenciosamente o GDD original.

**Aceite 0.1.1:** requisitos extraídos e mapeados acima. Nenhuma implementação de engine foi marcada como concluída.

## 5. Critérios gerais de qualidade

- Simulação com passo fixo e teto de catch-up; sem loops de verificação infinitos.
- Lógica de jogo testável headless.
- Renderização com pivôs/âncoras explícitos e ordenação determinística.
- Colisão não pode existir sem dado rastreável e ferramenta de depuração.
- Assets validados por catálogo e metadados; falhas não devem produzir objetos invisíveis silenciosamente.
- Suporte nativo e WASM comprovado por execução.
- Sem dependência de API de sistema indisponível no browser dentro do núcleo.
- Builds, testes, logs e screenshots preservados nos workflows.
- Performance avaliada em hardware modesto e celular-alvo; otimizar após medir.
- Licenças e manutenção de dependências verificadas.

## 6. Fora do escopo deste plano

- Editor visual de mapas, editor de animação ou IDE própria.
- Engine 3D, networking/multiplayer ou scripting genérico.
- Mecânicas novas de agricultura, crafting, animais, economia ou combate.
- Refazer ou redesenhar assets sem necessidade técnica.
- Migrar saves antigos sem especificação e teste de preservação.
- Portar o jogo antigo linha por linha; usar GDD e assets aprovados como fontes de conteúdo, reimplementar a lógica sobre a engine nova.

## 7. Estado e próxima tarefa

**Tarefa ativa:** 0.4 — Renderização 2D e câmera.
**Subtarefa ativa:** 0.4.5 — Culling e batching preservando ordem visual.
**Estado:** 0.1–0.3 e 0.4.1–0.4.4 concluídas com CI completo. Ainda faltam culling/batching, câmera, integração de cena e gameplay.


## 8. Resultado da pesquisa técnica — subtarefa 0.1.2 (16/12/2026)

Esta comparação orienta os protótipos; não substitui a prova nativa/WASM de 0.1.3. As escolhas abaixo são recomendações condicionais, não autorização para acoplar o núcleo a uma biblioteca externa.

### 8.1 Critérios usados

1. Compatibilidade real com desktop e navegador HTML5/WebAssembly.
2. Adequação a jogo 2D top-down com pixel art, tilemaps, sprites e UI.
3. Controle sobre o runtime e possibilidade de testes headless.
4. Complexidade de integração e manutenção para um projeto de escopo único.
5. Capacidade de isolar ou substituir a dependência.
6. Licença, atividade de manutenção, compatibilidade de versões e dependências transitivas — a confirmar antes de fixar versões.
7. Impacto em tamanho do WASM, tempo de build, memória e desempenho em celular intermediário — medir no protótipo, não presumir.

### 8.2 Janela, renderização e plataforma

| Opção | Pontos fortes | Custos/limitações | Avaliação |
|---|---|---|---|
| Macroquad (sobre miniquad) | API 2D direta; desktop, HTML5 e mobile; batching, textura, câmera e input; baixo atrito para protótipo. | API de renderização própria; menos controle explícito de pipeline GPU; ciclo de vida assíncrono precisa ser encapsulado. | **Primeiro candidato para spike.** |
| Miniquad diretamente | Camada multiplataforma relativamente pequena; desktop, mobile e WASM/WebGL; mais controle que Macroquad sobre o loop e desenho. | Mais trabalho para construir utilidades 2D, câmera, sprites, input e áudio. | Alternativa se Macroquad esconder controles necessários. |
| wgpu + winit | Controle explícito de GPU e recursos; wgpu tem caminho WebGPU e fallback WebGL2; winit abstrai janela/input em desktop, mobile e web. | Muito mais infraestrutura: surface, pipeline, shaders, recursos, resize, input e diferenças WebGPU/WebGL2. Maior risco de gastar tempo construindo infraestrutura em vez do jogo. | **Não usar como ponto de partida.** Reavaliar apenas com gargalo/limitação demonstrado. |

**Recomendação provisória:** encapsular Macroquad atrás de um adaptador interno de janela/render/input. Nenhum tipo Macroquad/miniquad deve aparecer nas APIs de simulação ou gameplay. O núcleo e os testes devem continuar executáveis sem janela. Se Macroquad não passar no protótipo, testar miniquad direto antes de saltar para wgpu.

A existência de suporte listado a HTML5/WASM não prova que o artefato final funcione em todos os navegadores ou celulares. O aceite depende de abrir e executar a cena de teste no browser real, incluindo resize, foco, toque e carregamento de assets.

### 8.3 ECS e organização da simulação

| Opção | Pontos fortes | Custos/limitações | Avaliação |
|---|---|---|---|
| ECS mínimo próprio | API sob medida; dependências menores; controle integral do ciclo de vida e serialização. | Implementar armazenamento, queries, remoção, IDs, eventos e ferramentas; risco de criar uma arquitetura incompleta ou difícil de evoluir. | Só escolher se o protótipo demonstrar que o escopo real é pequeno e a manutenção é simples. |
| bevy_ecs isolado | ECS maduro, pode ser usado sem Bevy App/Renderer; sistemas e acesso a componentes estruturados; permite manter renderização separada. | API e modelo de execução mais opinativos; versões e features precisam ser compatíveis com WASM; não é necessário ativar paralelismo sem medição. | **Candidato preferencial para comparação prática.** |
| hecs/alternativas menores | Menor superfície conceitual em alguns casos; podem ser suficientes para entidades simples. | Exigem validar manutenção, ergonomia, queries, integração e serialização; menos recursos podem transferir trabalho para código próprio. | Comparar apenas se bevy_ecs se mostrar excessivo no spike. |

**Direção:** não escrever ECS próprio por princípio nem adotar Bevy inteiro. O teste deve modelar entidades representativas do GDD (jogador, NPC, animal, cultivo, projétil e efeito), medir ergonomia, ciclo de vida e consultas, e executar os testes em native e WASM. A simulação não deve depender do renderer.

### 8.4 Colisão e consultas espaciais

| Opção | Pontos fortes | Custos/limitações | Avaliação |
|---|---|---|---|
| Colisão própria enxuta | Controle total sobre AABB, círculo, segmento, sensores, camadas e regras top-down; sem solver físico desnecessário. | Exige implementar e testar broad phase, narrow phase, consultas e casos de borda; pode crescer demais se o GDD evoluir. | **Começar pelo conjunto mínimo exigido pelo GDD.** |
| rapier2d | Biblioteca 2D madura; formas, consultas espaciais, eventos; oferece CollisionPipeline para detecção sem dinâmica/forças; suporte multiplataforma e WASM. | Abstração mais ampla que o necessário; integração, atualização de versão e modelo de dados externos; não garante por si só as regras específicas de bloqueio do jogo. | Manter como alternativa se os testes mostrarem complexidade/performance melhor que a implementação mínima. |

**Direção:** implementar primeiro um protótipo headless de colisão top-down com AABB, círculo e consultas de proximidade, usando dados de colisores explícitos e testes de cantos/diagonais/overlap. Não introduzir gravidade, juntas, corpos rígidos ou resposta física sem requisito no GDD. Se Rapier for escolhido, encapsular seus tipos e avaliar o modo somente-colisão.

### 8.5 Áudio

| Opção | Pontos fortes | Custos/limitações | Avaliação |
|---|---|---|---|
| Áudio Macroquad | Integração simples com o backend gráfico e caminho multiplataforma coeso. | Recursos avançados e comportamento por plataforma precisam ser testados; acoplamento deve ficar no adaptador. | Primeira opção para protótipo integrado, se cobrir os requisitos de música/efeitos. |
| Kira | Mixer, tracks, efeitos, tweens e clock; API orientada a áudio de jogos. | Streaming de áudio é documentado como desktop-only; backend e codecs/targets exigem seleção cuidadosa. | Candidato se precisarmos de mixer/controle avançado e o suporte web for comprovado para o conjunto usado. |
| Rodio/CPAL | Ecossistema de reprodução/saída de áudio; CPAL documenta backend Web Audio para WASM. | Camadas e recursos de codecs variam com features e target; exige validar integração e formato de arquivos. | Alternativa para adaptador de áudio se Macroquad não atender. |

**Direção:** interface interna com grupos de volume, efeitos, música, pausa e fallback silencioso. Começar com a solução de menor complexidade que funcione em native e browser. Não tornar streaming obrigatório no browser; validar política de autoplay/interação do navegador e formatos reais dos assets.

### 8.6 Assets, imagens e atlas

- Manter o pipeline de criação de sprites já definido no projeto (Sprite Studio/SpriteKiln via GitHub Actions). A engine deve consumir os arquivos e metadados gerados; não substituir esse processo por um gerador de imagens novo.
- Separar ferramentas de build de assets do runtime do jogo. O runtime precisa de catálogo, handles, validação e carregamento; o empacotamento de atlas pode acontecer antes da execução.
- Avaliar atlas com metadados determinísticos e regiões nomeadas. Bibliotecas como image-atlas, texture_packer e atlaspack são candidatas de ferramenta, não dependências obrigatórias do runtime.
- Preservar padding/extrusão e coordenadas de frame para evitar bleeding entre sprites; validar dimensões, transparência, frames ausentes e referências inválidas no CI.
- Não assumir que todo atlas deve ser repackado automaticamente: assets aprovados e pipeline existente são a fonte. Mudança de packing só após prova visual e comparação de referências.
- Evitar hot reload no primeiro runtime; priorizar validação reproduzível e erros explícitos. Hot reload pode ser uma ferramenta futura, não requisito de engine.

### 8.7 Dados, configurações e saves

- Serde é a camada candidata de serialização; manter estruturas de domínio separadas dos formatos físicos.
- Durante desenvolvimento, preferir formatos legíveis e versionados para mapas/configurações, com validação de schema/versão.
- Para saves, definir envelope com identificador de formato, versão, checksum/validação e payload. Backup e gravação segura devem ser responsabilidades do serviço de persistência.
- JSON é mais inspecionável; Postcard é uma opção binária compacta com formato documentado estável a partir da linha 1.0. Não escolher binário antes de medir tamanho, velocidade e necessidade real.
- O núcleo recebe uma interface StorageBackend. Desktop usa adaptador de filesystem; navegador usa armazenamento web apropriado (IndexedDB como candidato principal). Nenhum acesso direto a filesystem/DOM no núcleo.
- A migração de saves antigos permanece bloqueada até inventário, especificação e testes de preservação. Não apagar nem sobrescrever saves legados.

### 8.8 WebAssembly e limites de plataforma

- O target wasm32-unknown-unknown não oferece automaticamente as mesmas APIs de sistema que desktop; filesystem, threads e integração com navegador exigem adaptadores específicos.
- O núcleo deve depender de abstrações de relógio, input, áudio, assets e armazenamento, não de APIs de sistema.
- A execução no browser precisa respeitar ciclo de vida da aba, foco, resize, pausa/retomada e política de áudio iniciada pelo usuário.
- Testar inicialmente WASM single-threaded. Threads/shared memory só entram se houver necessidade medida e configuração de servidor/browser aprovada.
- O primeiro spike precisa produzir artefato carregável em uma página HTML mínima e evidência de execução; cargo build wasm isolado não basta.

### 8.9 Política de dependências e segurança da cadeia

Antes de fixar cada crate:
1. Confirmar licença declarada no crate e repositório, incluindo dependências transitivas relevantes.
2. Verificar atividade recente, issues abertas relevantes, releases e compatibilidade com a toolchain escolhida.
3. Conferir suporte explícito a wasm32-unknown-unknown e features habilitadas por target.
4. Evitar dependências duplicadas para a mesma responsabilidade.
5. Fixar versões no Cargo.lock e registrar atualização deliberada.
6. Rodar fmt, clippy, testes, cargo tree e auditoria de licenças/vulnerabilidades no CI.
7. Documentar alternativa e custo de substituição para qualquer dependência crítica.

A pesquisa documental não substitui auditoria automatizada no workspace real, que pertence à etapa 0.2.

### 8.10 Matriz de decisão provisória

| Subsistema | Direção recomendada | Confiança | O que ainda precisa provar |
|---|---|---:|---|
| Janela/render/input | Macroquad encapsulado | Média-alta | Build e execução nativa + browser; toque, resize, foco e pixel art. |
| Camada inferior | Miniquad como alternativa | Média | Se Macroquad limitar controle ou lifecycle. |
| Renderer alternativo | wgpu + winit | Média | Só se houver requisito concreto que Macroquad/miniquad não atendam. |
| ECS | Comparar bevy_ecs isolado com ECS mínimo | Média | Ergonomia, custo, WASM e modelo de entidades do GDD. |
| Colisão | Implementação própria mínima | Média | Testes de cenários e custo de manter broad/narrow phase. |
| Física alternativa | rapier2d somente se necessário | Média | Benchmark e uso de CollisionPipeline sem dinâmica. |
| Áudio | Backend mais simples compatível com web/desktop | Baixa-média | Formatos dos assets, mixer, autoplay e comportamento browser. |
| Assets/atlas | Pipeline atual + catálogo/validador próprio | Alta | Contrato dos metadados e teste de renderização. |
| Serialização | Serde + dados legíveis no desenvolvimento | Alta | Formato final de save, versão e migração legada. |
| Persistência | StorageBackend + filesystem/IndexedDB | Alta | Testes de gravação segura, backup e recuperação. |

### 8.11 Riscos identificados e mitigação

1. **WASM compila mas não executa:** aceitar backend somente após abrir e executar no browser real.
2. **Backend vaza para gameplay:** revisar dependências entre crates e manter tipos de render/input fora do núcleo.
3. **ECS grande demais:** protótipo comparativo pequeno; não adotar Bevy App nem plugins não necessários.
4. **Colisão excessivamente sofisticada:** implementar apenas formas e consultas justificadas pelo GDD.
5. **Áudio incompatível no browser:** fallback silencioso e teste por formato/target antes de fechar a escolha.
6. **Saves presos à plataforma:** contrato StorageBackend e envelope versionado; sem serializar diretamente estado interno do ECS.
7. **Atlas altera aparência:** manter pipeline e metadados rastreáveis; validar com screenshots de referência.
8. **Dependências sem manutenção/licença adequada:** auditoria antes de fixar versão e no CI.
9. **Escopo cresce para uma engine genérica:** cada sistema deve rastrear um requisito do GDD; recursos de editor e 3D permanecem fora.

### 8.12 Decisões propostas para aprovação técnica

1. Prosseguir com Macroquad como primeiro backend de protótipo, mantendo miniquad e wgpu como alternativas condicionais.
2. Fazer spike comparativo de bevy_ecs isolado contra ECS mínimo antes de escolher.
3. Começar colisão com implementação própria pequena; manter Rapier como plano B.
4. Priorizar áudio simples que passe em desktop e browser; não assumir Kira/streaming como escolha final.
5. Preservar Sprite Studio/SpriteKiln como pipeline de assets e construir catálogo/validador de runtime.
6. Usar Serde e formatos legíveis para dados de desenvolvimento; definir formato de save somente após contrato de persistência.
7. Usar adaptadores de plataforma e testar browser desde o primeiro protótipo.
8. Não criar workspace definitivo nem implementar sistemas de jogo até concluir 0.1.3–0.1.6 e aprovar os ADRs.

**Aceite documental de 0.1.2:** comparação de render/windowing, ECS, colisão, áudio, assets, persistência e WASM registrada; recomendações condicionais, riscos e critérios de prova definidos.\n\n**Aceite 0.1.3:** build nativo, build WASM e smoke test Chromium aprovados no workflow #49903784449. A validação em hardware móvel físico permanece pendente.

### Referências consultadas para 0.1.2

- Macroquad: https://docs.rs/macroquad/latest/macroquad/
- Miniquad: https://docs.rs/miniquad/latest/miniquad/
- wgpu para Web: https://wgpu.rs/ e https://github.com/gfx-rs/wgpu
- winit: https://github.com/rust-windowing/winit/blob/master/FEATURES.md
- Bevy ECS isolado: https://docs.rs/bevy/latest/bevy/ecs/
- Rapier: https://rapier.rs/ e https://docs.rs/rapier2d/latest/rapier2d/
- Kira: https://docs.rs/kira/latest/kira/
- CPAL: https://github.com/RustAudio/cpal
- Rodio: https://github.com/RustAudio/rodio
- Atlas de imagens: https://docs.rs/image-atlas/latest/image_atlas/ ; https://docs.rs/texture_packer/latest/texture_packer/ ; https://docs.rs/atlaspack/latest/atlaspack/
- Postcard: https://docs.rs/postcard/latest/postcard/
- Rust/WASM target: https://doc.rust-lang.org/rustc/platform-support/wasm32-unknown-unknown.html


### 0.1.5 — Fronteiras de crates, contratos e convenções (proposta técnica)

**Estado:** arquitetura-base aprovada pelo usuário em 16/12/2026; decisões específicas explicitamente adiadas permanecem abertas.

#### 0.1.5.1 — Fronteiras de crates propostas

- [x] Proposta inicial de responsabilidades e dependências registrada.

Para evitar fragmentação prematura, a primeira versão do workspace deve começar com seis crates de produção e dois executáveis finos por target:

| Crate | Responsabilidade | Pode depender de | Não pode depender de |
|---|---|---|---|
| `aa_engine_core` | IDs, tipos matemáticos básicos, tempo lógico, eventos, erros, configuração e contratos sem I/O | bibliotecas pequenas e portáveis, se justificadas | Macroquad, DOM, filesystem, ECS concreto, áudio, APIs de SO |
| `aa_engine_sim` | mundo headless, entidades/componentes, sistemas, comandos e atualização fixa | `aa_engine_core`, implementação ECS selecionada | renderer, janela, DOM, armazenamento concreto |
| `aa_engine_render` | comandos/abstrações de desenho, câmera, sprites, atlas visual, camadas e apresentação | `aa_engine_core`; adaptador Macroquad isolado | regras de gameplay, filesystem direto, APIs web |
| `aa_engine_assets` | catálogo, handles de assets, metadados, validação, cache e carregamento por adaptadores | `aa_engine_core`, parser/serialização portável | gameplay, renderer concreto, APIs de SO no núcleo |
| `aa_engine_platform` | adaptadores de janela, input físico, relógio de parede, áudio e armazenamento | `aa_engine_core`, backends por target | regras de gameplay; acesso direto do sim às APIs da plataforma |
| `aa_game` | composição do jogo, regras, cenas, dados e sistemas específicos do GDD | core, sim, contratos de render/assets e serviços abstratos | Macroquad, DOM, filesystem ou detalhes de implementação do backend |
| `aa_desktop` | inicialização nativa e montagem dos adaptadores | game + adaptadores nativos | regras duplicadas de gameplay |
| `aa_web` | inicialização browser/WASM e montagem dos adaptadores web | game + adaptadores web | regras duplicadas de gameplay |

Os adaptadores concretos podem começar dentro de `aa_engine_render` e `aa_engine_platform` em módulos privados. Só separar em crates adicionais quando uma necessidade de compilação/feature/licença ou isolamento de dependência justificar.

**Grafo permitido (alto nível):**
- `core` é a base e não conhece outros crates do projeto.
- `sim` depende de `core` e da interface ECS escolhida; não chama render ou plataforma.
- `assets` depende de `core`; fornece handles/metadados para os consumidores.
- `render` depende de `core` e recebe dados/handles, mas não controla a simulação.
- `platform` implementa contratos definidos no core e entrega eventos/serviços aos executáveis.
- `game` compõe simulação, conteúdo e apresentação sem conhecer APIs concretas.
- `desktop` e `web` são raízes de composição e os únicos lugares autorizados a escolher adaptadores por target.

#### 0.1.5.2 — Contratos e tipos fundamentais propostos

- [x] Contratos e tipos fundamentais propostos registrados.

- IDs de entidade: tipo opaco com índice e geração; não expor índice como identidade estável persistida.
- Tempo de simulação: contador inteiro de ticks e duração fixa configurada; relógio de parede fica no adaptador/runtime. Sistemas headless recebem avanço explícito.
- Eventos: tipos de domínio sem referências a janela/DOM; eventos transitórios separados de comandos que alteram o mundo.
- Erros: erros tipados no núcleo; mensagens/logs no limite da aplicação; nenhuma dependência obrigatória de console web.
- Assets: handles opacos e metadados validados; gameplay não abre arquivos nem constrói URLs.
- Input: ações abstratas (por exemplo, movimento/interação) no jogo; teclas, mouse e toque são traduzidos no adaptador.
- Persistência: contrato de bytes/documentos versionados e validadores separados; o formato do save e a migração dos saves legados permanecem fora desta decisão.

#### 0.1.5.3 — Convenções de coordenadas e unidades propostas

- [x] Convenções iniciais documentadas; confirmação final depende da revisão dos dados de conteúdo.

- Mundo 2D em unidades de pixel lógico: 1 unidade de mundo representa 1 pixel lógico; o tamanho de referência de tile do GDD é 32×32 unidades, sem obrigar todos os elementos a estarem alinhados à grade.
- Eixos: X cresce para a direita; Y cresce para baixo; origem de mapa no canto superior esquerdo.
- Posição de entidade: ponto de referência explicitamente definido por componente (pivô/anchor), nunca inferido do tamanho do sprite.
- Retângulos: representar por mínimo e máximo (ou origem + tamanho com conversão centralizada); evitar misturar retângulo de tela e retângulo de mundo no mesmo tipo.
- Câmera: posição/zoom no espaço de mundo; viewport e escala de saída pertencem à apresentação.
- Tempo: simulação usa ticks inteiros e delta fixo; render usa delta independente e não altera estado autoritativo.
- Ângulos: radianos internamente; conversão para graus apenas em ferramentas/formatos de conteúdo que exijam.
- Física/colisão: unidades de mundo coerentes; velocidade em unidades de mundo por segundo e aceleração em unidades de mundo por segundo ao quadrado, se necessária.
- Cor: formato explícito e linear/sRGB definido na fronteira do renderer; não misturar valores de cor de UI com bytes de textura sem conversão.
- Determinismo: evitar floats dependentes de ordem não determinística em decisões críticas; seed de RNG e ordem de sistemas explícitas.

Essas convenções são propostas para discussão. O tamanho de tile de referência de 32×32 vem do GDD; não significa que todos os mapas/objetos sejam limitados a tiles.

#### 0.1.5.4 — Política de dependências e targets proposta

- [x] Política inicial de dependências e targets registrada.

1. Dependências de produção devem ter justificativa ligada a requisito do GDD e responsável arquitetural.
2. Fixar versões no Cargo.lock; upgrades deliberados em commits isolados.
3. Separar features por target com `cfg`/features; código de core/sim deve compilar sem APIs de sistema.
4. Não habilitar features default de bibliotecas sem revisar dependências transitivas e impacto WASM.
5. Macroquad permanece atrás do adaptador de render/janela; seus tipos não atravessam contratos de `aa_game` ou `aa_engine_sim`.
6. ECS permanece isolado em `aa_engine_sim`; `bevy_ecs` é candidato, não decisão final. O baseline próprio atual é somente microbenchmark.
7. Usar Serde apenas nas fronteiras de dados que precisem serialização; não serializar diretamente structs internas da ECS como save.
8. Rodar `cargo fmt --check`, `cargo clippy`, testes nativos, check WASM, `cargo tree` e auditoria de licença/vulnerabilidade no CI.
9. Cada dependência crítica deve ter alternativa e custo de substituição documentados.
10. Evitar plugins de editor, reflexão ou hot reload como dependências obrigatórias da primeira versão.

#### 0.1.6.1 — Matriz de riscos arquiteturais

Escala qualitativa: probabilidade e impacto são estimativas de planejamento (baixa/média/alta), não medições estatísticas. Reavaliar quando houver evidência de implementação.

| Risco | Prob. | Impacto | Sinal de alerta | Mitigação/prevenção | Verificação / contingência |
|---|---|---|---|---|---|
| WASM compila, mas falha em execução real | Média | Alta | Smoke test falha, APIs indisponíveis, erro JS ou input/resize quebrado | Manter browser smoke no CI desde o início; core/sim sem APIs de sistema; adaptadores web explícitos | 0.2 e cada etapa de plataforma; bloquear release web e corrigir adaptador antes de avançar |
| Dependência gráfica vaza para gameplay/simulação | Média | Alta | Tipos Macroquad em APIs de aa_game/aa_engine_sim, ou testes headless exigem janela | Dependência permitida apenas no adaptador privado; revisar grafo e cargo tree; testes headless | 0.2/0.3/0.4; reverter a fronteira e introduzir contrato neutro antes de expandir |
| ECS escolhida é pesada, difícil de usar ou incompatível com WASM | Média | Média-alta | Ergonomia força tipos ECS em gameplay, custo de build/execução alto ou WASM quebra | Isolar ECS em aa_engine_sim; manter teste headless e alternativa documentada | Decisão em 0.6; trocar implementação por trás de adaptadores internos se critérios de 0.1.6.2 forem atingidos |
| Formato de assets/mapas não representa conteúdo real | Média | Alta | Off-grid, pivôs, camadas, regiões ou atlas exigem exceções/offsets mágicos | Validar formatos com mapas/sprites reais antes de congelar schema; manter pipeline Sprite Studio/SpriteKiln | 0.4/0.5; versionar formato e criar conversor não destrutivo, sem editar fontes originais |
| Persistência nova ameaça saves legados | Baixa-média | Crítico | Escrita sobrescreve save original, migração sem round-trip ou ausência de backup | Não implementar migração em 0.2; envelope versionado, escrita segura, backup e testes com cópias | 0.8/0.9; interromper migração, preservar original e voltar a leitura compatível |
| Escopo da engine cresce além do jogo | Média | Média-alta | Editor, 3D, multiplayer, plugin genérico ou sistema sem requisito GDD entra no plano | Rastrear cada sistema a requisito do GDD; ADR explícito para expansão | Revisão em cada etapa; retirar do escopo ou pedir aprovação antes de implementar |
| Pipeline/CI verde sem validar comportamento relevante | Média | Alta | Build passa sem teste funcional, teste vazio ou artefato não executável | Exigir teste com asserts, browser smoke e evidência; não aceitar compilação isolada | Em todo PR/etapa; corrigir gate e reabrir checklist se a evidência não sustentar aceite |
| Performance inadequada em celulares intermediários | Média | Alta | Queda de frame, memória crescente ou travamentos em mapas/entidades reais | Medir antes de otimizar; chunks, culling, atlas e limites só quando sustentados por profiling | 0.9/0.10 e teste em aparelho; reduzir custo medido ou rever subsistema específico |

**Regra de tratamento:** risco crítico ou alto sem mitigação/teste definido bloqueia o aceite da etapa que o introduz. Um risco não é considerado resolvido apenas porque o CI está verde; exige a evidência descrita na coluna de verificação. Nenhuma contingência autoriza apagar saves, assets ou código legado.

#### 0.1.6 — Riscos, critérios de substituição e gates técnicos

**Objetivo:** transformar as decisões aprovadas em critérios verificáveis para implementação, sem antecipar decisões que pertencem a etapas posteriores.

Subtarefas:
- [x] **0.1.6.1 — Matriz de riscos:** registrar para cada risco probabilidade/impacto qualitativos, sinal de alerta, mitigação, etapa de verificação e contingência.
- [x] **0.1.6.2 — Critérios de substituição:** definir evidências que justificam reconsiderar Macroquad, ECS, colisão, áudio, serialização e armazenamento; sem troca por preferência abstrata.
#### 0.1.6.2 — Critérios objetivos de substituição

Uma dependência não será substituída por preferência pessoal, novidade ou microbenchmark isolado. A revisão exige caso reproduzível, evidência registrada, impacto nos targets e custo de migração.

| Componente atual/candidato | Gatilho que autoriza reavaliar | Evidência mínima exigida | Alternativa a investigar |
|---|---|---|---|
| Macroquad 0.4.16 | Falha reproduzível em desktop/WASM; requisito do GDD impossível/instável; controle insuficiente de pixel art, input, resize ou lifecycle | Projeto mínimo reproduzível, logs e teste no target afetado; comparação funcional | Miniquad diretamente ou wgpu+winit, somente no subsistema afetado |
| bevy_ecs 0.20.1 (candidata) | WASM incompatível; tipos ECS vazam para gameplay; lifecycle/queries dificultam sistemas do GDD; build/runtime excede orçamento medido | Protótipo com workload realista, testes headless e build WASM; medir build e execução | ECS mínima própria atrás da fronteira de simulação |
| Colisão própria mínima | Casos exigidos pelo GDD falham ou custo de manutenção/CPU excede limites medidos | Suíte reproduzível de cantos, diagonais, sensores, layers e carga representativa | Rapier2D, após confirmar WASM/licença e APIs necessárias |
| Backend de áudio inicial | Formatos/latência/volume necessários não funcionam consistentemente em desktop e browser | Testes por formato/target, autoplay/foco, fallback silencioso e profiling | Kira, Rodio/CPAL ou backend específico por target |
| Serde e formatos de dados | Formato não atende versionamento/validação/tamanho ou impede migração segura | Corpus real, round-trip, compatibilidade, tamanho e tempo medidos | Outro formato apenas na fronteira; nunca serializar structs ECS diretamente |
| Storage nativo/browser | Falha de gravação segura, backup, recuperação ou compatibilidade; limite real do navegador | Testes de interrupção, corrupção, import/export e recuperação em cópias de saves | Adaptador alternativo mantendo StorageBackend |

**Regras obrigatórias para qualquer substituição:**
1. Registrar ADR novo ou revisão antes de trocar dependência de produção.
2. Comparar alternativas no mesmo workload e targets; não comparar benchmarks de naturezas diferentes.
3. Verificar licença, manutenção, versões, transitivas e suporte WASM.
4. Planejar compatibilidade e rollback; não sobrescrever saves/assets de origem.
5. Fazer a troca isolada, com regressão e evidência de comportamento equivalente.
6. Se nenhuma alternativa satisfizer os critérios, manter a opção atual e registrar a limitação.

- [x] **0.1.6.3 — Matriz de targets/features:** documentar o que compila em nativo e WASM, recursos condicionais e APIs proibidas no core/sim.
#### 0.1.6.3 — Matriz de targets, features e limites de plataforma

| Área | Nativo desktop | Browser/WASM | Regra arquitetural |
|---|---|---|---|
| aa_engine_core | Obrigatório | Obrigatório | Somente Rust portátil e dependências portáveis; sem filesystem, DOM, janela, GPU, relógio de parede ou APIs de SO. |
| aa_engine_sim | Obrigatório | Obrigatório | Headless nos dois targets; sem renderer, input físico, áudio ou storage concreto. |
| aa_engine_render | Backend gráfico nativo encapsulado | Backend gráfico web encapsulado | API pública não expõe tipos Macroquad/Miniquad; comandos e dados de apresentação independentes. |
| aa_engine_assets | Leitura/carregamento via adaptador nativo | Fetch/carregamento via adaptador web | Catálogo e validação comuns; caminhos físicos/URLs são responsabilidade do adaptador. |
| aa_engine_platform | Janela, relógio, input, áudio e filesystem conforme feature | Eventos browser, input web, áudio permitido pelo browser e storage web | Implementações condicionais; contratos comuns, sem chamadas diretas do sim. |
| aa_game | Composição comum | Composição comum | Regras e dados do jogo não usam APIs de plataforma nem tipos do backend gráfico. |
| aa_desktop | Ponto de entrada nativo | Não compila para WASM | Único lugar que seleciona composição/adaptadores desktop. |
| aa_web | Não compila como executável desktop | Ponto de entrada browser/WASM | Único lugar que seleciona composição/adaptadores web. |

**Política de features:**
- Features de backend devem ser explícitas e mutuamente coerentes; evitar ativar simultaneamente adaptadores incompatíveis.
- Core e sim não devem precisar de feature de plataforma para compilar/testar.
- Dependências que usam filesystem, threads, sockets ou APIs de SO devem ficar atrás de adaptadores e ser desabilitadas no target web quando incompatíveis.
- O WASM inicial será single-threaded; shared memory/threads não serão habilitados sem requisito medido e configuração de hospedagem documentada.
- A ausência de áudio ou armazenamento específico não pode impedir testes headless; oferecer implementação nula/fake em testes.
- Browser em celular é target web responsivo, não uma promessa de build Android nativo nesta etapa.
- Assets e saves não podem depender de caminhos absolutos; recursos são resolvidos pelo catálogo/adaptador.
- Código compartilhado deve compilar em ambos os targets; diferenças ficam em módulos/implementações condicionais, não em ramificações espalhadas pela lógica do jogo.

**Limite de validação:** esta matriz define a intenção arquitetural. A compatibilidade real de cada dependência será comprovada por cargo check/build e smoke tests na etapa 0.2 e pelas integrações posteriores; não é uma declaração de que todos os adaptadores já existem.

- [x] **0.1.6.4 — Gates de CI e qualidade:** especificar critérios mínimos para fmt, clippy, testes, builds nativo/WASM, browser smoke, dependências, licenças e artefatos.
#### 0.1.6.4 — Gates de CI e qualidade

Os gates abaixo serão implementados no workflow dedicado da engine durante 0.2. Os workflows legados de build HTML5 e GitHub Pages continuam separados e não serão desativados/modificados como atalho para a migração.

| Gate | Verificação exigida | Critério de aprovação |
|---|---|---|
| Formatação | cargo fmt --all -- --check | Sem diferenças de formatação. |
| Lint | cargo clippy --workspace --all-targets --all-features -- -D warnings (ajustar features por target quando necessário) | Sem warnings não justificados; exceções documentadas e localizadas. |
| Testes | cargo test --workspace em targets suportados | Testes reais executados; zero testes não pode ser apresentado como cobertura aprovada; falhas bloqueiam. |
| Core/sim headless | Testes sem janela e sem backend gráfico | Inicialização, avanço de tempo e sistemas simulados sem APIs de plataforma. |
| Build nativo | Build de desenvolvimento e release para runner desktop suportado | Binário/artefato gerado; logs e versão de toolchain preservados. |
| Build WASM | Check/build para wasm32-unknown-unknown e empacotamento web | Módulo WASM e pacote HTML gerados sem APIs incompatíveis. |
| Browser smoke | Servir o pacote por HTTP e executar Chromium/Playwright | WASM carrega; canvas/viewport inicializa; input e resize são exercitados; zero erros JS não tratados. |
| Dependências | cargo tree e auditoria automatizada de licença/vulnerabilidade | Dependências transitivas inspecionadas; bloqueios e exceções documentados. |
| Artefatos | Upload de pacote web e artefato nativo quando disponível | Artefatos nomeados por target/commit e retidos pelo workflow. |
| Legado | Manter os workflows atuais independentes | Build/deploy do jogo legado continuam funcionando durante a construção da engine. |

**Regras contra falsos positivos:**
- Um job não pode aprovar apenas porque comandos foram declarados; conferir logs e exit code de cada etapa.
- Testes devem conter asserts relevantes; uma suíte vazia ou ignorada não satisfaz o gate.
- Browser smoke precisa carregar o WASM servido por HTTP, não apenas verificar que o arquivo existe.
- Compilar nativo não equivale a executar janela em desktop; quando o runner não oferece display, registrar essa limitação e planejar teste manual/hardware.
- Compilar WASM não equivale a validar browser; ambos os gates são obrigatórios.
- Falha de teste/build bloqueia a etapa. Até 20 tentativas por ciclo de correção; depois interromper e solicitar orientação.
- Não marcar checklist como concluído sem link do workflow, commit SHA, conclusão e resumo dos testes/logs.

- [x] **0.1.6.5 — Decisões adiadas e proteção de legado:** consolidar o que está fora do escopo de 0.2 e como preservar jogo legado, saves e pipeline de assets.
#### 0.1.6.5 — Decisões adiadas e proteção do legado

**Fora do escopo de 0.2 (não presumir como decidido):**
- Escolha final da ECS e scheduler.
- Formato final de mapas, camadas, regiões, atlas, animações e metadados.
- Formato físico definitivo de saves, backup, import/export e migração.
- Backend/mixer final de áudio.
- Solver de colisão avançado, física dinâmica ou integração Rapier.
- Hot reload, editor visual, ferramentas genéricas, 3D, multiplayer e WASM multithread.
- Limites finais de FPS, memória, tamanho de pacote e número de entidades sem profiling em hardware-alvo.
- Migração do jogo legado para o runtime Rust e alteração do deploy público.

**Proteções obrigatórias:**
1. Trabalhar apenas na branch refatoramento; main permanece intocada.
2. Manter o jogo HTML5 legado e seus workflows de build/deploy funcionando durante o desenvolvimento da engine.
3. Não apagar, renomear ou substituir diretórios/código legado como parte da criação do workspace.
4. Não sobrescrever nem migrar saves existentes; testes de persistência usam cópias isoladas.
5. Preservar arquivos-fonte, metadados e histórico de Sprite Studio/SpriteKiln; a engine consome os assets via catálogo/adaptador, sem modificar o pipeline de geração aprovado.
6. A integração futura será paralela: pacote/entrada Rust separado, validação funcional e plano de rollback antes de qualquer troca do ponto de publicação.
7. Só remover ou arquivar componentes legados após inventário, prova de equivalência, backup verificável e aprovação explícita do usuário.
8. Nenhuma alteração de workflow de deploy legado sem motivo técnico concreto e autorização explícita.

**Critério de bloqueio:** se uma tarefa do engine workspace exigir modificar o jogo legado, saves, assets-fonte ou publicação, interromper essa parte e apresentar plano isolado com impacto e rollback antes de agir.

- [x] **0.1.6.6 — Revisão final da etapa 0.1:** conferir consistência entre GDD, ADRs, riscos, targets e checklist; publicar o gate de entrada para 0.2.

#### 0.1.6.6 — Revisão final de consistência (CONCLUÍDA)

Revisão cruzada realizada em 16/12/2026 entre o GDD, os ADRs, a matriz de riscos, a matriz de targets/features, os gates de CI e as proteções do legado.

**Compatibilidade e divergência registrada:**
- O GDD continua sendo a fonte de verdade de gameplay, conteúdo, sistemas e requisitos funcionais.
- A seção 18 do GDD ainda lista Phaser 4 + TypeScript + Vite como stack proposta. Essa escolha técnica foi substituída pela decisão posterior do usuário de construir uma engine própria em Rust, registrada neste Plano 0 e nos ADRs.
- O GDD não foi alterado nesta revisão. A divergência é limitada à stack/implementação; os requisitos de jogo continuam válidos e devem ser mapeados para a engine Rust.
- A referência do GDD a Tiled/IndexedDB/PWA não autoriza adoção automática: formatos e serviços correspondentes continuam sujeitos aos ADRs e aos gates das etapas 0.2/0.5/0.8.
- A execução do jogo legado permanece preservada até existir migração paralela aprovada e validada.

**Resultado da revisão:**
- Arquitetura-base aprovada pelo usuário e registrada em ADR-001 a ADR-010.
- Riscos principais possuem sinais de alerta, mitigação e etapa de verificação.
- Substituições de dependências exigem evidência reproduzível e revisão por ADR.
- Targets nativo e WASM possuem fronteiras e limites explícitos.
- Gates de qualidade exigem testes reais, smoke browser e evidência; build isolado não basta.
- Decisões não aprovadas foram mantidas como adiadas.
- Proteções de branch, jogo legado, saves e pipeline de assets estão registradas.
- Nenhuma alteração foi feita na branch main, no GDD, nos saves, nos assets-fonte ou nos workflows legados durante esta revisão.

**Gate para 0.2:** autorizado iniciar o workspace Rust em refatoramento, mantendo o jogo legado em paralelo. A etapa 0.2 deve primeiro inventariar a árvore atual e escolher diretórios novos e isolados; não pode substituir o ponto de entrada HTML5 nem alterar deploy legado.

**Aceite da 0.1.6:** riscos importantes têm resposta e etapa de prova; dependências têm critérios de substituição; CI tem gates claros por target; decisões adiadas não são tratadas como aprovadas; nenhuma mudança destrutiva ao legado é autorizada. A etapa 0.2 só começa após revisão final.

#### 0.1.5.5 — Revisão contra o GDD e critérios de aceite

A proposta mantém a simulação independente do renderer, dá suporte a mapas por regiões/chunks, assets com metadados, input desktop/toque, serviços específicos por target e testes headless. Não define mecânicas, progressão, balanceamento, layout de mapa nem conteúdo que não conste no GDD.

A arquitetura-base foi aprovada pelo usuário em 16/12/2026. ADRs registrados:

| ADR | Decisão aprovada | Limites/adiamentos |
|---|---|---|
| ADR-001 | Seis crates de produção (`core`, `sim`, `render`, `assets`, `platform`, `game`) e dois executáveis finos (`desktop`, `web`). | Alterar fronteiras somente com justificativa; evitar fragmentação prematura. |
| ADR-002 | Simulação headless, independente de janela, DOM, renderer e APIs físicas. | Scheduler e ciclo de vida detalhados em 0.3/0.6. |
| ADR-003 | Pixel lógico; X direita/Y baixo; origem superior esquerda; tile de referência 32×32; pivôs explícitos; mundo/tela distintos; ticks inteiros; radianos internos. | Conferir mapas/sprites reais em 0.5; objetos livres não precisam alinhar à grade. |
| ADR-004 | Miniquad 0.4.11 como backend gráfico de prototipagem encapsulado, aprovado após CI nativo/WASM/Chromium e cargo-deny. | Macroquad 0.4.16 suspenso por RUSTSEC-2025-0035; wgpu permanece alternativa se houver limitação comprovada. Miniquad ainda não tem renderer 2D completo nem teste físico. |
| ADR-005 | ECS isolada em `aa_engine_sim`; tipos ECS não atravessam contratos do jogo. | `bevy_ecs` 0.20.1 é candidato; escolha definitiva e ergonomia ficam em 0.6. |
| ADR-006 | Colisão 2D própria e mínima inicialmente. | Rapier2D só se testes provarem necessidade de solver/recursos adicionais. |
| ADR-007 | Manter Sprite Studio/SpriteKiln; catálogo, handles, validação e carregamento pertencem à engine. | Metadados/atlas/cache finais em 0.4/0.5. |
| ADR-008 | Persistência por contrato independente de plataforma; Serde como direção inicial; dados de desenvolvimento legíveis/versionados. | Formato final, backup e migração de saves legados adiados; sem migração destrutiva. |
| ADR-009 | Desktop nativo e browser/WASM desde o início, com adaptadores por target. | Áudio, storage browser, foco e lifecycle serão provados em 0.2/0.8. |
| ADR-010 | Engine 2D exclusiva do jogo; sem editor visual, 3D, multiplayer ou engine genérica. | Novo escopo exige revisão explícita. |

Decisões ainda abertas: ECS concreta, áudio/mixer, formatos finais de mapa/atlas/save, estratégia avançada de colisão, hot reload e multithreading/shared memory WASM.

Antes de marcar 0.1.5 como concluída:
- [x] revisar se o grafo de dependências é implementável sem ciclos;
- [x] validar alocação inicial: somente tipos/contratos transversais sem I/O ficam em `core`; contratos específicos permanecem no crate proprietário.
- [x] aprovar convenções-base de coordenadas/unidades; compatibilidade fina com mapas/sprites será verificada em 0.5 antes de consolidar formatos.
- [x] aprovar ECS isolada em `aa_engine_sim`; implementação concreta fica para 0.6, com `bevy_ecs` candidato e sem adoção definitiva.
- [x] registrar ADRs aprovados e decisões adiadas.
- [x] obter aprovação técnica do usuário em 16/12/2026.



### Resultado e aceite da etapa 0.2 — 16/12/2026

A etapa 0.2 está concluída. O workflow [Engine CI #49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119), no SHA `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`, concluiu com `success`: fmt, Clippy, testes, build nativo, inspeção de dependências, cargo-deny (advisories, licenças, bans e sources), build WASM, pacote HTML, Chromium smoke via HTTP e upload de artefatos. O artefato `aa-engine-0.2-26abb2dd6efd76cdd252eb471c7d10b586d0ec06` foi gerado.

O Build HTML5 legado [#49924353914](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353914) e o Deploy Pages [#49924353874](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353874) também concluíram com `success` no head documental `0cdbb0c292b9c206466ba1e507ffd09c81054e4a`. Os commits posteriores ao SHA do Engine CI alteraram somente documentação; a comparação Git confirmou que não alteraram código de engine. Nenhum advisory foi suprimido.

**Limites registrados:** o CI compila o executável nativo, mas não executa a janela em desktop com display. O smoke Chromium valida carregamento, input, resize e ausência de erros JS, mas não substitui teste físico em aparelho. O app Miniquad atual é uma tela-base de cor sólida, não um renderer 2D nem gameplay. Esses itens são trabalho das etapas 0.3/0.4 e validação física complementar.

### Detalhamento operacional da etapa 0.2

#### 0.2.1 — Inventário e workspace isolado
- [x] 0.2.1.1 Inspecionar árvore Git e identificar app web, Android, assets, specs, ferramentas, testes e workflows.
- [x] 0.2.1.2 Definir diretório novo `engine/` sem colisão com o legado.
- [x] 0.2.1.3 Registrar matriz de dependências entre seis crates e dois executáveis.
- [x] 0.2.1.4 Criar manifests, bibliotecas-base e entradas desktop/web mínimas.
- [x] 0.2.1.5 Registrar inventário e limites de preservação.
Evidência: `docs/INVENTARIO-ENGINE-LEGADO.md`. Os executáveis são cascas técnicas, sem gameplay; loop temporário será substituído em 0.3.

#### 0.2.2 — Toolchain e dependências
- [x] 0.2.2.1 Fixar Rust 1.100.1 e target wasm32-unknown-unknown.
- [x] 0.2.2.2 Fixar edição 2024 e resolver Cargo v3.
- [x] 0.2.2.3 Suspender Macroquad 0.4.16 após advisory e substituir nos executáveis por Miniquad 0.4.11; ECS concreta permanece adiada para 0.6.
- [x] 0.2.2.4 Fixar versões explícitas dos crates internos, gerar lockfile e validar build nativo, WASM e browser no CI.

#### 0.2.3 — Qualidade e auditoria
- [x] 0.2.3.1 Configurar cargo fmt.
- [x] 0.2.3.2 Configurar Clippy com warnings como erro.
- [x] 0.2.3.3 Criar teste de composição das unidades do workspace.
- [x] 0.2.3.4 Configurar cargo-deny 0.22.3 e política inicial de licenças/advisories/bans/sources.
- [x] 0.2.3.5 Executar gates de qualidade e auditoria com Miniquad: fmt, Clippy, testes, build nativo, cargo-deny (advisories/licenças/bans/sources) e WASM passaram no CI #49922710119.

#### 0.2.4–0.2.7 — CI, WASM, artefatos e aceite
- [x] 0.2.4.1 Criar workflow isolado de build nativo.
- [x] 0.2.5.1 Criar pacote HTML e smoke Playwright WASM/Chromium.
- [x] 0.2.6.1 Configurar artefatos por commit e retenção de 14 dias.
- [x] 0.2.7.1 Validar jobs e corrigir falhas (máximo 20 tentativas por ciclo).
- [x] 0.2.7.2 Confirmar que build HTML5 e deploy Pages continuam funcionais; ambos passaram no head `0cdbb0c292b9c206466ba1e507ffd09c81054e4a` (Build #49924353914; Deploy #49924353874). Pipeline Sprite Studio/SpriteKiln permaneceu sem alterações.
- [x] 0.2.7.3 Fechar aceite com links, SHA e logs; validação física fica registrada como teste complementar, não bloqueia a pipeline técnica.


### Bloqueio de segurança detectado no 0.2.3.5 (16/12/2026)

O primeiro CI do workspace passou em formatação, Clippy, teste de composição, build nativo e inspeção do grafo. O gate de dependências detectou o advisory **RUSTSEC-2025-0035** para Macroquad: múltiplos problemas de soundness, uso disseminado de `static mut` e possibilidade de use-after-free alcançável por código Rust seguro. A base RustSec informa que não há versão corrigida. O cargo-deny interrompeu corretamente o workflow antes do build WASM/browser.

Evidências:
- CI: https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49915618729
- Advisory RustSec: https://rustsec.org/advisories/RUSTSEC-2025-0035.html
- Macroquad docs: https://docs.rs/macroquad/latest/macroquad/
- Miniquad docs: https://docs.rs/miniquad/latest/miniquad/
- wgpu docs web: https://wgpu.rs/doc/wgpu/documentation/platforms/web/index.html

**Decisão técnica pendente:** não ignorar o advisory nem declarar Macroquad aprovado para produção. O ADR-004 continua registrado historicamente, mas sua adoção está suspensa até selecionar e testar um backend sem bloqueio de soundness.

Alternativas a validar:
1. **Miniquad direto 0.4.11:** camada gráfica mais baixa, Windows/Linux/macOS, Android/iOS e WASM/WebGL1; exige implementar a camada 2D da engine por conta própria, o que se alinha ao escopo de engine própria. Ainda precisa passar cargo-deny e spikes nativo/WASM/Chromium.
2. **wgpu 31.x:** API gráfica segura e multiplataforma, WebGPU/WebGL2 no browser; mais complexa e com maior custo de integração, especialmente fallback WebGL2 em aparelhos/browser antigos. Precisa protótipo e auditoria próprias.

O erro `bans` separado é de configuração: cargo-deny interpreta dependências path do próprio workspace como wildcard porque `allow-workspace` não estava habilitado. Isso será corrigido explicitamente; não justifica ignorar advisory.

**Regra:** nenhuma supressão de RUSTSEC-2025-0035 será adicionada para fazer CI ficar verde. O trabalho de renderer/runtime fica bloqueado até a decisão do backend. O restante da fundação independente de backend pode prosseguir após essa decisão.


### Resultado do protótipo Miniquad direto — CI aprovado (16/12/2026)

O workflow [#49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119), commit `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`, terminou com conclusão `success`. Todos os passos foram verificados como concluídos: fmt, Clippy, testes do workspace, build nativo, inspeção do grafo, cargo-deny (advisories, licenças, bans e sources), build WebAssembly, pacote HTML, instalação Chromium, servidor HTTP, smoke WASM Chromium e upload de artefatos. Artefato `aa-engine-0.2-26abb2dd6efd76cdd252eb471c7d10b586d0ec06` foi gerado (254.756 bytes, não expirado na consulta).

**Resultado:** Miniquad 0.4.11 aprovado como backend de prototipagem para prosseguir com a engine; não é uma aprovação irreversível para release. O executável atual só limpa a tela com uma cor sólida; renderer 2D, câmera e gameplay ainda não existem. O runner compilou o binário nativo, mas não executou janela com display. Chromium validou o pacote servido por HTTP, sem substituir teste em dispositivo físico. O smoke automatizado verifica carregamento, canvas/viewport, input, resize e erros JS conforme o script existente.

A branch `refatoramento` avançou dois commits de documentação após o SHA testado; comparação Git confirma que são apenas `docs/DECISAO-BACKEND-GRAFICO.md` e `docs/TAREFA-ATIVA.md`, sem alteração do código testado. Build HTML5 no head SHA documental passou; Deploy Pages estava em execução na última consulta. 


### 0.3.1 — Contratos de configuração, estado, erros e ciclo de vida

**Objetivo:** estabelecer contratos portáveis no `aa_engine_core`, sem I/O, sem janela e sem escolher políticas de frequência/catch-up antes da tarefa de relógio.

Subtarefas:
- [x] 0.3.1.1 Inventariar tipos já existentes e confirmar fronteiras: core não importa crates de plataforma, Miniquad, DOM ou filesystem.
- [x] 0.3.1.2 Especificar e implementar `EngineState` e transições válidas/inválidas de ciclo de vida como lógica pura.
- [x] 0.3.1.3 Especificar `EngineError` tipado, sem armazenar tipos de backend nem exigir dependência de logging.
- [x] 0.3.1.4 Definir `EngineConfig` extensível sem opções arbitrárias; frequência de tick e limite de catch-up ficam para 0.3.2/0.3.3.
- [x] 0.3.1.5 Adicionar testes unitários para estado inicial, transições válidas, transições inválidas e configuração.
- [x] 0.3.1.6 Rodar fmt, Clippy, testes core/workspace e build WASM; registrar logs e SHA.
- [x] 0.3.1.7 Revisar API pública e confirmar que a simulação continua headless; atualizar checklist após evidência.

**Arquivos previstos:** `engine/crates/aa_engine_core/src/lib.rs` e módulos internos dedicados se o tamanho justificar; `docs/PLANO-0-ENGINE-RUST.md`; `docs/TAREFA-ATIVA.md`.

**Critério de aceite:** contratos sem dependências de plataforma; transições cobertas por testes reais; nenhuma política de tick/catch-up definida prematuramente; gates CI verdes. Nenhuma mecânica do jogo será adicionada.


**Evidência 0.3.1:** [Engine CI #49925082593](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49925082593), commit `adaec845b055b4e6ca2956e3786358e625120985`, conclusão `success`. Cinco testes específicos de lifecycle/config passaram; o teste de composição do jogo também passou. Fmt, Clippy, testes workspace, build nativo, cargo-deny (advisories/licenças/bans/sources), build WASM, Chromium smoke e upload de artefato passaram. O smoke reportou WASM HTTP 200, viewport inicial 960×540, resize 640×720 e zero erros JS. Artefato `aa-engine-0.2-adaec845b055b4e6ca2956e3786358e625120985`, 254.756 bytes.

### 0.3.2 — Relógio de simulação e passo fixo

**Objetivo:** criar o relógio lógico headless e independente de wall clock, com ticks inteiros e avanço determinístico; a política de catch-up/limite por frame fica em 0.3.3.

Subtarefas:
- [x] 0.3.2.1 Definir tipo Tick e unidade/semântica do contador sem depender de FPS/renderização.
- [x] 0.3.2.2 Definir taxa de simulação configurável e validação de valores inválidos, sem impor frequência padrão sem aprovação/evidência.
- [x] 0.3.2.3 Implementar acumulador de tempo decorrido injetado pelo chamador; core não consulta relógio do SO.
- [x] 0.3.2.4 Calcular quantidade de ticks devidos sem perda cumulativa por arredondamento de duração fracionária.
- [x] 0.3.2.5 Testar limites exatos, frações de tick, múltiplos ticks e avanço em sequências equivalentes.
- [x] 0.3.2.6 Rodar fmt, Clippy, testes, build nativo e WASM; registrar SHA e logs.
- [x] 0.3.2.7 Revisar API e garantir que limite de catch-up não seja confundido com a geração de ticks (reservado a 0.3.3).

**Arquivos previstos:** módulos de tempo em `engine/crates/aa_engine_core/src/`; testes unitários; Plano 0 e Tarefa ativa.

**Aceite:** relógio puro, testável sem dormir/consultar tempo real; ticks inteiros; nenhuma dependência de renderer/plataforma; testes demonstram ausência de drift acumulado relevante.


**Evidência 0.3.2:** [Engine CI #49925979490](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49925979490), commit `f8f635e51e302012e9838a858b1f9402c7475dea`, conclusão `success`. Onze testes passaram (cinco lifecycle/configuração e seis relógio): taxa zero rejeitada; tick somente após passo completo; múltiplos ticks por delta; sequência fracionária de 60 Hz sem drift; equivalência de deltas repartidos; overflow sem mutação. Fmt, Clippy, testes workspace, build nativo, cargo-deny, WASM e Chromium smoke passaram; browser reportou HTTP 200, viewport 960×540 redimensionado a 640×720, sem erros JS. Artefato `aa-engine-0.2-f8f635e51e302012e9838a858b1f9402c7475dea` enviado (254.756 bytes).

### 0.3.3 — Orçamento de catch-up e política de atraso

**Objetivo:** impedir espiral de catch-up e separar tempo acumulado, ticks disponíveis e ticks efetivamente processados, sem perder tempo silenciosamente.

Subtarefas:
- [x] 0.3.3.1 Revisar a API 0.3.2 e definir semântica explícita de ticks pendentes versus ticks simulados.
- [x] 0.3.3.2 Definir limite configurável de ticks processados por frame, obrigatório e validado (sem default arbitrário).
- [x] 0.3.3.3 Implementar consumo limitado de ticks pendentes e manter excedente acumulado de forma observável.
- [x] 0.3.3.4 Definir política explícita para atraso persistente/aba inativa, sem descartar tempo automaticamente.
- [x] 0.3.3.5 Testar atraso curto, pico grande, limite atingido, retomada e ausência de perda/duplicação de ticks.
- [x] 0.3.3.6 Rodar fmt, Clippy, testes, build nativo e WASM; registrar SHA/logs.
- [x] 0.3.3.7 Revisar que o teto evita loop ilimitado e que a simulação permanece determinística.

**Arquivos previstos:** contratos de tempo em `engine/crates/aa_engine_core/src/lib.rs` (ou módulo `time.rs) e testes; documentação do Plano 0.

**Aceite:** nenhum frame executa número ilimitado de atualizações; ticks excedentes são contabilizados e não perdidos; políticas de pausa/aba inativa documentadas e testadas.


**Evidência 0.3.3:** [Engine CI #49926524473](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49926524473), commit `38878a1f9afc77539b45fba5872998f77af8f21b`, conclusão `success`. Doze testes passaram, incluindo limite por frame, preservação de ticks pendentes, orçamento esgotado, retomada em frame seguinte, overflow de pendentes e overflow do contador sem mutação. Fmt, Clippy, testes, build nativo, cargo-deny, WASM, Chromium smoke e artefato passaram. Browser: WASM HTTP 200, viewport 960×540 → 640×720, zero erros JS.

**Política explícita de atraso/aba inativa:** o core não descarta ticks pendentes nem decide visibilidade de aba. Cada frame cria um único `FrameBudget` e todas as chamadas de consumo compartilham esse orçamento. O excedente permanece pendente e é processado em frames seguintes, sem ultrapassar o limite configurado por frame. Ao pausar por perda de foco/aba inativa, o adaptador de plataforma deverá suspender a amostragem de tempo; ao retomar, deve reiniciar sua referência temporal para não injetar o intervalo em que a aplicação ficou suspensa. Essa integração pertence ao ciclo de vida/runtime em 0.3.5/0.8 e será validada ali.

### 0.3.4 — Separação das fases FixedUpdate, Update e Render

**Objetivo:** definir um contrato de frame que execute simulação em passos fixos e apresentação em frequência independente, sem permitir que renderização altere estado autoritativo.

Subtarefas:
- [x] 0.3.4.1 Definir contrato de resultado do frame: ticks consumidos, backlog restante e interpolação normalizada.
- [x] 0.3.4.2 Separar fase FixedUpdate da fase Update variável e da fase Render; definir ordem sem implementar gameplay.
- [x] 0.3.4.3 Definir dados de interpolação somente de apresentação, sem gravar valores interpolados na simulação.
- [x] 0.3.4.4 Definir comportamento quando backlog excede o orçamento: render pode continuar com indicador de backlog, mas não altera nem descarta ticks.
- [x] 0.3.4.5 Testar ordem de fases, alpha dentro do intervalo permitido e invariância da simulação ao variar frequência de renderização.
- [x] 0.3.4.6 Rodar fmt, Clippy, testes, build nativo e WASM.
- [x] 0.3.4.7 Revisar fronteiras core/sim/render e registrar evidência.

**Arquivos previstos:** contratos em `aa_engine_core` e integração headless em `aa_engine_sim`; testes.

**Aceite:** simulação só avança em ticks fixos; Update/Render não mudam o tick autoritativo; interpolação limitada e não mutante.


**Evidência 0.3.4:** [Engine CI #49927157974](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49927157974), SHA `2419ad29dd9c614f057b44d4dd2373fefd527fed`, conclusão `success`. Dezesseis testes passaram, incluindo ordem FixedUpdate → Update → Render, Update/Render sem tick fixo, backlog preservado e alpha de interpolação. Fmt, Clippy, testes, build nativo, cargo-deny, WASM, Chromium smoke e artefato passaram. Build HTML5 #49927158122 e Deploy Pages #49927157988 também passaram no mesmo SHA.

**Limite desta entrega:** `FramePlan` é um contrato/roteiro imutável de fases; ainda não executa callbacks de gameplay nem controla acesso mutável ao mundo. A execução headless e a integração do ciclo de vida serão feitas em 0.3.5. A camada de renderização real permanece na etapa 0.4.

### 0.3.5 — Runtime headless e integração do ciclo de vida

**Objetivo:** compor relógio, orçamento, fases e ciclo de vida em um driver headless controlável por duração injetada, sem janela ou backend.

Subtarefas:
- [x] 0.3.5.1 Inspecionar contratos 0.3.1–0.3.4 e dependências atuais de `aa_engine_sim`.
- [x] 0.3.5.2 Definir `FrameRunner`/driver em `aa_engine_sim` sem dependência de renderer ou plataforma.
- [x] 0.3.5.3 Integrar estado Running/Paused/Stopping: pausado não acumula nem consome tempo de simulação; Update/Render podem continuar conforme plano.
- [x] 0.3.5.4 Definir contrato de retomada: adaptador fornece apenas delta desde retomada, sem injetar tempo de aba inativa.
- [x] 0.3.5.5 Criar testes headless de start, pause, resume, stop, avanço injetado, orçamento e backlog.
- [x] 0.3.5.6 Garantir que o runner não tenha loop interno ilimitado e não consulte wall clock.
- [x] 0.3.5.7 Rodar fmt, Clippy, testes, build nativo/WASM e smoke Chromium; registrar evidências.
- [x] 0.3.5.8 Revisar fronteiras core/sim/platform e fechar tarefa.

**Arquivos previstos:** `engine/crates/aa_engine_sim/src/lib.rs` e módulos internos se necessários; testes; Plano 0 e Tarefa ativa.

**Aceite:** runtime headless avança somente quando Running, respeita orçamento por frame, preserva backlog, pausa sem catch-up do período inativo e executa fases na ordem contratada.


**Evidência 0.3.5:** [Engine CI #49928663601](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49928663601), SHA `9c00d5633efc01b6de232704c07f50721e3e60a7`, conclusão `success`. Cinco testes headless de simulação passaram (orçamento, pausa/retomada, backlog, fases em pausa e estados não executáveis); 16 testes de core e teste de composição também passaram. Fmt, Clippy, build nativo, cargo-deny, WASM, Chromium e artefato passaram. Smoke: WASM HTTP 200, viewport 960×540 → 640×720, zero erros JS. Build HTML5 legado #49928663404 e Deploy Pages #49928663425 também passaram no mesmo SHA.

**Limite:** `FrameRunner` calcula um `FramePlan` e aplica lifecycle/orçamento; ele ainda não executa callbacks de sistemas do jogo nem está conectado aos EventHandlers desktop/web. Essa integração é a próxima subtarefa, sem renderer real ou gameplay.

### 0.3.6 — Integração do loop de aplicação com os hosts desktop/web

**Objetivo:** conectar o contrato headless ao loop real de eventos dos executáveis, mantendo relógio e simulação fora de Miniquad e sem adicionar gameplay.

Subtarefas:
- [x] 0.3.6.1 Inspecionar entrypoints desktop/web e APIs Miniquad de update, draw, foco, resize e tempo monotônico.
- [x] 0.3.6.2 Definir interface de aplicação/host em `aa_game` ou `aa_engine_platform`, sem vazar tipos Miniquad para core/sim.
- [x] 0.3.6.3 Adaptar o host para injetar delta monotônico no FrameRunner, sem wall clock no core.
- [x] 0.3.6.4 Implementar fallback de suspensão por gap ≥1s e reestabelecer baseline; registrar a ausência de evento uniforme de foco/visibilidade no host usado.
- [x] 0.3.6.5 Manter draw fora da simulação; expor FramePlan pelo GameRuntime para a futura execução de sistemas, sem inventar callbacks de gameplay.
- [x] 0.3.6.6 Criar testes headless do adaptador de host e validar desktop/WASM.
- [x] 0.3.6.7 Rodar fmt, Clippy, testes, build nativo, WASM e Chromium; registrar evidências.
- [x] 0.3.6.8 Confirmar workflows legados e fechar a integração.

**Arquivos previstos:** `engine/apps/aa_desktop/src/main.rs`, `engine/apps/aa_web/src/main.rs`, `engine/crates/aa_game/src/lib.rs`, adaptadores em `aa_engine_platform` e testes.

**Aceite:** ambos hosts usam o mesmo contrato de frame; core/sim não dependem de Miniquad; intervalos longos de suspensão não geram catch-up artificial; draw não avança simulação.


**Evidência 0.3.6:** [Engine CI #49934498037](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498037), SHA `bc3945b2a37170392080f0705365ce6c00781c4a`, conclusão `success`. Trinta testes passaram (16 core, 5 simulação, 5 plataforma e 4 composição do jogo). Fmt, Clippy, build nativo, cargo-deny, WASM, pacote web, patch do relógio do loader e smoke Chromium passaram. O smoke confirmou WASM HTTP 200, canvas 960×540, resize 640×720 e zero erros JS. Build HTML5 [#49934498032](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498032) e Deploy Pages [#49934498060](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498060) também passaram no mesmo SHA.

**Contrato de tempo dos hosts:** desktop usa `std::time::Instant`; o host WASM usa `miniquad::date::now()`, cujo import JS é ajustado no pacote para `performance.now()` monotônico. A etapa de empacotamento verifica que há exatamente uma expressão `Date.now()` esperada antes de substituí-la. O `FrameTimeTracker` descarta o delta quando detecta intervalo igual ou superior a 1 segundo, reestabelecendo o baseline para evitar catch-up após suspensão. Esse limiar é uma heurística configurável do adaptador, não uma regra de gameplay. O núcleo não consulta relógio e não depende de Miniquad.

**Limites preservados:** o host entrega `FramePlan`; callbacks/sistemas de gameplay ainda não existem. `draw` apenas limpa a tela de teste e não avança simulação. O smoke Chromium prova inicialização e resize, não valida gameplay, renderização 2D final, input funcional ou aparelho físico. Essas etapas continuam no plano 0.4 em diante.


### 0.4.1.1 — Inventário do GDD e inspeção do backend (concluída)

**Requisitos confirmados no GDD:** pixel art HD; mapas desenhados manualmente; tiles de referência 32×32; protagonista/NPCs de referência 48×64 a 64×80; sprites animados para movimento, ferramentas, combate e interação; água, vegetação e clima animados; UI com leitura em telas pequenas; câmera e efeitos próprios para batalhas especiais. O GDD ainda contém Phaser 4/TypeScript como stack histórica; essa seção está superada pela decisão da engine Rust e não será usada para importar APIs Phaser.

**Estado do código:** `aa_engine_render` ainda contém apenas o marcador do crate. `aa_engine_core` já fornece ciclo de vida, relógio e FramePlan, mas ainda não oferece tipos de vetor/retângulo/cor. Os hosts desktop/web usam Miniquad apenas para limpar a tela; nenhum pipeline, textura, sprite, atlas ou câmera foi implementado.

**Miniquad 0.4.11 inspecionado:** `RenderingBackend` expõe shaders, texturas, buffers, pipelines, bindings, passes, viewport/scissor e draw; esses tipos são concretos e devem permanecer dentro do adaptador. `TextureParams::default()` usa filtro linear, então o adaptador de pixel art precisa escolher explicitamente `Nearest` por padrão. A API permite GLSL e MSL conforme o backend, e o exemplo oficial de quad mostra buffers, textura, shader, pipeline e draw. Instancing não pode ser requisito inicial, pois o próprio contrato documenta limitações em GL2.1/GLES2.

Fontes técnicas inspecionadas: [Miniquad RenderingBackend](https://github.com/not-fl3/miniquad/blob/39c928fb7e09fd44e45f37fe9a98503968bca412/src/graphics.rs), [exemplo oficial de quad](https://github.com/not-fl3/miniquad/blob/39c928fb7e09fd44e45f37fe9a98503968bca412/examples/quad.rs), [GDD — Direção visual e tecnologia](GDD-APOSENTADORIA-ARMADA.md#17-direção-visual-e-áudio).

**Resultado:** inspeção concluída; contrato de alto nível será proposto em `docs/PROPOSTA-RENDERBACKEND-0.4.1.md`. Nenhum código de renderização foi escrito nesta subtarefa.


### Resultado da subtarefa 0.4.2 — SpriteInstance e SpriteRenderer (17/12/2026)

- `SpriteInstance` separa transform de sprite do comando final de backend. Position é screen-space lógico nesta fase; origin é normalizada e explícita; escala é independente por eixo; rotação, tint e flips são preservados.
- A região-fonte determina o tamanho base em texels; escala gera a dimensão final. Origem padrão top-left evita offsets implícitos.
- `SpriteRenderer` acumula comandos e preserva ordem de inserção; submete o frame ao trait RenderBackend.
- Testes cobrem origem top-left/center, escala não uniforme, rotação, tint, flips, dados inválidos, ordem e limpeza da fila.
- Engine CI [#49944182224](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49944182224), commit `d9d960b8648139378795288a7504a0d24f2dbf17`, success: fmt, Clippy, 46 testes, build nativo, cargo-deny, WASM e Chromium smoke. Build HTML5 #49944182152 e Deploy Pages #49944182151 passaram no mesmo SHA.

**Limite:** SpriteRenderer trabalha em screen-space e mantém ordem de inserção; ordenação por camada/profundidade foi concluída em 0.4.4; câmera e conversão mundo/tela estão planejadas para 0.4.6. O backend real recebe os comandos, mas ainda falta uma cena visual integrada com atlas.


### Resultado da subtarefa 0.4.3 — atlas e regiões nomeadas (17/12/2026)

- Inventário dos 18 JSONs SpriteKiln confirmou a estrutura frames/meta/spritekiln e 178 regiões. Os assets usam atlas individual PNG/JSON; o SVG farm-atlas é apenas referência.
- Implementado parser headless em `aa_engine_assets`: `SpriteAtlas`, `AtlasRegion`, `PixelRect`, `PixelSize`, região nomeada, pivot normalizado e referências image/normal/emissive.
- Valida formato SpriteKiln 1, RGBA8888, nomes, caminhos, dimensões, bounds, trim, rotação, duração, pivô e direções; tolera campos extras como animações/sockets/eventos para compatibilidade futura.
- Testes incluem todos os 18 JSONs reais, frame trim/rotacionado e erros de metadados.
- Atualizado `serde_json` para 1.0.157 após cargo-deny detectar vulnerabilidades em 1.0.145. Sem supressão de advisory. `engine/Cargo.lock` atualizado com lockfile gerado pelo Cargo.
- Engine CI [#49946561103](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49946561103), commit `bcbe310ccb6403ceb40f1758668fe25d50210200`, success: fmt, Clippy, 54 testes, build nativo, cargo-deny, WASM, Chromium smoke e artefato. Build HTML5 #49946561169 e Deploy Pages #49946561110 success.

**Limite:** parser de metadados está pronto; decodificação de PNG, TextureHandle e catálogo/cache de assets pertencem a 0.5. Animação pertence a 0.6.4.


### Resultado da subtarefa 0.4.4 — ordenação estável por camada/profundidade (17/12/2026)

- Adicionado `SpriteOrder { layer: i16, depth: i32 }` e `draw_sprite_with_order`; `draw_sprite` mantém compatibilidade com ordem padrão (0,0).
- Valores menores são desenhados primeiro; ordenação estável mantém inserção para empates. O renderer não deduz depth a partir de posição nem altera gameplay.
- A ordem é aplicada antes da submissão ao RenderBackend; o backend continua recebendo uma lista final ordenada e não reordena.
- Teste cobre camada, profundidade, empate e preservação de inserção. Engine CI [#49947148107](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49947148107), commit `e73f4857743e1d5b2e46bf2bbf3b0e1432aa98e5`, success: fmt, Clippy, 55 testes, build nativo, cargo-deny, WASM e Chromium smoke. Build HTML5 #49947148260 e Deploy Pages #49947148109 também success.

**Limite:** a fila agora ordena, mas ainda faz uma submissão por sprite e não elimina comandos fora do viewport. Isso foi concluído em 0.4.5; a próxima tarefa é 0.4.6 — câmera e transformação mundo/tela.


### Resultado da subtarefa 0.4.5 — culling e batching (17/12/2026)

- SpriteRenderer ordena por layer/depth, calcula bounds de sprites rotacionados em torno do pivô e remove somente sprites totalmente fora do viewport. Sprites que cruzam as bordas são mantidos.
- O culling fica habilitado por padrão e pode ser desativado explicitamente com set_culling_enabled(false).
- O backend Miniquad agrupa até 256 sprites consecutivos com o mesmo texture handle. Uma textura diferente encerra o batch; a ordem original nunca é reordenada para maximizar agrupamento.
- Testes verificam AABB rotacionado, interseção parcial, culling end-to-end, culling desativado, ordenação, batching de texturas consecutivas e limite de capacidade.
- Engine CI [#50071961077](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961077), SHA 8844cb0ba069d64eed4bbcdf6240f43258369403, success: fmt, Clippy, 60 testes, build nativo, cargo-deny, WASM, Chromium smoke e artefato.
- Build HTML5 [#50071961217](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961217), tentativa 2, success; TypeScript, testes unitários/persistência, produção e 11 E2E. Deploy Pages [#50071961124](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/50071961124), success.
- A primeira tentativa de Engine CI falhou por rustfmt; a segunda por expectativa incorreta no novo teste de culling (a ordenação layer/depth já colocava x=20 antes de x=-4). A expectativa foi corrigida, sem alterar a implementação correta. A tentativa final passou.
- A primeira tentativa do Build HTML5 teve falha intermitente no teste legado de colisão de foundation.spec.ts; retry sem alteração de código passou nos 11 testes. Nenhum arquivo legado foi alterado nesta etapa.

**Limites:** culling atua em screen-space, antes da submissão ao backend. A conversão de mundo/câmera ainda não existe; o contrato Camera2D deve ser definido na 0.4.6 antes de modificar a entrada de SpriteRenderer.


### 0.4.6.1–0.4.6.3 — proposta de Camera2D preparada (17/12/2026)

O GDD menciona câmera na exploração e câmera/efeitos próprios em batalhas especiais, mas não define follow, clamp, zoom, rotação ou pixel snapping. Foi inspecionado o contrato atual de SpriteInstance/RenderViewport e preparada a proposta [PROPOSTA-CAMERA2D-0.4.6.md](PROPOSTA-CAMERA2D-0.4.6.md). Ela especifica Camera2D headless com centro em coordenadas de mundo, zoom uniforme positivo, conversões diretas/inversas e sem follow/clamp/rotação nesta primeira implementação. O zoom fracionário versus zoom inteiro/pixel-perfect foi explicitamente identificado como decisão do usuário. **Nenhum código de câmera será implementado até aprovação.**
