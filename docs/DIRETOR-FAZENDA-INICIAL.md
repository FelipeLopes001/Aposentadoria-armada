# Modo Diretor — Ambiente inicial da fazenda

**Status:** direção visual aprovada pelo usuário em 16/12/2026; specs em produção.  
**Escopo:** apresentação visual do mapa inicial do Plano 2. Não altera mecânicas.

## Objetivo visual

Transformar a área de teste em uma fazenda inicial legível, acolhedora e coerente com o protagonista aprovado. A câmera permanece top-down 3/4, sem perspectiva isométrica rígida. A leitura deve funcionar em desktop e em telas móveis pequenas.

## Geometria já definida (não inventar layout)

A fonte de verdade espacial é `src/world/FarmMap.ts`:
- Mundo: 52×36 tiles de 32 px.
- Limites da propriedade: x=5..47 e y=5..30.
- Portão: abertura entre x=24 e x=28 no lado sul.
- Cabana: x=10..19 e y=9..17, porta em x=14.5/y=17.
- Árvores: posições já registradas em `TREE_POSITIONS`.
- Outros pontos existentes no legado auditado: caminhonete, poço, caixa de correio e bancada. A posição e a presença só serão mantidas se continuarem coerentes com o mapa aprovado; não ganham funções nesta etapa.

## Direção visual proposta

- **Linguagem:** pixel art HD original, top-down 3/4, sem dithering, contorno seletivo, shading suave e luz superior-esquerda, alinhada ao protagonista.
- **Paleta:** verdes naturais em rampas curtas; terra ocre/marrom; madeira castanha; telhado terracota; pedra cinza quente; água azul-esverdeada; detalhes dourados discretos.
- **Terreno:** variações pequenas de grama, manchas de solo, pequenas flores e bordas naturais. Evitar ruído repetitivo e padrões em tabuleiro.
- **Caminho:** terra batida clara com bordas irregulares e transições suaves para grama; largura compatível com a grade de 32 px.
- **Cerca/portão:** madeira envelhecida, postes e travessas consistentes; portão deve ser visualmente distinto sem criar animação ou mecânica.
- **Cabana:** volume simples de madeira, telhado terracota, base/sombra, janelas e porta legíveis; proporção coerente com a footprint existente.
- **Árvores:** silhuetas distintas por espécie já registrada, copa em clusters, tronco/pivô no ponto de contato e sombra projetada consistente.
- **Objetos:** poço, caixa de correio, bancada e caminhonete devem ser props independentes, com dimensões e pivôs definidos. Não incluir texto decorativo ilegível.

## Relevo, distribuição e leitura do terreno\n\n- O terreno é composto por uma base contínua, não por um mosaico de quadrados visualmente óbvios.\n- Elevações suaves devem ter topo iluminado, encosta em sombra e transição orgânica na base; evitar montes com formato de caixa.\n- Pedras aparecem em pequenos grupos irregulares, parcialmente assentadas no chão, com tamanhos variados e sombra de contato.\n- Tufos de capim e manchas de solo quebram áreas vazias, com densidade maior junto a cercas, árvores e bordas; manter livres caminho, entrada da cabana e pontos de interação.\n- A altura é visual nesta etapa. Não simular salto, velocidade diferente, bloqueio ou navegação em altura sem especificação de gameplay e colisões correspondentes.\n- Evitar distribuição em grade ou repetição matemática perceptível; usar posições autorais estáveis e inspecionadas.\n\n## Escala, camadas e pivôs

- Tiles base: 32×32 px.
- Props pequenos: 32×32 ou 64×64 px conforme silhueta.
- Cabana e caminhonete: atlas/peças maiores, sem reduzir para caber artificialmente em um tile.
- Ground fica na camada inferior; caminhos/solo acima; objetos e personagem ordenados por posição Y; copas e telhado podem precisar de camada superior para oclusão.
- Colisões permanecem em `FarmCollisionLayer`, independentes dos pixels visuais.
- O protagonista conserva seu frame 64×64 e pivô de chão exportado.

