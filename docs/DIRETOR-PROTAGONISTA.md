# Modo Diretor — protagonista

**Estado:** protótipo técnico aprovado com ressalvas; design final ainda em direção.

## O que o teste comprovou

A execução real do SpriteKiln 0.4.0 concluiu com sucesso e gerou:
- atlas PNG e JSON;
- previews de repouso e caminhada em oito direções;
- mapas normal/emissive e relatório QA.

Workflow: https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49717332437  
Artefato de teste: `sprite-output-3` (temporário, expira após sete dias).

O usuário considerou a base visual boa e aprovou o teste como prova de que a ferramenta atende ao propósito. Isso **não** equivale a aprovar o design final do protagonista.

## Decisões aprovadas

- O protagonista deve começar sem equipamento, armadura, arma ou acessórios.
- Não incluir barba, chapéu, trigo na boca ou outros adornos na versão-base.
- Manter uma base limpa e simples, com detalhes reduzidos; características e acessórios poderão ser adicionados em melhoria gráfica futura.
- A estrutura precisa permitir vestir armaduras e outros equipamentos posteriormente sem redesenhar o corpo-base.
- A obra permanece um jogo 2D pixel art HD. O resultado atual tem volume/sombreamento que pode parecer 2.5D; a saída final precisa ser julgada como sprite 2D e harmonizar com o cenário.
- A coerência entre personagem e cenário deve ser construída com câmera, escala de pixels, paleta, iluminação, contorno e nível de detalhe compartilhados. Não há decisão de converter o jogo para 3D.

## Interpretação técnica proposta (ainda a validar)

- Separar corpo-base, roupas, armaduras, capacetes, acessórios, itens de mão e efeitos em camadas/slots independentes.
- Definir pivôs e pontos de encaixe estáveis por direção e animação.
- Manter corpo-base sem equipamento visualmente distintivo; roupas cotidianas, se necessárias, serão decididas no briefing.
- Usar o render procedural como ferramenta para produzir sprites 2D. Ajustar pixelização, clusters, contorno e sombreamento para evitar aparência de miniatura 3D incompatível com o cenário.
- Desenvolver um kit visual comum de cenário (tiles/props) antes de decidir se o mundo seguirá a mesma abordagem volumétrica do personagem.

## Campos do briefing ainda pendentes

Não inventar respostas. Perguntar em rodadas curtas:
- aparência física: idade aparente, porte, altura relativa, pele, cabelo e rosto;
- corpo-base: anatomia neutra, roupa cotidiana simples ou corpo em roupa interior de arte (sem equipamento);
- silhueta e proporções;
- paleta pessoal;
- estilo de pixelização: mais plano/2D clássico ou volume suave/2.5D controlado;
- slots de equipamento e como cada peça cobre/oculta partes do corpo;
- detalhes distintivos que o usuário quiser adicionar depois.

## Critérios de aceite do protagonista

1. Design descrito e aprovado pelo usuário no documento diretor.
2. Corpo-base sem itens proibidos e sem equipamentos embutidos.
3. Camadas equipáveis independentes, com pontos de encaixe e oclusão consistentes.
4. Oito direções legíveis e proporções coerentes.
5. Animações necessárias sem flicker, cortes ou mudança de silhueta involuntária.
6. Visual lido como sprite 2D pixel art HD e compatível com o kit de cenário aprovado.
7. PNG/JSON/atlas e pivôs validados; arte aprovada antes de integrar no jogo.

## Próxima etapa

Conduzir a primeira rodada do Modo Diretor para completar a aparência física e decidir o que significa exatamente “corpo-base sem equipamento” (por exemplo, roupa simples neutra versus corpo sem roupa visível, evitando detalhes íntimos). Não renderizar uma nova versão final até esses pontos estarem claros.
