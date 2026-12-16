# Modo Diretor — protagonista

**Estado:** documento diretor e arte final aprovados pelo usuário em 16/12/2026; quinta geração concluída, inspecionada e aceita para integração no runtime.

## O que o teste comprovou

A execução real do SpriteKiln 0.4.0 concluiu com sucesso e gerou atlas PNG/JSON, previews de repouso e caminhada em oito direções, mapas normal/emissive e relatório QA.

Workflow de teste: https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49717332437

O protótipo técnico foi aprovado como prova da ferramenta, com ressalvas: a saída pareceu genérica e com volume um pouco 3D. Isso não equivale à aprovação da arte final. A saída final deve ser lida como sprite 2D pixel art HD e combinar com o cenário.

## Decisões confirmadas pelo usuário

### Identidade física
- Homem adulto, aparência madura, porte atlético moderado; sem exagero heroico.
- Cabelo castanho-escuro, curto e organizado.
- Rosto simples e legível em escala de jogo, expressão serena e experiente.
- Olho esquerdo cego.
- Cicatriz marcante atravessando a região do olho esquerdo.
- Outras cicatrizes de batalha nos braços, peito e costas.

### Roupa cotidiana
- Jaquetinha jeans.
- Camiseta com gola quadriculada.
- Calça jeans padrão.
- Botas.
- Chapéu de palha.
- Talo de trigo na boca.

O traje de fazendeiro é o visual cotidiano inicial do protagonista. Ele não deve ser confundido com armadura ou equipamento de combate.

## Proposta visual consolidada — aguardando aprovação do documento

### Silhueta e proporções
Manter a silhueta humana adulta e atlética moderada já confirmada. A jaqueta deve ter corte curto e prático, sem ombreiras, placas ou elementos de armadura. Calça reta de trabalho e botas robustas, mas sem exagero de tamanho. O chapéu de palha deve ser reconhecível pela aba e copa simples, sem ornamentos. O trigo é um acessório independente, pequeno e legível, posicionado no canto da boca sem cobrir a cicatriz ou o olho.

### Cabeça e cicatriz principal
- Cabelo castanho-escuro curto, parcialmente visível sob o chapéu.
- A cicatriz principal cruza a sobrancelha e a região do olho esquerdo, seguindo até a parte superior da bochecha. A direção diagonal exata será resolvida na pixelização para melhor leitura nas vistas frontal e 3/4.
- O olho esquerdo deve comunicar cegueira permanente: proposta de íris muito desaturada/opaca, em cinza leitoso, com pupila ausente ou quase imperceptível. Não representar sangue, ferida aberta ou dano recente.
- A cicatriz deve ter textura de pele antiga cicatrizada, não parecer pintura, maquiagem ou risco luminoso.
- O olho direito permanece normal e é o principal ponto de expressão facial.

### Marcas de batalha adicionais
- Braços: cicatrizes antigas de comprimentos e orientações diferentes, com uma ou duas marcas legíveis no braço exposto. Evitar cobrir toda a pele com ruído de pequenas linhas.
- Peito: marcas adicionais na pele do tórax. Como a camiseta cobre essa região no traje cotidiano, elas pertencem à camada corporal e só aparecem em versões sem camisa, roupa danificada ou equipamento que deixe a área exposta.
- Costas: cicatrizes antigas distribuídas na região superior e/ou lateral das costas. Permanecem na camada corporal e são ocultadas pela camiseta e pela jaqueta no traje normal.
- Não adicionar ferimentos recentes, sangue ou gore. As marcas contam uma história de batalhas passadas e sobrevividas.

### Roupa, materiais e paleta proposta
A paleta abaixo é uma proposta de produção, não uma nova regra narrativa:
- Jaqueta: azul jeans médio, com sombras azul-marinho dessaturadas e realces azul acinzentados. Costuras discretas e poucos pontos de desgaste para preservar leitura em 48 px.
- Camiseta: base clara quente (creme/off-white); gola ou acabamento quadriculado em pequenos blocos de vermelho queimado, marrom e creme. O padrão deve ser simplificado para não virar ruído.
- Calça: azul jeans um pouco mais escuro que a jaqueta, com dobras econômicas e costuras discretas.
- Botas: couro marrom quente, sola mais escura e volume funcional.
- Chapéu: palha dourada/ocre, com trama sugerida por poucos clusters, não linhas individuais.
- Trigo: dourado-palha com haste fina e espiga pequena, em contraste suficiente contra o rosto.
- Pele: rampa quente coerente com a paleta global já aprovada; cicatrizes ligeiramente mais claras ou dessaturadas que a pele ao redor.

