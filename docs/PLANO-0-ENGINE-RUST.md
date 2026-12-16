# Plano 0 — Engine própria em Rust para Aposentadoria Armada

**Estado:** planejamento técnico registrado; implementação ainda não iniciada.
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

Candidato preferencial: Macroquad como backend de janela/renderização 2D multiplataforma, por suportar desktop e HTML5 e fornecer desenho, textura, câmera, input e áudio. A engine encapsulará o backend e não exporá seus tipos às regras do jogo.

Alternativa técnica: wgpu se o protótipo revelar limitações reais de renderização, controle de pipeline ou compatibilidade. Não escolher wgpu apenas por ser mais baixo nível.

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
| [~] | 0.1 — Pesquisa, requisitos e decisões arquiteturais | ADRs, matriz de dependências, riscos e prova de backend nativo/WASM. |
| [ ] | 0.2 — Workspace Rust e pipeline de compilação | Workspace limpo, lint, testes, builds desktop e wasm no CI. |
| [ ] | 0.3 — Núcleo, runtime e relógio | App loop, ciclo de vida, fixed timestep, interpolação e modo headless. |
| [ ] | 0.4 — Renderização 2D e câmera | Sprites, atlas, pivôs, camadas, ordenação, câmera e resize. |
| [ ] | 0.5 — Mundo tilemap e recursos | Tilemaps em camadas/chunks, objetos, catálogo e carregador de assets. |
| [ ] | 0.6 — Entidades, animação e input | ECS/entidades, clips, controles abstratos e integração de personagem. |
| [ ] | 0.7 — Colisão e consultas espaciais | Corpos/colliders, sensores, camadas, debug visual e testes de bloqueio. |
| [ ] | 0.8 — Áudio, UI e serviços de plataforma | Áudio, HUD/UI 2D, armazenamento nativo/WASM e foco/pausa. |
| [ ] | 0.9 — Integração do primeiro cenário do jogo | Fazenda mínima jogável com personagem, cenário, câmera, colisões e assets reais disponíveis. |
| [ ] | 0.10 — Robustez, performance e release | Testes integrados, benchmark, regressão, artefatos desktop/WASM e documentação. |

## 4. Detalhamento preliminar das subtarefas

### 0.1 — Pesquisa, requisitos e decisões arquiteturais
- 0.1.1 Inventariar requisitos do GDD que dependem de engine: top-down 2D, tilemap, entidades, animações, colisão, UI, áudio, salvamento e plataformas.
- 0.1.2 Comparar Macroquad, wgpu+windowing e outras opções Rust relevantes, usando critérios explícitos: desktop, WASM, maturidade, manutenção, licença, renderização, input, áudio e risco.
- 0.1.3 Prototipar build mínimo nativo e WASM do backend preferido; confirmar execução real no navegador, não apenas compilação.
- 0.1.4 Comparar ECS próprio mínimo e bevy_ecs isolado; medir custo/complexidade e validar compilação wasm.
- 0.1.5 Definir fronteiras de crates, tipos públicos, convenções de coordenadas, unidades e política de dependências.
- 0.1.6 Registrar ADRs, riscos, decisões adiadas e critérios de substituição do backend.
Aceite: decisões documentadas e spike que compile/execute nas plataformas-alvo, ou bloqueios explicitamente documentados.

### 0.2 — Workspace e CI
- 0.2.1 Criar workspace Cargo e estrutura mínima das crates.
- 0.2.2 Fixar toolchain, versões e features por target.
- 0.2.3 Configurar fmt, clippy, testes e auditoria de dependências.
- 0.2.4 Configurar build nativo no GitHub Actions.
- 0.2.5 Configurar target wasm32-unknown-unknown, wasm-bindgen/bundler e publicação de pacote HTML.
- 0.2.6 Gerar artefatos nomeados e reter logs/capturas úteis.
Aceite: pipeline reproduzível com builds e testes verdes; nenhum passo depende de máquina local não documentada.

### 0.3 — Núcleo e runtime
- 0.3.1 Definir EngineConfig, EngineState, erro e ciclo de vida.
- 0.3.2 Implementar relógio monotônico e acumulador de passo fixo.
- 0.3.3 Limitar passos de catch-up para evitar espiral de morte.
- 0.3.4 Separar FixedUpdate, Update e Render; interpolar somente apresentação.
- 0.3.5 Implementar pausa, foco perdido, resize e aba inativa.
- 0.3.6 Criar modo headless com relógio e seed controláveis.
Aceite: testes de relógio independentes de FPS, sem loop infinito, com teto explícito de iterações por frame.

### 0.4 — Renderização 2D e câmera
- 0.4.1 Definir RenderBackend e comandos de desenho independentes da biblioteca escolhida.
- 0.4.2 Carregar e desenhar textura/sprite com origem/pivô, escala e flip.
- 0.4.3 Definir atlas e regiões nomeadas, validar metadados e limites.
- 0.4.4 Implementar camadas, profundidade e ordenação estável.
- 0.4.5 Implementar batching/culling medido.
- 0.4.6 Implementar câmera follow, bounds, zoom e conversão mundo/tela.
- 0.4.7 Criar testes de imagem/capturas de referência para pivôs e ordenação.
Aceite: cena de teste com sprites e atlas reais, sem offsets mágicos, capturas comparáveis e testes de coordenadas.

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

**Tarefa ativa:** 0.1 — Pesquisa, requisitos e decisões arquiteturais.
**Subtarefa ativa:** 0.1.2 — Comparação técnica aprofundada dos backends e dependências.
**Estado:** planejamento registrado; nenhuma subtarefa de implementação marcada como concluída.
