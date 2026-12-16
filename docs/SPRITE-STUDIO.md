# Sprite Studio — pipeline de arte por código

## Objetivo

Gerar sprites originais consistentes para *Aposentadoria Armada*, com animações e metadados, sem incluir ferramentas de arte no runtime do jogo. A pipeline escolhida usa SpriteKiln como renderizador procedural e este repositório mantém o wrapper, as especificações autorais, as paletas e os critérios de revisão.

## Por que esta abordagem

Pixel art com qualidade não é simplesmente reduzir uma imagem ou preencher formas aleatórias. A consistência exige que todas as direções e quadros compartilhem anatomia, proporções, câmera, iluminação, materiais e paleta.

O SpriteKiln modela personagens e props por especificações declarativas, renderiza em múltiplas direções e converte a renderização em pixel art. Produz atlas PNG, JSON compatível com Aseprite, previews e dados de QA. É Python puro, sem GPU ou Blender, e seu código/documentação são MIT; assets de demonstração possuem licenças separadas e não serão incorporados ao jogo. Consulte [documentação da especificação](https://github.com/LucasJRamos/spritekiln/blob/main/docs/agent/spec.md) e [licenças](https://pypi.org/project/spritekiln/). O projeto é dependência externa versionada, não código copiado para o runtime.

## Componentes do módulo

- `requirements-sprites.txt`: versão da ferramenta fixada para builds reproduzíveis.
- `tools/sprite-studio/generate.py`: valida a especificação, gera pose de contato, renderiza animações e verifica que PNG e JSON foram produzidos.
- `.github/workflows/generate-sprites.yml`: pipeline manual e automática por push das especificações do protagonista e do ambiente, isolada do build do jogo; gera specs do ambiente em lote, publica PNG/JSON/QA no runtime após geração e mantém artefato de previews.
- `art/specs/`: especificações autorais, materiais, kits e paletas.
- `art/generated/`: destino futuro dos assets aprovados para integração; arquivos brutos de trabalho permanecem nas pastas `out/` de cada especificação.

## Direção de arte aprovada — 2026-12-16

O usuário aprovou a direção visual global. Ela foi registrada em `spritekiln.toml` e será compartilhada por todos os assets:
- Top-down 3/4, oito direções, sem espelhamento automático.
- Personagem humano com 48 px de altura visual em quadro de 64 px.
- Pixel art HD detalhada, proporções stylized, rosto minimalista.
- Paleta descrita como terrosa, quente e acolhedora, com verdes naturais, marrons quentes e acentos dourados discretos.
- Contorno seletivo, shading soft, linhas de profundidade, highlights, sem dithering, luz classic superior-esquerda.
- Animação fluida; caminhada com oito quadros e repouso com seis a oito.

A paleta `gothic` permanece como base técnica da ferramenta; materiais do protagonista recebem rampas autorais quentes. O documento diretor do protagonista foi aprovado pelo usuário em 16/12/2026; a primeira spec derivada dele está em validação, não sendo ainda uma aprovação visual do sprite.

## Direção de arte inicial

A referência aprovada pelo usuário apresenta pixel art HD com:
- silhueta forte e proporções legíveis em tamanho de jogo;
- contorno escuro, mas não preto puro em todas as superfícies;
- materiais com rampas de cor próprias (pele, cabelo, tecido, couro, metal);
- três ou mais níveis de luz/sombra, highlights localizados e sombras coerentes;
- detalhes em clusters de pixels, evitando ruído e dithering indiscriminado;
- identidade preservada entre direções e animações;
- fundo realmente transparente e pivô no chão.

O GDD define pixel art HD e o jogo é 2D; a câmera e a grade finais do personagem devem ser validadas na subtarefa 2.3 antes de integrar ao Phaser. Não assumir que a folha de exemplo 4×4 é o formato final: ela é referência visual de qualidade, não especificação de câmera/quadros.

## Modo Diretor obrigatório

Toda criação ou revisão de personagem, item, planta, objeto, construção, cenário ou animação deve seguir a skill [Modo Diretor + Planejamento](../.agents/skills/director-mode/SKILL.md). O documento diretor do protagonista está em [DIRETOR-PROTAGONISTA.md](DIRETOR-PROTAGONISTA.md). Nenhuma nova spec definitiva deve ser gerada antes de fechar as decisões visuais e obter aprovação do usuário.

## Fluxo de produção obrigatório

1. Definir um personagem/prop em YAML, reutilizando rig e materiais comuns quando aprovados.
2. Executar `spritekiln validate`; corrigir avisos relevantes antes de renderizar.
3. Gerar poses nas direções alvo e revisar a folha de contato.
4. Renderizar animações e exportar atlas + JSON.
5. Inspecionar transparência, pivô, cortes, consistência de escala, silhueta e flicker entre quadros.
6. Fazer revisão visual em escala 1× e em escala de jogo; não aprovar só porque a ferramenta terminou.
7. Só depois copiar os assets aprovados para a pasta consumida pelo jogo e registrar dimensões/frames no código.
8. Versionar a especificação e os arquivos finais aprovados; não depender de artefatos temporários de CI.

## Uso local

Requer Python 3.10+ e SpriteKiln 0.4.0:

```bash
python -m pip install -r requirements-sprites.txt
python tools/sprite-studio/generate.py art/specs/characters/protagonist/protagonist.yaml --dirs all
```

A especificação inicial do protagonista está em `art/specs/characters/protagonist/protagonist.yaml`. A configuração global está em `spritekiln.toml`. A CLI real ainda precisa validar a configuração e a spec, gerar a folha de poses e permitir a revisão visual.

## Limites e segurança

- Não instalar dependências de arte no bundle do jogo.
- Não executar geração de sprites em todo push/build de gameplay.
- Não copiar sprites de demonstração ou showcase de terceiros.
- Não marcar uma arte como aprovada sem inspeção visual.
- Não integrar diretamente os sprites recém-gerados ao jogo sem validar atlas, metadados e pivô.
- O wrapper verifica presença de PNG e JSON; a revisão visual continua obrigatória.

## Ambiente inicial da fazenda — direção aprovada em 16/12/2026

O usuário aprovou [DIRETOR-FAZENDA-INICIAL.md](DIRETOR-FAZENDA-INICIAL.md). O primeiro lote possui 14 specs independentes em `art/specs/environment/`: grama base/variação, terra batida, cerca, portão, corpo/telhado da cabana, árvore comum, pinheiro, macieira, poço, caixa de correio, bancada e picape. A grade espacial permanece a de `src/world/FarmMap.ts`; os sprites são somente apresentação, sem adicionar mecânicas. A geração em lote concluiu com sucesso no workflow [49811772746](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49811772746). Os 14 assets têm QA `ok=true`, zero erros e cinco avisos de margem de 1px registrados. Os PNG/JSON/normal/emissive/QA foram publicados em `public/assets/environment/` e a WorldScene valida o carregamento dos 14 atlas antes de criar o mundo. Os previews e os pivôs foram inspecionados; os assets estão integrados para a primeira revisão jogável.

## Próximos assets após o protagonista

Após o protagonista ser aprovado, a mesma pipeline será estendida para conjuntos independentes: ferramentas e itens de mão, props do ambiente inicial, elementos da fazenda e personagens/NPCs quando cada sistema entrar no escopo. Cada conjunto terá sua própria especificação, paleta/kit compartilhado e checklist de QA; não gerar um atlas gigante com elementos sem relação.
