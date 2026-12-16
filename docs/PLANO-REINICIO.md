> **REINÍCIO GLOBAL — 16/12/2026:** Plano suspenso pela decisão de criar a engine própria em Rust (novo Plano 0). Checklists reiniciados como não iniciados. Conteúdo preservado como histórico/referência; nenhuma entrega anterior conta como concluída na nova execução. Não executar até replanejamento sob a nova numeração.

# Plano de reinício — Aposentadoria Armada

**Branch de reconstrução:** `refatoramento`  
**Base preservada:** `main` (não será apagada nem sobrescrita durante a reconstrução)  
**Fonte de verdade de design:** `docs/GDD-APOSENTADORIA-ARMADA.md` e documentos complementares  
**Direção visual:** pixel art HD original, atmosfera rural acolhedora inspirada em Stardew Valley, com personagens maiores e mais detalhados conforme o GDD.

## Objetivo

Reconstruir o jogo de forma incremental, com arquitetura limpa e sistemas realmente jogáveis. A implementação antiga serve como referência para auditoria, não como obrigação de reaproveitamento. Nenhum sistema será considerado pronto apenas por existir visualmente, por compilar ou por exibir uma mensagem.

A branch `main` permanece intacta. A reconstrução acontece em `refatoramento`; só depois de validação completa será proposta integração.

## Regras de produção

1. **Planejar antes de implementar:** ao iniciar uma tarefa principal, criar seu plano de subtarefas, dependências, arquivos previstos e critérios de aceite.
2. **Escopo fechado:** trabalhar em uma tarefa principal por vez. Não iniciar a próxima enquanto a atual não passar nos critérios.
3. **Subtarefas verificáveis:** cada subtarefa precisa produzir um resultado observável e testável.
4. **Integração real:** UI, regras, dados, inventário, economia e salvamento devem funcionar conectados; não aceitar protótipos isolados como sistema concluído.
5. **Testar além do build:** typecheck/build são necessários, mas também testar o comportamento do jogo e persistência.
6. **Status honesto:** `[ ]` não iniciado; `[ ]` em andamento ou parcialmente validado; `[ ]` concluído com evidências.
7. **Registrar evidências:** atualizar este plano e o changelog somente após concluir e validar a tarefa.
8. **Arte própria:** cada objeto/entidade importante terá sprite ou conjunto de sprites próprio, coerente com sua identidade. Formas geométricas podem ser usadas apenas em testes técnicos temporários, nunca como entrega visual final.
9. **Prioridade de produção:** primeiro garantir mecanismos corretos e conectados; quando viável, criar a arte final junto do mecanismo. A qualidade visual nunca será declarada pronta por usar placeholder.
10. **Compatibilidade:** PC e mobile via navegador, com controles e interfaces apropriados para toque.

## Etapas principais

As etapas abaixo são o mapa macro. **As subtarefas serão definidas somente quando cada etapa for iniciada**, após estudar suas dependências e o estado real do projeto.

| Status | Etapa principal | Resultado esperado |
|---|---|---|
| [ ] | 0. Reconstrução e fundação técnica | Auditoria, arquitetura limpa, inicialização estável, escala/viewport, input PC/mobile, cenas e testes-base. |
| [ ] | 1. Núcleo de jogo e salvamento | Estado central, relógio, calendário, slots, autosave, backup, importação/exportação e migração segura. |
| [ ] | 2. Personagem, mundo e interface | Movimento, colisão, interação contextual, câmera, HUD, barra rápida, inventário e navegação por toque. |
| [ ] | 3. Casa, bancada e fabricação | Casa funcional, bancada real, receitas/projetos, grade 3×3, validação/consumo de ingredientes, produção e persistência. |
| [ ] | 4. Cozinha e alimentação | Fogão e utensílios, receitas, preparo, consumo, efeitos, qualidade e integração com tempo/inventário. |
| [ ] | 5. Agricultura e vida rural | Solo, ferramentas, sementes, água, estações, clima, crescimento, colheita, flores, qualidade de vida e caixa de remessa. |
| [ ] | 6. Construção, casa modular e aprendizado | Construções, módulos da residência, projetos, disciplinas, prática, observação, professores, contratação e delegação. |
| [ ] | 7. Animais e produção | Instalações, bem-estar, alimentação, água, higiene, vínculo, produção, reprodução e mutações controladas. |
| [ ] | 8. Exploração e combate em tempo real | Regiões artesanais, coleta, bestiário, ferramentas de extração, monstros comuns, combate e progressão de exploração. |
| [ ] | 9. Domesticação e companheiros | Descoberta, observação, confiança, habitat, acolhimento, atribuições, descanso e companheiro ativo. |
| [ ] | 10. Espíritos e pactos | Encontros ambientais, missões, reciprocidade, rituais, santuários, bênçãos limitadas e sinergias. |
| [ ] | 11. Economia e comunidade | Lojas, catálogo de encomendas, materiais compráveis, preços, contratos, NPCs, rotinas, amizade e serviços. |
| [ ] | 12. Caminhonete e mobilidade | Veículo persistente, manutenção, melhorias, carga, rotas de acesso e transporte regional. |
| [ ] | 13. Defesa viva da fazenda | Alertas, invasões, IA, perímetro, módulos, plantas, criaturas, espíritos, reparos e consequências recuperáveis. |
| [ ] | 14. Combate especial e campanha | Batalhas por turnos, chefes, animações próprias, padrões, fases, recuperação do herói e atos narrativos. |
| [ ] | 15. Conteúdo, arte e acabamento | Escala de conteúdo do GDD, sprites/animações originais, áudio, acessibilidade, desempenho, PWA e offline. |

## Critério geral para marcar uma etapa como concluída

- Todos os critérios específicos definidos no plano da tarefa foram cumpridos.
- O fluxo completo funciona dentro do jogo, não apenas em demonstração isolada.
- Dados e estados relevantes persistem após salvar, fechar e carregar.
- Typecheck, build e testes automatizados passam.
- Teste funcional manual ou automatizado foi executado; limitações são registradas.
- Interface responde em desktop e mobile.
- Arte final prevista para a etapa foi entregue ou existe uma justificativa explícita aprovada para adiá-la.
- Changelog contém arquivos, evidências, testes e commit.

## Escopo visual

- Pixel art HD original; atmosfera campestre, cores naturais, leitura clara e iluminação acolhedora.
- Tiles de referência de 32×32; protagonista e NPCs maiores (faixas de 48×64 a 64×80 como ponto de partida, ajustáveis em teste).
- Objetos interativos, estações, ferramentas, plantas, animais e criaturas com identidade visual individual.
- Spritesheets separados por personagem/objeto/entidade quando houver animação; atlas organizado por categoria, sem reaproveitar o mesmo desenho para objetos diferentes.
- Animações necessárias são definidas pela função: idle, movimento, interação/uso, dano/estado e transições pertinentes.
- A referência a Stardew Valley é de atmosfera e linguagem visual; os desenhos serão originais, não cópias de assets do jogo.

## Ordem de trabalho

A ordem real é a tabela acima. A Etapa 0 está concluída. A Etapa 1 (núcleo de jogo e salvamento) foi iniciada pelo Plano 1; seu checklist está em [PLANO-1.md](PLANO-1.md) e o acompanhamento em [TAREFA-ATIVA.md](TAREFA-ATIVA.md). A divergência com ROADMAP-MESTRA permanece registrada e não autoriza mudar o escopo sem decisão do usuário.