### Primeira renderização e revisão técnica — 16/12/2026

- Workflow 49720855001 executou SpriteKiln 0.4.0 com sucesso e publicou atlas PNG/JSON, mapas normal/emissive, previews e GIFs de idle/walk em oito direções.
- A inspeção visual mostrou o chapéu largo e baixo demais: a aba escondia boa parte do rosto e reduzia a leitura da cicatriz/olho esquerdo. A espiga de trigo aparecia, mas pequena.
- QA reportou dois cortes no topo em walk/n (quadros 2 e 6), margens de apenas 1 px em várias vistas e avisos de legibilidade de cabelo/cicatriz/olho/trigo em direções traseiras ou laterais.
- Correção iterativa: reduzir aba e copa, elevar a inclinação frontal da aba para revelar o rosto, diminuir a altura total do chapéu e engrossar discretamente a cicatriz facial. O cabelo deixou de ser um alvo de QA obrigatório enquanto estiver sob o chapéu; continua com material castanho-escuro na spec.
- A segunda renderização (workflow 49721158704, artefato sprite-output-8) removeu os cortes de sprite; QA ficou com 0 erros e 24 avisos de oclusão/1 px de margem, com QA geral ok=true. A aba menor e inclinada revelou o rosto e o olho esquerdo em s/sw.
- A inspeção ampliada ainda mostrou que as cicatrizes do antebraço e o padrão quadriculado da gola não tinham leitura suficiente. Foi preparada uma terceira iteração para reposicionar a cicatriz no frame do pulso e ampliar/contrastar as peças quadriculadas do colarinho.
- A terceira renderização (workflow 49721484549, artefato sprite-output-9) concluiu com QA ok=true e zero erros. O chapéu e a cicatriz facial ficaram mais legíveis; a cicatriz do antebraço ainda precisa de maior destaque, e os dois tons de gola ficaram posicionados abaixo do pescoço, parecendo um detalhe central da camisa em vez de uma gola quadriculada.
- Quarta renderização (workflow 49721755898, artefato sprite-output-10) concluiu com QA ok=true e zero erros. A gola foi movida para a base do pescoço e ficou mais próxima da leitura de colarinho; as marcas de antebraço aparecem, mas a inspeção ampliada mostrou que o tom claro ainda as fazia parecer reflexos de luz. A cicatriz facial também pode ganhar contraste.
- Quinta iteração submetida para escurecer o material de cicatriz, preservando a aparência de marcas antigas cicatrizadas. A geração ainda precisa ser inspecionada; não é aprovação visual final.

### Quinta renderização e revisão técnica — 16/12/2026

- Workflow 49722030520 concluiu SpriteKiln 0.4.0 e publicou sprite-output-11.
- QA: ok=true, zero erros e 29 avisos. Os avisos remanescentes são margens de 1 px em algumas poses e oclusão/baixa contagem de pixels em direções nas quais rosto, cicatriz, gola ou trigo ficam parcialmente ocultos.
- A rampa de cicatriz foi escurecida; as marcas de antebraço ficam mais contrastantes e a cicatriz facial destaca melhor o olho esquerdo cego. O chapéu menor/inclinado revela o rosto nas vistas frontais. A gola quadriculada foi simplificada em pequenos blocos na base do pescoço.
- Exportação: atlas 512x1024 RGBA; JSON com 112 frames de 64x64; oito direções; idle com seis quadros por direção; walk com oito quadros por direção; normal map; emissive map; contact sheets e GIFs de preview.
- Build 49722030569 passou TypeScript, testes unitários/persistência, build de produção e browser smoke test. O sprite ainda não foi integrado ao jogo.
- A aprovação visual do usuário continua pendente; não fechar 2.3 nem integrar o asset antes desse aceite.

### Direção de pixel art
- Permanecer em 2D pixel art HD, oito direções, com a densidade e câmera globais já aprovadas no projeto.
- Formas definidas por clusters de pixels, contorno seletivo e sombreamento controlado. Evitar acabamento de miniatura 3D, reflexos plásticos, microtextura e dithering.
- Priorizar leitura da silhueta e dos detalhes realmente importantes: chapéu, jaqueta jeans, gola quadriculada, botas e cicatriz/olho esquerdo.
- A cicatriz facial deve permanecer identificável em vistas nas quais o lado esquerdo do rosto esteja visível; não inventar uma cicatriz espelhada no lado direito.

