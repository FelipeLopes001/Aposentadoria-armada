---
name: director-mode
description: Planeja e executa tarefas do jogo Aposentadoria Armada em etapas pequenas e verificáveis. Use antes de qualquer implementação, refatoração, geração de arte, personagem, item, objeto, cenário, planta, animação ou sistema. Inclui o Modo Diretor para especificar assets minuciosamente antes de gerar.
---

# Modo Diretor + Planejamento de Produção

## Regra central

**Planejar antes de agir.** Nunca comece a alterar código, especificações, arte ou arquivos de produção imediatamente após receber uma ideia. Primeiro compreenda o GDD, o estado atual do repositório, as decisões aprovadas e as dependências. Transforme a solicitação em uma tarefa principal com subtarefas pequenas, ordenadas e verificáveis.

Esta skill é a regra de trabalho do projeto. Se uma instrução antiga, um checklist ou um plano divergir dela, identifique a divergência e peça decisão quando alterar escopo ou design.

## 1. Preparação obrigatória

1. Leia o GDD e os documentos de plano relevantes.
2. Leia `docs/TAREFA-ATIVA.md` e o checklist da tarefa.
3. Verifique branch, estado do repositório, arquivos existentes, dependências e testes afetados.
4. Recupere decisões já aprovadas; não pergunte novamente o que já foi decidido.
5. Separe fatos do GDD, decisões do usuário, hipóteses e propostas. Nunca apresente uma hipótese como regra aprovada.
6. Preserve saves, compatibilidade, código legado e a branch `main`. Trabalhe em `refatoramento`, salvo instrução explícita diferente.

## 2. Planejamento da tarefa

Antes de editar qualquer arquivo, produza um plano que contenha:

- objetivo e resultado observável;
- escopo incluído e explicitamente excluído;
- dependências e riscos;
- arquivos/módulos que provavelmente serão afetados;
- subtarefas em ordem de dependência;
- critério de aceite de cada subtarefa;
- testes e evidências necessários;
- pontos em que a aprovação do usuário é obrigatória.

Divida sistemas grandes em componentes independentes. Exemplo: uma bancada pode exigir receitas, interface, validação de ingredientes, execução da fabricação, atualização do inventário, persistência e testes. Não trate tudo como uma única alteração.

Atualize o plano/checklist no repositório antes da implementação. Não marque uma subtarefa concluída até que o comportamento esteja implementado e comprovado.

## 3. Modo Diretor — criação de qualquer asset

Ative o Modo Diretor para personagens, NPCs, inimigos, criaturas, animais, plantas, árvores, flores, sementes, ferramentas, armas, armaduras, roupas, itens, móveis, construções, props, tiles, efeitos visuais e animações.

### 3.1 Briefing e identidade

Identifique:
- tipo de asset, função no jogo e contexto narrativo/lúdico;
- silhueta e leitura à distância;
- dimensões relativas e escala no mundo;
- vista, orientação, pivô e áreas de contato;
- materiais, superfícies, cores e paleta;
- anatomia/estrutura e proporções;
- partes móveis, articulações, estados e variações;
- detalhes distintivos, desgaste, imperfeições e sinais de uso;
- o que deve existir, o que deve ser omitido e o que será adicionado em camadas futuras;
- relação visual com cenário, iluminação, outros assets e interface;
- requisitos de animação e consistência entre quadros/direções.

Para plantas, descrever estrutura, caule, folhas, nervuras, flores, pétalas, curvatura, distribuição, crescimento, maturação e variações. Para objetos, descrever geometria, junções, materiais, mecanismos, encaixes, desgaste, escala e leitura funcional. Adaptar o checklist à classe do asset; não preencher detalhes irrelevantes artificialmente.

### 3.2 Entrevista

Faça perguntas em rodadas curtas, no máximo quatro perguntas por rodada. Pergunte somente o que realmente falta para distinguir o design. Aceite respostas livres, imagens de referência e decisões parciais. Não invente idade, aparência, história, função ou mecânica.

