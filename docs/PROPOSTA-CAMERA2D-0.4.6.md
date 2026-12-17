# Proposta 0.4.6 — Camera2D e transformação mundo/tela

**Estado:** proposta aguardando aprovação. Nenhuma alteração de código de câmera foi implementada.
**Branch:** `refatoramento`.

## 1. Requisitos e contexto

O GDD pede câmera para exploração e câmera/efeitos próprios em batalhas especiais, mas não especifica comportamento de follow, limites, zoom, rotação ou pixel snapping. A implementação deve manter a simulação independente da câmera e não introduzir regras de gameplay.

Contratos existentes:
- Coordenadas lógicas de mundo: 1 unidade = 1 pixel lógico; origem superior esquerda; X cresce para a direita e Y para baixo.
- `RenderViewport` representa um retângulo de pixels na saída.
- `SpriteInstance` e `SpriteRenderer` atuais trabalham em screen-space.
- Culling já ocorre após a ordenação e usa o viewport em screen-space.
- Filtro de textura padrão permanece Nearest.

## 2. API proposta

Adicionar ao crate `aa_engine_render`:
- `Camera2D`: centro da câmera em coordenadas de mundo e zoom uniforme.
- `world_to_screen(point, viewport)`: converte uma posição de mundo para pixels lógicos de tela.
- `screen_to_world(point, viewport)`: conversão inversa.
- Validação de zoom: valor finito e estritamente maior que zero.
- Zoom padrão: 1.0; posição padrão: (0, 0).
- Métodos puros, determinísticos e testáveis headless; sem dependência de Miniquad, janela ou relógio.

## 3. Convenção matemática proposta

O centro do viewport é o centro da câmera na tela. Para ponto de mundo (W), centro da câmera (C), zoom (z), e centro do viewport (V):

[
S = V + (W - C) 	imes z
]

A inversa:

[
W = C + (S - V) / z
]

Os eixos continuam Y-down. O zoom escala distâncias relativas ao centro; não altera os dados de mundo nem a simulação.

## 4. Escopo inicial e exclusões

Incluído:
- Conversão mundo/tela e tela/mundo.
- Zoom uniforme positivo.
- Validação de entradas e viewport.
- Testes de centro, bordas, round-trip, zoom 1, zoom diferente de 1 e valores inválidos.
- Sem alterar a API screen-space já existente.

Fora do escopo inicial:
- Follow automático de personagem/NPC.
- Clamp em limites de mapa; depende dos limites reais do mundo/tilemap.
- Dead zone, smoothing e look-ahead.
- Rotação da câmera; o GDD não a exige e a pixel art deve permanecer legível.
- Pixel snapping e política de zoom inteiro/fracionário, que exigem decisão explícita.
- Câmeras/efeitos específicos de batalhas especiais; serão definidos quando o fluxo de combate correspondente for implementado.

## 5. Ponto que requer decisão

Para manter compatibilidade com diferentes resoluções e telas, a proposta permite qualquer zoom finito maior que zero, inclusive fracionário, mantendo Nearest como filtro de textura. Isso pode produzir distribuição desigual de pixels em certos fatores de escala. Uma alternativa seria restringir o zoom a valores inteiros para priorizar pixel-perfect, com menos flexibilidade de enquadramento.

**Aprovação solicitada:** aceitar Camera2D com centro de mundo + zoom uniforme positivo/fracionário, transformações matemáticas descritas e sem follow/clamp/rotação/pixel snapping nesta primeira implementação.

## 6. Critérios de aceite após aprovação

- Nenhuma dependência de plataforma ou backend no tipo Camera2D.
- Transformações diretas e inversas corretas dentro de tolerância numérica.
- Zoom inválido, viewport inválido e coordenadas não finitas rejeitados.
- Coordenadas aprovadas preservadas: origem superior esquerda, X à direita, Y para baixo.
- Testes headless e Engine CI completo (fmt, Clippy, testes, build nativo, cargo-deny, WASM e Chromium).
- Build HTML5 legado e Deploy Pages continuam funcionando.
