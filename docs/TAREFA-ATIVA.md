# Tarefa ativa — Etapa 0: auditoria e reconstrução da fundação

**Status geral:** [~] auditoria e mapeamento concluídos; implementação da fundação aguardando aprovação técnica  
**Branch de trabalho:** `refatoramento`  
**Branch preservada:** `main`  
**Autoridade de funcionamento:** GDD e documentos complementares  
**Regra de bloqueio:** nenhuma etapa de gameplay posterior começa antes do aceite integral desta Etapa 0.

## Objetivo

Determinar, com evidências, o que existe de fato no repositório, o que é código executável, o que é protótipo/legado, o que pode ser reaproveitado e quais decisões técnicas ainda precisam ser tomadas pelo usuário. Depois das decisões, preparar uma fundação mínima que respeite o GDD e seja verificável em navegador desktop e mobile.

Esta etapa não implementa sistemas de gameplay das etapas posteriores. A existência de código, telas, dados ou uma compilação bem-sucedida não prova que uma mecânica esteja funcional ou que a fundação esteja aprovada.

## Constatação inicial do repositório

A inspeção da branch `refatoramento` encontrou:
- Projeto web existente com `package.json`, `package-lock.json`, `index.html`, Vite e TypeScript.
- Código-fonte em `src/`, incluindo `main.ts`, cenas Phaser (`BootScene`, `FarmScene`, `HouseInteriorScene`, `ForestScene`), dados, sistemas e mapa.
- Projeto Android/Capacitor em `android/`.
- Asset em `public/assets/farm-atlas.svg`.
- Workflows de build e GitHub Pages em `.github/workflows/`.
- A cena `FarmScene` concentra renderização, input, HUD, mundo e estado de jogo; outras cenas também contêm responsabilidades de interface e regras.
- A arquitetura técnica existente está identificada como proposta. Nenhuma decisão arquitetural ali será tratada como aprovada sem confirmação do usuário.
- Na execução GitHub Actions do commit `3648e5e6fffe049d294435f8e81b4f7e565151c2`, as etapas de instalação, typecheck, build web e upload do artefato passaram; a etapa separada de deploy do Pages falhou. Isso comprova que há algo compilável, mas não comprova execução correta nem conclusão do jogo.

## Plano de subtarefas

| Status | ID | Subtarefa | Entrega verificável |
|---|---|---|---|
| [x] | 0.1 | Inventariar a branch atual | Árvore de arquivos, stack declarada, cenas, sistemas, assets, workflows e projeto Android identificados. |
| [x] | 0.2 | Auditar o código existente por responsabilidade | Auditoria estática documentada em `docs/AUDITORIA-ETAPA-0.md`, com evidências por arquivo, responsabilidades, acoplamentos, persistência, input e ciclo de cenas. |
| [x] | 0.3 | Mapear o GDD para a fundação | Requisitos de plataforma, cenas, mapa/colisão, viewport, input e persistência-base extraídos do GDD e registrados em `docs/AUDITORIA-ETAPA-0.md`; limites de save precisam de alinhamento. |
| [x] | 0.4 | Classificar o legado | Classificação por arquivo registrada em `docs/AUDITORIA-ETAPA-0.md`. Nenhum arquivo foi apagado; nenhum foi considerado seguramente descartável. |
| [ ] | 0.5 | Registrar decisões técnicas pendentes | Perguntas objetivas ao usuário sobre escolhas que o GDD não determina. Não escolher framework de testes, estratégia de arquitetura, versões, bibliotecas ou padrões por conta própria. |
| [ ] | 0.6 | Consolidar a arquitetura aprovada | Atualizar a documentação somente depois das decisões do usuário; registrar módulos, responsabilidades, dependências e limites aprovados. |
| [ ] | 0.7 | Definir e criar a base de testes aprovada | Plano de testes e configuração correspondente às ferramentas autorizadas; testes mínimos para inicialização, ciclo de cena e contratos aprovados. |
| [ ] | 0.8 | Preparar a inicialização mínima | Aplicação inicializa sem depender de sistemas de gameplay não aprovados; cena-base e carregamento documentados. |
| [ ] | 0.9 | Preparar viewport e entrada | Resize/orientação e entrada PC/toque validados conforme decisões aprovadas e requisitos do GDD. |
| [ ] | 0.10 | Validar a fundação e registrar evidências | Execução real, testes, typecheck/build quando aplicáveis, inspeção desktop/mobile e relatório final. |