## Inclusões

- Terreno e variações de grama.
- Caminho de entrada e transições.
- Cerca e portão.
- Cabana externa.
- Árvores definidas no mapa.
- Props já presentes na composição espacial aprovada, caso a inspeção confirme escala/posição.

## Exclusões

- Plantio, crescimento, colheita, animais, NPCs, monstros, efeitos de combate, clima dinâmico, interior da casa e qualquer ação funcional de veículo/poço/correio/bancada.
- Não criar novos locais, atalhos, saídas, árvores ou objetos com colisão sem decisão no GDD.
- Não desenhar equipamento sobre o protagonista nem alterar o atlas aprovado.

## Critérios objetivos de QA

1. Transparência correta nos props; sem fundo sólido acidental.
2. Pivô e sombra coerentes com o ponto de contato.
3. Tiles conectam sem emendas ou padrões óbvios.
4. Cerca/portão e paredes da cabana alinham com as coordenadas de colisão existentes.
5. Silhuetas permanecem distinguíveis em escala 1× e em zoom mobile.
6. Paleta e iluminação combinam com o protagonista.
7. Sprites e metadados passam pelo SpriteKiln; inspecionar previews e exports antes de publicar.
8. A cena não contém retângulos geométricos temporários após a integração final.

## Gate de produção

A direção visual foi aprovada pelo usuário em 16/12/2026. Produção dividida em specs independentes: (1) tiles de terreno/caminho; (2) cerca/portão; (3) cabana; (4) vegetação; (5) props individuais. Cada spec gera seu próprio atlas e QA; não gerar um atlas monolítico sem relação. A aprovação da direção não substitui inspeção dos sprites exportados antes de integrá-los ao runtime.


## Correção de composição da cabana — Plano 2 / 2.C1

**Brief de direção e implementação:** preservar os sprites já aprovados; o defeito identificado é de montagem no runtime, não evidência de arte defeituosa. Corpo e telhado possuem pivôs SpriteKiln próprios e devem ser posicionados por esses pivôs, nunca por uma origem central genérica.

- Corpo: manter escala/footprint aprovadas e usar o pivô exportado `(64, 90)` no frame de 128 px.
- Telhado: manter largura atual (footprint da cabana + pequena saliência) e altura de 190 px; usar o pivô exportado `(64, 95.52)` e ajustar a âncora vertical para sobrepor as paredes, sem alterar a planta da construção.
- Profundidade: corpo abaixo do telhado; telhado acima das paredes, preservando a leitura de volume.
- Paleta, silhueta, material e iluminação não mudam. Não gerar novos sprites nesta correção, pois o ajuste é de ancoragem/ordem de montagem.
- QA obrigatório: screenshot desktop e mobile confirmando que a cobertura encosta/encaixa nas paredes sem flutuar, não cobre porta/janelas indevidamente e não altera colisão ou movimentação.

A implementação inicial foi registrada no commit `726482e`; o ajuste permanece em validação até inspeção do artefato da build.


### Ajuste visual adicional — telhado sem sombra suspensa (2.C1)

A inspeção do PNG gerado e da captura E2E revelou que `cabin_roof` contém uma elipse de sombra própria separada dos beirais. Essa elipse é renderizada junto à cobertura e produz a leitura de telhado flutuante. O corpo da cabana já possui sombra de contato própria.

- Remover a sombra projetada do sprite do telhado (`shadow` na spec), preservando telhas, cumeeira, beiral, materiais e silhueta.
- Não desenhar uma segunda sombra oval sob a cobertura.
- Regenerar pelo pipeline oficial SpriteKiln; nunca editar o PNG gerado manualmente.
- Manter a sombra de contato do corpo da cabana como base visual.
- Aceite: a captura E2E não deve mostrar elipse escura solta entre telhado e paredes; cobertura deve ler como uma peça encaixada.