## Camadas e equipamento futuro

Proposta técnica para permitir vestir e remover itens sem redesenhar o protagonista:
1. Corpo-base: pele, anatomia, cabelo e olho; sem roupa, chapéu ou trigo embutidos.
2. Marcas de batalha: overlays de cicatrizes presos à superfície do corpo, incluindo rosto/olho, braços, peito e costas.
3. Camiseta: camada própria, incluindo a gola quadriculada.
4. Jaqueta jeans: camada própria, com oclusão correta sobre camiseta e corpo.
5. Calça: camada própria.
6. Botas: camada própria.
7. Chapéu: acessório independente com pivô estável.
8. Trigo: acessório de boca independente, removível.
9. Futuras camadas: armaduras, capacetes, acessórios e itens de mão em slots separados.

As cicatrizes do peito e das costas não devem ser desenhadas por cima da roupa. A ordem de composição e a oclusão devem permitir que roupa/armadura cubra as marcas e que uma peça removida revele a pele marcada. Definir pivôs por direção e animação para chapéu, trigo e equipamentos.

## Animações e vistas previstas

- Oito direções, com leitura consistente do olho esquerdo e da cicatriz quando visíveis.
- Repouso e caminhada como primeiras animações a validar.
- O chapéu deve permanecer preso à cabeça sem saltos entre quadros; o trigo deve acompanhar discretamente o movimento, sem atravessar o rosto.
- A jaqueta, camiseta, calça e botas devem manter volume e oclusão consistentes durante a caminhada.
- Não iniciar animações de combate nesta subtarefa; não fazem parte do escopo aprovado para a primeira entrega visual.

## Inclusões
- Aparência adulta, cabelo castanho-escuro e porte atlético moderado.
- Olho esquerdo cego e cicatriz facial marcante.
- Cicatrizes de batalha nos braços, peito e costas.
- Traje cotidiano completo de fazendeiro conforme descrito.
- Estrutura modular para ocultar/mostrar roupas, cicatrizes e acessórios.

## Exclusões
- Barba, bigode ou outros detalhes faciais não solicitados.
- Armadura, armas, ombreiras ou equipamento de combate embutidos.
- Cicatrizes adicionais no rosto além da principal, salvo revisão do usuário.
- Sangue, feridas abertas, gore ou aparência de lesão recente.
- Ornamentos excessivos no chapéu, jaqueta ou botas.
- Mudança para 3D ou estilo incompatível com o cenário 2D.

## Critérios objetivos de aceite
1. A cicatriz e a cegueira do olho esquerdo são legíveis sem close-up e não são confundidas com ferimento recente.
2. O traje é imediatamente reconhecível como roupa prática de fazendeiro.
3. Chapéu e trigo são camadas removíveis, não parte do corpo.
4. Cicatrizes de peito/costas pertencem ao corpo e ficam ocultas corretamente pela roupa.
5. Jaqueta, camiseta, calça e botas são camadas independentes, preparadas para substituição por equipamentos.
6. Oito direções mantêm anatomia, roupa, cicatrizes, pivôs e oclusão consistentes.
7. A saída é lida como 2D pixel art HD e harmoniza com o cenário.
8. PNG, JSON, atlas, previews e QA são inspecionados antes de integração; a aprovação visual final continua sendo do usuário.

## Plano de produção da subtarefa 2.3

- [x] Pipeline Sprite Studio/SpriteKiln criada e executada com sucesso em teste técnico.
- [x] Direção física e roupa cotidiana definidas pelo usuário.
- [x] Consolidar e aprovar este documento diretor.
- [x] Atualizar a especificação YAML inicial a partir do documento aprovado.
- [x] Validar e gerar o primeiro protótipo pelo workflow Sprite Studio no GitHub Actions.
- [x] Inspecionar previews/atlas em escala nativa e escala de jogo; corrigir divergências nas iterações.
- [x] Gerar a versão completa e validar direções, animações e QA (zero erros; avisos documentados).
- [x] Obter aprovação visual do usuário antes de integrar no jogo (aceite confirmado em 16/12/2026).

**Gate encerrado:** usuário aprovou a direção visual final em 16/12/2026. A subtarefa 2.3 está concluída; a integração do atlas no runtime pertence à 2.4.
