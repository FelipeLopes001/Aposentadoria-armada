# Proposta 0.4.1 — Contrato RenderBackend

**Estado:** aprovada e implementada na branch `refatoramento`; validação completa no Engine CI #49943048926 (success).
**Branch:** `refatoramento`.
**Base:** GDD do jogo, arquitetura aprovada em 0.1.5 e inspeção de Miniquad 0.4.11.

## 1. Requisitos que orientam o contrato

O GDD exige pixel art HD, mapas manuais, tiles de referência 32×32, personagens de referência 48×64 a 64×80, animações de movimento/ferramentas/combate/interação, água/vegetação/clima animados, UI legível em telas pequenas e câmeras/efeitos de batalhas especiais.

A stack Phaser 4/TypeScript que aparece na seção tecnológica do GDD é histórica e está superada pela decisão de construir a engine em Rust. O contrato não deve importar conceitos nem tipos Phaser.

## 2. O que a inspeção do Miniquad mostrou

Miniquad 0.4.11 é uma API gráfica de baixo nível. `RenderingBackend` controla shader, textura, buffer, pipeline, bindings, render pass, viewport/scissor e draw. O exemplo oficial de quad constrói vértices/índices, textura, shader, pipeline e bindings antes de desenhar.

Implicações:
- Nenhum tipo `miniquad::*` deve aparecer em `aa_engine_core`, `aa_engine_sim` ou na API de gameplay.
- O adaptador Miniquad fica encapsulado em `aa_engine_render`, ativado por feature opcional e instanciado somente nos pontos de composição desktop/web.
- O adaptador escolhe GLSL para OpenGL/WebGL e MSL quando o backend nativo for Metal.
- O filtro padrão do Miniquad é Linear; para pixel art o adaptador deve configurar Nearest explicitamente.
- Não exigir instancing na primeira versão: Miniquad documenta que `num_instances > 1` pode não ser suportado em GL2.1/GLES2.
- O adapter pode fazer batching internamente, mas deve preservar a ordem final dos comandos enviada pelo renderer.

