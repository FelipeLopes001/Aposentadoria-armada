# Aposentadoria Armada — Lista-mestra de desenvolvimento

> Esta lista deriva do GDD v1.0 e dos documentos complementares. Ela organiza o trabalho; não altera nem substitui as regras de design originais.

**Regra de conclusão:** uma tarefa só recebe `[x]` depois de implementação funcional, integração com os sistemas dependentes, persistência, tratamento de erros/estados inválidos, typecheck/build e teste jogável. Um sprite, placeholder, estrutura de dados ou mensagem de texto não conta como mecânica concluída.

**Legenda:** `[ ]` não iniciada · `[~]` implementação parcial/em validação · `[x]` concluída e validada.

## Fase 0 — Auditoria, arquitetura e integridade
- [~] Auditar a fundação atual e identificar placeholders, dados não persistidos e interações falsas.
- [~] Corrigir salvamento: FarmScene agora preserva inventário e dinheiro em vez de sobrescrever valores fixos; migração IndexedDB e validação de todos os sistemas pendentes.
- [ ] Migrar salvamento para IndexedDB, manter migração e recuperação de saves antigos.
- [ ] Múltiplos slots, autosave confiável, backup, exportação/importação e indicação do último salvamento.
- [ ] Testes automatizados de regras centrais, migração, inventário, receitas, economia e tempo.
- [ ] Padronizar interações contextuais, navegação, pausa de relógio em menus e controles desktop/toque.
- [ ] Corrigir colisões, transições entre cenas, posição de retorno e bloqueios de movimento.
- [ ] Definir catálogo único de itens/IDs, raridades, pilhas, qualidade e fontes de compra.
- [ ] Validar que todo material recorrente de receita/construção tenha uma fonte de compra.

## Fase 1 — Casa funcional, fabricação e culinária (PRÓXIMA ETAPA)
- [~] Casa inicial com interior legível, colisões, portas e pontos de interação reais (estações adicionadas; teste jogável pendente).
- [ ] Cama: dormir, avançar o tempo corretamente, recuperar saúde/vigor e processar o novo dia uma única vez.
- [~] Livro na cabeceira: consultar receitas e projetos iniciais; descobertas/técnicas/requisitos dinâmicos ainda pendentes.
- [~] Bancada de crafting visível e interativa, com receitas iniciais; teste de uso/persistência pendente.
- [~] Interface de crafting com grade 3×3, receitas conhecidas, materiais necessários, resultado e ação fabricar; quantidade/preview completo pendentes.
- [~] Receitas iniciais de fabricação: tábua, peça de cerca e baú; ferramenta simples e validação de uso/colocação pendentes.
- [~] Validação de materiais e consumo somente após validação; integração de proficiência ainda pendente.
- [~] Itens fabricados entram no inventário e são salvos; uso/colocação no mundo e teste após recarregar pendentes.
- [~] Fogão funcional e visualmente identificável, com painel de receitas inicial; teste jogável pendente.
- [ ] Interface de cozinha com caldeirão/panela/frigideira como utensílios/estações conforme desbloqueios.
- [~] Receitas culinárias iniciais, ingredientes e resultados implementados; tempo/qualidade ainda pendentes.
- [~] Comida pode ser consumida e recupera saúde/vigor; bônus temporários e teste de pausa do relógio pendentes.
- [ ] Forno como melhoria futura da cozinha.
- [~] Cozinha e crafting acessíveis por interação/toque e tecla E; teste em dispositivos reais pendente.
- [ ] Teste completo: entrar → usar livro → fabricar → cozinhar → consumir → dormir → sair → recarregar.

## Fase 2 — Loop de vida rural e agricultura
- [~] Preparar solo, regar, plantar e colher um cultivo de protótipo.
- [ ] Relógio dia/noite completo, calendário, quatro estações e clima (sol, chuva, vento, tempestade).
- [ ] Chuva substitui rega; água, crescimento, maturação e colheita coerentes por dia/estação.
- [ ] Catálogo de cultivos com pelo menos 25 plantas/cultivos/flores de escopo inicial.
- [ ] Sementes, mudas, fertilizantes, qualidade de solo, rendimento e qualidade da colheita.
- [ ] Rebrota, ciclos, árvores frutíferas, pomar, jardim, estufa e irrigadores.
- [ ] Flores, polinizadores, abelhas e sinergias ecológicas.
- [ ] Plantas mágicas e mutações por miasma/excesso de energia; pesquisa e estabilização sem perda irreversível não consentida.
- [ ] Qualidade de vida 0–100: conforto, paisagismo, natureza, alimentação, segurança, convivência e lazer.
- [ ] Interface de inventário completa: categorias, busca, filtros, favoritos, comparação, pilhas e baús.
- [ ] Loja física inicial, caixa de remessa, compra e venda de produtos com preço/qualidade.