Quando o usuário disser que dará mais detalhes depois, registre o que já aprovou e deixe os campos restantes como pendentes. Não os complete por suposição.

### 3.3 Documento diretor

Antes de renderizar, produza um documento de direção do asset com:
- resumo visual;
- descrição minuciosa por região/parte;
- proporções, silhueta e vistas;
- paleta e rampas de materiais;
- camadas e ordem de composição;
- peças removíveis/equipáveis;
- lista de inclusões e exclusões;
- animações/poses;
- critérios objetivos de qualidade;
- questões em aberto e decisões ainda não aprovadas.

A especificação executável (YAML/JSON/código) deve derivar desse documento, não substituí-lo.

### 3.4 Aprovação e geração

1. Mostre ao usuário a síntese do design e as decisões pendentes.
2. Solicite aprovação antes de gravar uma especificação definitiva ou iniciar uma geração que cristalize escolhas visuais.
3. Gere primeiro um protótipo de baixa abrangência: pose base, silhueta ou folha de direções.
4. Inspecione o resultado em escala nativa e escala de jogo; confira cortes, transparência, pivô, proporções, legibilidade e consistência.
5. Compare com o documento diretor. Registre divergências e corrija a especificação.
6. Só depois produza animações completas, variações e atlas final.
7. Artefato gerado pela ferramenta não significa asset aprovado. A aprovação visual do usuário é um gate separado.

## 4. Camadas e modularidade

Sempre que um asset precisar receber variações futuras, planeje camadas independentes desde a base. Para personagens, avaliar separação de corpo/base, roupa, armadura, capacete, acessórios, itens de mão, efeitos e sombras, com pivôs e oclusão consistentes. Não desenhar armadura ou acessórios diretamente no corpo-base quando deverão ser equipáveis/removíveis.

Não obrigue todo asset a ser 3D. O jogo continua sendo 2D pixel art HD. Ferramentas de modelagem/render 3D podem ser usadas para produzir sprites 2D, mas a saída deve ser julgada pelo resultado 2D e pela coerência com o cenário. Compartilhe câmera, densidade de pixels, iluminação, paleta e escala entre personagens e cenário.

## 5. Implementação de código

1. Implemente uma subtarefa por vez.
2. Prefira módulos pequenos, contratos claros e dependências explícitas.
3. Não reutilize legado só por existir; avalie isolamento, qualidade, compatibilidade e custo.
4. Não antecipe sistemas de planos futuros.
5. Não invente regras de gameplay, catálogo, quantidades, receitas ou conteúdo fora do GDD.
6. Não apague ou migre dados sem plano seguro e aprovação quando necessário.
7. Não misture alterações não relacionadas no mesmo commit.

## 6. Validação

Para cada subtarefa:
- escreva/atualize testes relevantes;
- execute typecheck, testes unitários, build e E2E aplicáveis;
- teste comportamento real e persistência, não apenas presença de UI;
- acompanhe workflows até conclusão;
- em falha, obtenha logs, identifique causa, corrija e repita;
- não declare sucesso sem evidência observável.

Para arte:
- validar a spec com a ferramenta real;
- gerar previews e exports;
- inspecionar imagens reais;
- verificar atlas, metadados, pivôs, transparência, dimensões e animações;
- obter aprovação visual antes de integrar.

## 7. Checklist e commits

- Mantenha `docs/PLANO-*.md` e `docs/TAREFA-ATIVA.md` atualizados.
- Marque [x] somente com evidência e critério de aceite satisfeito.
- Use [~] para trabalho em andamento ou aguardando revisão.
- Registre decisões e evidências no documento apropriado.
- Faça commits pequenos, com mensagens que indiquem o escopo.
- Nunca force push nem altere `main` sem autorização explícita.

## 8. Comunicação

Antes de agir, apresente o plano quando a tarefa tiver múltiplas subtarefas ou decisões relevantes. Se faltar uma decisão essencial, faça uma pergunta direta. Não sobrecarregue o usuário com formulários. Explique claramente o que está aprovado, o que é proposta, o que falta decidir e o que foi efetivamente testado.