Fontes: [RenderingBackend](https://github.com/not-fl3/miniquad/blob/39c928fb7e09fd44e45f37fe9a98503968bca412/src/graphics.rs) e [exemplo de quad](https://github.com/not-fl3/miniquad/blob/39c928fb7e09fd44e45f37fe9a98503968bca412/examples/quad.rs).

## 3. Contrato proposto

### 3.1 API pública neutra

`aa_engine_render` define tipos e trait sem reexportar recursos Miniquad:

- `RenderBackend`: upload/atualização/liberação de texturas e submissão de um frame.
- `TextureHandle`: identificador opaco com índice e geração, para rejeitar handles obsoletos após liberação/reciclagem.
- `TextureDescriptor`: largura/altura, formato inicial RGBA8, modo de amostragem e wrap.
- `TextureRegion`: retângulo inteiro em texels para atualização parcial ou seleção de região.
- `RenderFrame`: viewport de saída, cor de limpeza e fatia imutável de comandos já ordenados.
- `RenderCommand`: inicialmente somente `Sprite`; novas primitivas entram quando houver requisito do GDD.
- `SpriteDraw`: handle de textura, source rect em texels, destino em coordenadas de tela, pivô normalizado, rotação, tint e flip X/Y.
- `RenderError`: erros de dados/handle/recurso e falha de backend, sem expor `ShaderError`, `TextureId` ou outros tipos Miniquad.

Forma conceitual do trait:

```rust
pub trait RenderBackend {
    fn create_texture(
        &mut self,
        descriptor: TextureDescriptor,
        rgba8: &[u8],
    ) -> Result<TextureHandle, RenderError>;

    fn update_texture(
        &mut self,
        texture: TextureHandle,
        region: TextureRegion,
        rgba8: &[u8],
    ) -> Result<(), RenderError>;

    fn destroy_texture(
        &mut self,
        texture: TextureHandle,
    ) -> Result<(), RenderError>;

    fn render_frame(
        &mut self,
        frame: &RenderFrame<'_>,
    ) -> Result<(), RenderError>;
}
```

A assinatura conceitual foi materializada em `engine/crates/aa_engine_render/src/lib.rs`. O adaptador concreto está em `engine/crates/aa_engine_render/src/miniquad_backend.rs`, ativado pela feature opcional `miniquad-backend` e usado somente por `aa_desktop` e `aa_web`.

### 3.2 Responsabilidades

**Renderer/fachada de `aa_engine_render`:**
- recebe dados de mundo/câmera e os converte para comandos de tela;
- calcula pivôs, flip, source rect, tint e transformações;
- faz culling e ordenação estável por camada/profundidade;
- entrega os comandos na ordem final ao backend.

**`RenderBackend`:**
- cria, atualiza e libera recursos de textura;
- converte os comandos para recursos/pipelines/buffers concretos;
- pode agrupar comandos consecutivos compatíveis para batching;
- preserva a ordem recebida;
- não conhece gameplay, entidades, câmera de mundo, inventário ou regras de jogo.

**Composição desktop/web:**
- escolhe e cria o adaptador Miniquad após inicialização da janela/contexto;
- injeta a implementação do trait no renderer;
- não implementa regras de sprite ou câmera.

### 3.3 Coordenadas e convenções propostas

- Mundo 2D: 1 unidade = 1 pixel lógico; origem no canto superior esquerdo; X cresce para a direita e Y para baixo.
- Tile de referência do GDD: 32×32 unidades. Personagem de referência: 48×64 a 64×80 unidades. Isso não obriga todos os objetos a encaixar na grade.
- Coordenadas de tela são um tipo distinto das coordenadas de mundo; o backend recebe destino já transformado para viewport.
- Source rect usa texels inteiros com origem superior esquerda.
- Pivô é normalizado de 0 a 1 em cada eixo; rotação interna em radianos, positiva no sentido horário na tela Y-down.
- Ordem final dos comandos é estável; o backend não reordena sprites por textura.
- Amostragem padrão Nearest para pixel art; Linear fica disponível explicitamente para efeitos que realmente precisem.
- Textura inicial suportada: RGBA8. Outros formatos, mipmaps, render targets e pós-processamento ficam fora do primeiro contrato.

### 3.4 Cor e alpha

Proposta inicial: cor/tint como RGBA8, valores de canal de 0 a 255. O contrato não deve depender de tipos de cor do Miniquad. A conversão/gamma de espaço de cor e as regras detalhadas de blending serão fechadas no protótipo de imagem, não presumidas neste contrato.

## 4. Ciclo de vida dos recursos

- Criação e upload explícitos; o backend retorna `TextureHandle`.
- Atualização parcial valida região, dimensões e comprimento dos bytes.
- Liberação explícita invalida a geração do handle.
- Usar handle após liberação deve retornar erro determinístico, nunca apontar silenciosamente para outra textura.
- Não depender de `Drop` para liberar GPU: a liberação precisa ocorrer enquanto o contexto gráfico está válido e no thread permitido pelo backend.
- `aa_engine_assets` poderá mapear AssetHandle para TextureHandle em etapa posterior; os dois identificadores não serão confundidos.

## 5. Testes de contrato

Um backend fake/headless deve registrar:
- criação, atualização e liberação de textura;
- rejeição de handle inválido/obsoleto;
- viewport e cor de limpeza;
- ordem de comandos recebidos;
- source rect, destino, pivô, rotação, tint e flips sem alteração;
- falha de upload com dados de dimensão/comprimento inválidos.

O teste de contrato não depende de janela nem GPU. O adaptador Miniquad terá build nativo e WASM, seguido de smoke Chromium. Teste físico e imagem de referência serão gates de tarefas posteriores.

## 6. Fora do escopo deste contrato

Não implementar nesta subtarefa: atlas automático, animação, câmera de mundo, tilemap, UI completa, fontes/texto, partículas, iluminação, shaders de gameplay, render targets, pós-processamento, batching otimizado ou editor visual. Esses recursos entram nas tarefas correspondentes do Plano 0 e devem seguir o GDD.

## 7. Decisões que precisam de aprovação

1. Aprovar o contrato neutro baseado em `RenderFrame` + `RenderCommand::Sprite` + handles de textura generacionais.
2. Aprovar 1 unidade de mundo = 1 pixel lógico, origem superior esquerda, X→direita/Y→baixo e rotação positiva horária.
3. Aprovar Nearest como filtro padrão de texturas pixel art, com Linear apenas por opção explícita.

**Aprovação:** as três decisões desta proposta foram aprovadas pelo usuário em 16/12/2026. A implementação começou em `engine/crates/aa_engine_render/src/lib.rs`; os resultados de CI e a integração Miniquad serão registrados após validação.


## 8. Implementação e validação (17/12/2026)

- Contrato neutro implementado em `aa_engine_render`, sem tipos Miniquad na API pública.
- Adaptador Miniquad 0.4.11 implementado com seleção GLSL/MSL, textura RGBA8, filtro Nearest padrão, atualização parcial, buffer de vértices dinâmico, pipeline alpha e desenho de sprite com pivô/rotação/flip.
- Ciclo de vida explícito: `destroy_texture` e `shutdown`; a liberação de recursos não depende de `Drop` após perda de contexto.
- Desktop e WebAssembly constroem o adaptador no ponto de composição; a simulação permanece isolada.
- Testes do contrato e da transformação de vértices passaram. Engine CI [#49943048926](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49943048926), commit `8eacbae38b08d8e67321ea3fdbfe99d5647be725`, conclusão `success`: fmt, Clippy, 41 testes, build nativo, cargo-deny, WASM e smoke Chromium.

**Fora do aceite desta proposta:** atlas, câmera, culling, batching, ordenação de camadas e cena de jogo; esses itens seguem em 0.4.2–0.4.7. A proposta está fechada como contrato e adaptador inicial, não como renderer 2D completo.