## Fase 3 — Construção, casa e aprendizado
- [ ] Construção modular da residência em seis estágios: cabana, casa simples, casa de campo, ampliada, superior e mansão rural.
- [ ] Módulos: cozinha, oficina, biblioteca, adega, sala de troféus, jardim de inverno, quarto de hóspedes e varanda.
- [ ] Construção de cercas, portões, depósitos, oficina, curral, galinheiro, estufa e instalações.
- [ ] Projetos de construção e fabricação com requisitos, materiais, tempo, qualidade e custo.
- [ ] Onze disciplinas: agricultura, manejo animal, construção, fabricação, culinária, coleta/exploração, mineração/extração, combate, botânica/magia natural, comércio/gestão e mecânica.
- [ ] Separação entre conhecimento, proficiência e condição física/mágica.
- [ ] XP por prática e marcos de nível 0–10 sem repetição excessiva.
- [ ] Observação de profissionais e aprendizado parcial; passiva Aprendiz Atento.
- [ ] Professores, aulas, cursos, demonstrações e livros/manuais.
- [ ] Delegação de obras/serviços com orçamento, materiais, prazo e qualidade prevista.
- [ ] Alternativas claras: aprender, contratar ou executar com resultado/risco informado.
- [ ] Quarenta ou mais projetos de fabricação/construção, com receitas conhecidas e desbloqueios.

## Fase 4 — Animais domésticos e produção
- [ ] Instalações e habitats adequados, capacidade e manutenção.
- [ ] Alimentação, água, higiene, abrigo, interação, saúde, felicidade e descanso.
- [ ] Produção de ovos, leite, lã, mel e recursos; qualidade e ciclos.
- [ ] Reprodução e herança simples de características.
- [ ] Cinco ou mais famílias de animais no escopo inicial.
- [ ] Variantes mutantes (ex.: Galinha Solar, Vaca Cristalina, Ovelha Nebulosa, Pato Aquático, Cabra Rochosa).
- [ ] Miasma/energia, pesquisa botânica, mutações estáveis e comunicação de riscos.
- [ ] Quadro de manejo e persistência de todos os estados.

## Fase 5 — Exploração, monstros e criaturas
- [~] Cena protótipo da floresta, coleta básica e combate simples contra um slime.
- [ ] Mapas artesanais de exploração, caminhos, clareiras, rios, cavernas, ruínas e habitats.
- [ ] Pontos de coleta variáveis por dia/estação/horário/progresso; sinais ambientais e segredos.
- [ ] Ferramentas de extração com uso real: machado, picareta e coleta contextual.
- [ ] Combate em tempo real completo: combos, esquiva, bloqueio, habilidades, itens, dano, vida, estados e IA.
- [ ] Bestiário e descoberta/observação de espécies.
- [ ] Ciclo de domesticação: descoberta, observação, aproximação, oferta, confiança, habitat, acolhimento e vínculo.
- [ ] Habitats, necessidades, personalidade, especialidades, cansaço, ferimentos e descanso.
- [ ] Quadro de atribuições: casa/fazenda/companheiro/descanso; impedir trabalho e expedição simultâneos.
- [ ] Companheiro ativo e suporte em combate especial.
- [ ] Oito ou mais monstros domesticáveis no escopo inicial.
- [ ] Criaturas não morrem permanentemente por falhas comuns; recuperação após invasões.

## Fase 6 — Espíritos naturais e pactos
- [ ] Sinais de presença, locais naturais e descoberta de espíritos.
- [ ] Missões ambientais e resolução de desequilíbrios.
- [ ] Ritual de pacto por reciprocidade; espíritos não são capturados nem mão de obra gratuita.
- [ ] Santuários e locais compatíveis; influência de alcance limitado.
- [ ] Cinco espíritos principais: Água, Terra, Vento, Fogo e Natureza.
- [ ] Cinco afinidades avançadas planejadas: Raio, Gelo, Luz, Sombra e Cristal.
- [ ] Bênçãos passivas e habilidades situacionais, limites de pactos ativos.
- [ ] Sinergias legíveis entre espíritos, cultivos, animais, criaturas e defesa.
- [ ] Registro de pactos e persistência.

## Fase 7 — Economia, cidade e comunidade
- [~] Catálogo provisório com compra de sementes/madeira/pedra/combustível e venda de nabo.
- [ ] Catálogo de encomendas com busca, comparação, quantidade, raridade, fornecedor, frete e prazo.
- [ ] Todo material recorrente comprável; itens raros com fornecedor/licença/prazo, nunca drop obrigatório.
- [ ] Lojas físicas especializadas, estoque, horários, orçamento de compra e mercado dinâmico controlado.
- [ ] Preços por raridade, estação, demanda, evento, relacionamento e qualidade; proteção contra arbitragem.
- [ ] Caixa de remessa para venda em volume.
- [ ] Quadro de encomendas e contratos recusáveis sem penalidade severa.
- [ ] Reputação, amizade, descontos e desbloqueio de projetos.
- [ ] NPCs com identidade, personalidade, rotinas, horários, relacionamentos e serviços.
- [ ] Seis a oito NPCs principais, professores, artesãos, comerciantes e antigos companheiros.
- [ ] Serviços: pedreiro, carpinteiro, mecânico, agricultor, cozinheiro, tratador e transportador.
- [ ] Funcionários e conselheiros opcionais; tarefas e custos transparentes.

