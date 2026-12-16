# Tarefa ativa — Etapa 0: reconstrução e fundação técnica

**Status:** [~] execução iniciada
**Branch:** refatoramento
**Regra:** não iniciar a Etapa 1 até todos os critérios desta tarefa serem atendidos.

## Objetivo da tarefa
Entender o estado real do repositório e preparar uma base técnica limpa para reconstruir o jogo sem carregar decisões frágeis da implementação anterior. A auditoria não autoriza copiar automaticamente código antigo: cada módulo deve ser aprovado por responsabilidade, qualidade e compatibilidade com o GDD.

## Subtarefas desta etapa
| Status | Subtarefa | Entrega verificável |
|---|---|---|
| [x] | 0.1 Inventariar a estrutura atual | Mapa de diretórios, dependências, cenas, sistemas, assets e workflows; identificação inicial de acoplamentos. |
| [~] | 0.2 Auditar a fundação existente | Auditoria inicial de versões, scripts, configuração, cenas, input, persistência e acoplamentos registrada em ARQUITETURA-TECNICA.md; build e execução ainda precisam de confirmação. |
| [x] | 0.3 Definir arquitetura-alvo | Camadas, responsabilidades, direção de dependência, contratos, organização-alvo e sequência de adoção documentadas em ARQUITETURA-TECNICA.md. |
| [~] | 0.4 Definir padrão visual e pipeline de arte | Direção visual e referências de escala constam no GDD e plano de reinício; falta formalizar pipeline, nomenclatura e validação dos assets. |
| [ ] | 0.5 Definir base de testes | Testes unitários, integração, inicialização e navegador. |
| [ ] | 0.6 Reconstruir o bootstrap mínimo | Aplicação inicia, carrega cena-base, adapta viewport e mantém renderização estável em desktop/mobile. |
| [ ] | 0.7 Implementar input e ciclo de cena-base | Input desacoplado (teclado/toque), gerenciamento de cena e ciclo de atualização. |
| [ ] | 0.8 Validar e documentar a fundação | Typecheck, build, testes e execução real; atualizar arquitetura, changelog e roadmap com evidências. |

## Critérios de aceite
- [ ] O projeto inicia em ambiente limpo seguindo instruções documentadas.
- [ ] Não há dependência de código legado não auditado para iniciar.
- [ ] A estrutura separa regras, apresentação, dados e infraestrutura.
- [ ] Phaser, Vite e TypeScript têm versões/configuração coerentes e reproduzíveis.
- [ ] Resize, orientação e proporção de tela não quebram o canvas.
- [ ] Input possui interface comum para teclado e toque.
- [ ] Há testes automatizados para regras/configuração críticas e smoke test.
- [ ] Arte provisória está identificada como temporária.
- [ ] Typecheck, build e testes passam.
- [ ] Execução real foi verificada; se o ambiente não permitir, a etapa não será concluída.

## Registro de execução
- Inventário concluído: árvore do projeto, cenas, sistemas, dados, assets, configuração Android/Capacitor e workflows identificados.
- Auditoria inicial: identificados acoplamentos entre cenas, regras, UI e persistência; build e execução ainda não foram revalidados nesta branch.
- Arquitetura-alvo registrada em docs/ARQUITETURA-TECNICA.md. Decisão: módulos internos em um único projeto Vite/TypeScript, com domínio independente do Phaser e persistência por contrato.
- Nenhuma funcionalidade de gameplay foi alterada nesta rodada. A Etapa 1 permanece bloqueada até a conclusão integral da Etapa 0.