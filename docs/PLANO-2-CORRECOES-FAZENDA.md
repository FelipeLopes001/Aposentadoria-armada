> **REINÍCIO GLOBAL — 16/12/2026:** Este plano foi suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Todos os checklists deste plano foram reiniciados para **não iniciado**. O conteúdo permanece como histórico/requisito de referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até ser replanejado sob a nova numeração.

# Plano 2 — Tarefa de correções da fazenda

**Status:** planejada; execução sequencial por subtarefa.  
**Branch:** `refatoramento`  
**Plano pai:** [PLANO-2.md](PLANO-2.md)  
**Direção visual:** [DIRETOR-FAZENDA-INICIAL.md](DIRETOR-FAZENDA-INICIAL.md)

## Objetivo

Corrigir os defeitos observados na primeira validação visual da fazenda e melhorar a ambientação sem quebrar movimentação, colisões, câmera, interface ou saves.

## Diagnóstico confirmado no código

- O telhado é desenhado com origem central fixa e dimensões/posição próprias, enquanto o método genérico `place()` respeita pivôs exportados; isso cria uma inconsistência de ancoragem entre as peças da cabana.
- A camada de colisão contém bloqueadores invisíveis para paredes da cabana, árvores, poço, bancada e caixa de correio. Eles são independentes dos sprites e precisam ser auditados contra a footprint e o ponto de contato real de cada prop.
- A camada não contém bloqueadores de montes ou tufos; portanto, não se deve atribuir automaticamente o esbarrão a relevo invisível.
- O gramado é um tileSprite repetido e recebe variantes em uma grade determinística; a repetição observada é compatível com essa composição.
- `grass_tuft` tem uma única pose e a spec descreve o capim como colocado em áreas não transitáveis, contrariando o pedido atual de permitir passagem.

## Subtarefas e critérios de aceite

### 2.C1 — Corrigir composição e pivô da cabana
**Implementação inicial:** `FarmEnvironmentView.drawCabin()` no commit `726482e` não resolveu o defeito. A inspeção do artefato E2E identificou sombra oval separada no próprio PNG do telhado. A remoção do campo `shadow` não bastou: o preset `topdown` cria elipse por padrão. A documentação oficial do SpriteKiln define `shadow: null` como desativação explícita. Aplicado no commit `824513c`; aguardando geração SpriteKiln, build, deploy e nova inspeção visual.
- O corpo e o telhado agora são posicionados pelo pivô exportado no metadata SpriteKiln, através do helper `place()`.
- O corpo mantém sua posição visual anterior; a cobertura recebeu ajuste vertical de 48 px de mundo para fechar o vão aparente, mantendo dimensões e footprint da cabana.
- Não houve alteração nos PNGs, no mapa espacial nem nas colisões nesta subtarefa.
- Auditar metadados e preview do corpo/telhado.
- Conferir pivôs, escala, posição, profundidade e sobreposição na escala nativa e na escala de jogo.
- Ajustar a composição sem alterar a footprint espacial aprovada da cabana.
- Desativar explicitamente a sombra automática do telhado com `shadow: null`; preservar a sombra de contato do corpo da cabana.
- Teste visual desktop e mobile; telhado deve parecer apoiado/encaixado e não flutuar.

### 2.C2 — Auditar colisões invisíveis e criar diagnóstico visual
- Mapear cada retângulo da `FarmCollisionLayer` para o objeto visual correspondente.
- Conferir paredes, vão da porta, árvores, poço, bancada e caixa de correio.
- Identificar colisores fora da silhueta/footprint; corrigir apenas quando houver evidência visual e espacial.
- Adicionar modo de depuração de colisões ativável em desenvolvimento, sem aparecer na versão normal.
- E2E deve provar que áreas sem objeto são atravessáveis e objetos sólidos continuam bloqueando.

### 2.C3 — Tornar o capim decorativo atravessável e animado
- Atualizar direção/spec do tufo: folhas flexíveis, movimento leve e assíncrono, sem deslocar sua base.
- Gerar pelo Sprite Studio/SpriteKiln, inspecionar atlas, metadados, pivô e frames.
- Integrar animação de balanço sem física nem collider.
- Testar caminhada atravessando o tufo e estabilidade visual em desktop/mobile.

### 2.C4 — Reduzir repetição do chão e enriquecer a distribuição natural
- Auditar os tiles e variantes já aprovados.
- Trocar a distribuição em padrão aritmético por distribuição determinística irregular, sem aleatoriedade que mude a cada reload.
- Criar manchas de solo/grama e detalhes em densidade controlada; manter caminho, porta, objetos e circulação legíveis.
- Inspecionar screenshot em zoom de jogo e escala ampliada; evitar tabuleiro/repetição evidente.

### 2.C5 — Ampliar a vegetação arbórea
- Propor posições adicionais coerentes com o mapa 52×36 e com as áreas de circulação.
- Não cobrir a cabana, entrada, caminho, props ou limites de câmera.
- Atualizar a composição e colisores em conjunto, usando o ponto de contato do tronco.
- Regressão de movimento e colisão.

### 2.C6 — Validação integrada e revisão visual
- Rodar typecheck, testes unitários/persistência, build e E2E.
- Capturar screenshots desktop, retrato e paisagem.
- Inspecionar sobreposição do telhado, distribuição do chão, colisões, animação do capim e leitura da fazenda.
- Corrigir falhas em ciclos limitados a 20 tentativas por loop.
- Atualizar evidências e checklists; não declarar concluído sem artefatos e execução verde.

## Fora do escopo desta tarefa

- **Animais domésticos:** o GDD prevê animais como sistema do jogo, mas o Plano 2 os exclui expressamente. A direção da fazenda inicial também exclui animais. Não adicionar galinhas, vacas, porcos ou seus sistemas nesta tarefa. Registrar para o plano futuro de manejo animal/vida da fazenda, salvo revisão explícita do roadmap/GDD.
- Agricultura, alimentação, produção, reprodução, manejo, NPCs, economia, crafting ou novas interações.
- Relevo com colisão ou efeitos de altura; os montes permanecem puramente visuais.
- Alterações no formato, versão ou conteúdo dos saves.

## Arquivos prováveis

- `src/world/FarmEnvironmentView.ts`
- `src/world/FarmMap.ts`
- `src/world/collision/FarmCollisionLayer.ts`
- `art/specs/environment/grass-tuft.yaml` e specs ambientais necessárias após auditoria
- testes unitários/E2E de mundo e colisão
- documentos diretores e changelog

## Regras de execução

1. Executar uma subtarefa por vez, na ordem acima.
2. Antes de cada implementação, conferir arquivos e dependências reais e registrar o plano específico.
3. Para qualquer alteração/asset visual, aplicar Modo Diretor + Planejamento e usar Sprite Studio/SpriteKiln; não usar gerador externo ao pipeline do repositório.
4. Atualizar checklist após evidência real, nunca apenas após editar código.
5. Preservar `main`, saves e sistemas fora do Plano 2.