## Fase 8 — Caminhonete e mobilidade
- [~] Entrar, dirigir dentro da fazenda, estacionar e consumir combustível (protótipo a validar).
- [ ] Corrigir colisões, saída/entrada, posição de estacionamento e persistência real do veículo.
- [ ] Oficina mecânica, diagnóstico, manutenção e reparo.
- [ ] Melhorias: motor, suspensão, pneus, capacidade de carga, iluminação, proteção, combustível, trailer e estética.
- [ ] Transporte de cargas, visitas à cidade e acesso a pontos apropriados das regiões.
- [ ] Trilhas estreitas continuam exploradas a pé.

## Fase 9 — Defesa viva da propriedade
- [ ] Avisos e preparação antes de invasões; frequência controlada.
- [ ] Rotas, objetivos, IA e seleção legível de alvos.
- [ ] Perímetro: cercas, muros, portões, sebes e barreiras.
- [ ] Módulos: runas, espinhos, alarmes, cristais, emissores, armadilhas de solo.
- [ ] Proteção da casa, celeiro, estábulo, estufa e oficina.
- [ ] Plantas mágicas defensivas: Girassol Balístico, Pimenta Explosiva, Planta Carnívora, Fruto Glacial e Trepadeira Espinhosa.
- [ ] Animais/monstros aliados e espíritos participam com aptidões e limites próprios.
- [ ] Jogador ataca, repara, aciona mecanismos, usa consumíveis e orienta companheiro.
- [ ] Três ou mais tipos de proteção em uma invasão funcional.
- [ ] Consequências recuperáveis; sem morte permanente ou destruição irreversível.

## Fase 10 — Combate especial e campanha
- [ ] Transição para combate por turnos contra chefes, raros e encontros narrativos.
- [ ] Arena, câmera, entrada, idle, ataque, técnica, dano, bloqueio, esquiva e vitória/derrota.
- [ ] Comandos: Golpear, Técnicas, Mochila, Defender, Analisar e Recuar quando permitido.
- [ ] Padrões, fases, telegráficos, efeitos e animações próprias dos chefes.
- [ ] Defesa preparada e companheiro influenciam suporte sem substituir o protagonista.
- [ ] Recuperação de longo prazo: saúde, vigor, mobilidade, condicionamento e energia.
- [ ] Atos narrativos I–III, cidade e antigos companheiros.
- [ ] Quatro ou mais chefes no escopo inicial; progressão não exige recuperar todo o poder.

## Fase 11 — Conteúdo, arte e acabamento
- [ ] 100 mobs completos com ID, raridade, habitat, comportamento, combate/utilidade, drops e balanceamento.
- [ ] 400 plantas completas (árvores, flores, cultivos, arbustos, cogumelos e espécies mágicas) com estação, ciclo, uso e dados.
- [ ] Raridades: comum, incomum, raro, épico, lendário e mítico.
- [ ] Passivas com gatilho, efeito e descrição explícitos.
- [ ] Infusão mágica com elemento, catalisadores, proficiência, nível e estabilidade; preservar item-base.
- [ ] Pixel art HD original, sprites legíveis, animações de personagem/NPCs/mobs/chefes/ambiente.
- [ ] Música e efeitos para fazenda, floresta, cidade, clima, defesa e chefes.
- [ ] Acessibilidade, opções gráficas/partículas, desempenho em celulares médios e desktop.
- [ ] PWA instalável, Service Worker, cache e funcionamento offline.
- [ ] Testes de regressão de todos os loops, resolução/touch, estabilidade e recuperação de save.

## Regra de execução etapa por etapa

1. Escolher a próxima tarefa não concluída na ordem acima.
2. Antes de codificar, conferir o GDD e mapear dependências, arquivos e critérios de aceite.
3. Implementar somente o escopo da tarefa/etapa escolhida; não avançar para a próxima enquanto houver falhas.
4. Rodar typecheck, build e testes automatizados; corrigir todas as falhas.
5. Testar o fluxo real no navegador quando o ambiente permitir. Se não for possível, registrar explicitamente a limitação e não marcar como concluído.
6. Atualizar esta lista no mesmo commit de conclusão, marcando `[x]` somente com evidência.
7. Registrar resumo, arquivos, testes e limitações em `docs/CHANGELOG-IMPLEMENTACAO.md`.
8. Só então iniciar a etapa seguinte.

**Primeira entrega em andamento:** Fase 1 — tornar bancada de crafting, livro de projetos e fogão/cozinha realmente funcionais. A mesa decorativa e mensagens de placeholder atuais não satisfazem o GDD.
