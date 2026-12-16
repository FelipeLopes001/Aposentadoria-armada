# Status de implementação — Aposentadoria Armada

Este documento acompanha a implementação sem substituir o GDD. O GDD e os documentos complementares continuam sendo a fonte de verdade do design.

## Base técnica

- [x] Phaser + TypeScript + Vite.
- [x] Cena da fazenda e HUD responsivo.
- [x] Movimento por teclado e toque.
- [x] Colisões básicas de perímetro, árvores, casa e objetos.
- [x] Salvamento versão 2, migração do save anterior, backup automático e exportação/importação via serviço.
- [ ] Interface de seleção de slots e botões visíveis para exportar/importar.
- [ ] PWA/offline e IndexedDB (o save atual ainda usa localStorage).

## Mecânicas com implementação inicial

- [x] Entrada e saída da casa com interação contextual.
- [x] Descanso, recuperação básica e avanço do dia.
- [x] Plantio, irrigação, crescimento diário e colheita de nabo.
- [x] Inventário básico persistente.
- [x] Catálogo inicial: sementes, madeira, pedra, combustível; venda de nabo.
- [x] Fabricação inicial de tábuas.
- [x] Caminhonete: entrar, dirigir na fazenda, estacionar e consumir combustível.
- [x] Floresta inicial conectada pela porteira.
- [x] Coleta inicial de madeira, pedra e ervas.
- [x] Combate em tempo real contra um slime de protótipo.

## Mecânicas ainda não implementadas e que não podem ser consideradas concluídas

- [ ] Sistema completo de 4 estações, clima e efeitos sazonais.
- [ ] Variedade de cultivos, fertilizantes, qualidade, estufas e mutações estáveis.
- [ ] Construção modular da casa em seis estágios e construção de instalações.
- [ ] Crafting completo, receitas, livro de projetos e estações especializadas.
- [ ] Culinária completa, forno, caldeirão, panela e frigideira com receitas.
- [ ] Animais domésticos, produção, reprodução, bem-estar e mutações.
- [ ] Domesticação por descoberta, observação, confiança, habitat e vínculo.
- [ ] Atribuição de tarefas, descanso e companheiro ativo de criaturas.
- [ ] Espíritos naturais, missões ambientais, pactos, santuários e bênçãos.
- [ ] Sistema de habilidades completo: conhecimento, proficiência, condição, prática, observação, professores e delegação.
- [ ] NPCs com rotinas, relacionamento, lojas físicas, aulas e serviços.
- [ ] Economia avançada: fornecedores, encomendas raras, frete, prazos, contratos, demanda e reputação.
- [ ] Caminhonete com oficina, manutenção, motor, suspensão, pneus, carga, iluminação e reboque.
- [ ] Combate especial por turnos, chefes, fases, análise, técnicas, defesa e recuo.
- [ ] Recuperação de longo prazo, energia e qualidade de vida.
- [ ] Defesa viva: invasões anunciadas, rotas, alvos, barreiras, plantas, criaturas, espíritos, reparos e perdas recuperáveis.
- [ ] Regiões adicionais: vila, minas, pântano, montanhas e ruínas.
- [ ] Metas de conteúdo: 100 mobs e 400 plantas completos, com comportamento, habitats, ciclos e dados validados.
- [ ] Animações finais, áudio, acessibilidade, opções de desempenho e polimento mobile.

## Critérios de validação

Uma mecânica só passa a concluída quando:
1. Possui fluxo jogável e interface de uso.
2. Respeita as regras do GDD e se conecta aos sistemas dependentes.
3. Persiste corretamente após salvar, fechar e recarregar.
4. Possui tratamento de estados inválidos e ações impossíveis.
5. Passa por validação automatizada e teste de jogo em desktop e toque, quando aplicável.

A compilação TypeScript e o build de produção não substituem testes de gameplay no navegador.