## Ordem e dependências

1. [x] Concluídos: auditoria de código (0.2), mapeamento do GDD (0.3) e classificação do legado (0.4).
2. [x] Concluído: classificação do legado (0.4), sem remover ou substituir arquivos.
3. [~] Apresentadas as decisões técnicas em `docs/AUDITORIA-ETAPA-0.md`; implementação dependente aguarda aprovação do usuário.
4. Consolidar apenas as decisões aprovadas (0.6).
5. Configurar testes e inicialização com base nas decisões aprovadas (0.7 e 0.8).
6. Validar viewport e input (0.9).
7. Executar os testes de aceite e registrar evidências (0.10).

Uma subtarefa não será marcada como concluída apenas porque seus arquivos foram criados ou porque o projeto compilou.

## Limites explícitos

- Não implementar crafting, agricultura, cozinha, inventário completo, economia, combate ou qualquer sistema de etapas posteriores nesta Etapa 0.
- Não inventar regras de jogo para preencher lacunas do GDD.
- Não escolher nem trocar tecnologias sem decisão do usuário.
- Não apagar o código antigo antes da auditoria e da autorização correspondente.
- Não alterar a branch `main`.
- Não considerar o sucesso do build como prova de que o jogo funciona.
- Não considerar a falha de deploy do GitHub Pages como falha de compilação: são etapas diferentes.
- A liberdade criativa do assistente limita-se a conteúdo visual/artístico permitido pelo usuário; não inclui decisões técnicas ou de funcionamento.

## Critérios de aceite da Etapa 0

- [ ] Inventário e auditoria completos, com evidências e classificação do legado.
- [ ] Requisitos da fundação extraídos do GDD sem acrescentar comportamento.
- [ ] Todas as decisões técnicas necessárias foram apresentadas e aprovadas pelo usuário.
- [ ] Arquitetura documentada corresponde somente às decisões aprovadas.
- [ ] Inicialização mínima funciona sem depender de mecânicas incompletas.
- [ ] Ciclo de vida de cena, resize, orientação e entrada PC/toque funcionam conforme especificação aprovada.
- [ ] Testes automatizados aprovados cobrem os contratos e fluxos da fundação.
- [ ] Execução real em navegador foi verificada; desktop e mobile foram testados ou limitações foram explicitamente registradas e aceitas.
- [ ] Typecheck e build de produção passam quando aplicáveis à configuração aprovada.
- [ ] Changelog contém arquivos alterados, comandos/testes, evidências e commit.
- [ ] Nenhuma mecânica das etapas seguintes foi antecipada.

## Registro desta revisão

- Replanejamento feito após nova inspeção da branch `refatoramento`.
- Auditoria detalhada e mapeamento do GDD concluídos e registrados em `docs/AUDITORIA-ETAPA-0.md` (commit `0e1a08a1046e92af91a5e94b442414880c237424`).
- Legado classificado sem exclusões; código de gameplay, dependências e workflows não foram alterados.
- Implementação técnica permanece bloqueada até aprovação das decisões descritas na auditoria.
- Confirmado que existe código web compilável; a compilação aprovada no CI não equivale a uma fundação validada nem a um jogo completo.
- A auditoria anterior é considerada preliminar: será aprofundada antes de qualquer refatoração ou remoção.
- A arquitetura registrada anteriormente permanece proposta e depende de aprovação do usuário.
- Próxima ação: concluir 0.2 e 0.3, sem iniciar implementação técnica que dependa de decisões pendentes.
