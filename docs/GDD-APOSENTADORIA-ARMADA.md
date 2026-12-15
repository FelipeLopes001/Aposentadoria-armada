# Aposentadoria Armada — Game Design Document

**Versão:** 1.0  
**Data:** 15 de dezembro de 2026  
**Plataformas:** PC e mobile via navegador HTML5  
**Formato:** single-player, 2D, pixel art HD  
**Estado:** documento-base para produção; números e balanceamento serão validados em protótipos.

> Depois de derrotar o Rei Demônio, o maior herói do mundo só quer cuidar da fazenda.

## 1. Visão geral

*Aposentadoria Armada* é um RPG de vida rural e fantasia sobre um herói lendário que venceu o Rei Demônio, mas sofreu ferimentos graves e precisou se aposentar. Ele compra uma propriedade rural e herda do pai falecido uma caminhonete antiga. Agora precisa aprender a cuidar de uma fazenda, construir, cozinhar, negociar, criar animais e fazer amizades, enquanto descobre uma região repleta de monstros, miasma, mutações e espíritos naturais.

A experiência combina:
- Simulação de fazenda, construção, decoração e qualidade de vida.
- Exploração de florestas, minas, ruínas e regiões especiais.
- Combate em tempo real contra monstros comuns.
- Combates especiais por turnos contra chefes e criaturas raras.
- Defesa da propriedade em tempo real, com lógica de Tower Defense reinterpretada como defesa viva.
- Habilidades, professores, contratação de profissionais, comércio, criaturas e pactos espirituais.

O jogador pode escolher como gastar seu tempo: produzir, comprar, explorar, aprender, contratar ou delegar. Nenhuma atividade deve ser a única forma viável de progredir.

## 2. Pilares de design

1. **Aposentadoria é o objetivo:** construir uma vida boa é tão importante quanto recuperar poder.
2. **Aprender ou delegar:** o protagonista não sabe administrar uma fazenda; aprende, contrata ou compra serviços.
3. **Sistemas conectados:** cultivos, cozinha, criaturas, espíritos, construção, economia e defesa alimentam uns aos outros.
4. **Exploração recompensadora:** a floresta revela recursos, flora, fauna, mutações, monstros e espíritos.
5. **Dois ritmos de combate:** encontros comuns rápidos; chefes cinematográficos por turnos; invasões estratégicas em tempo real.
6. **Liberdade econômica:** materiais, sementes, produtos prontos e serviços podem ser comprados, mesmo quando raros.
7. **Fazenda acolhedora:** fracassos são recuperáveis; invasões não destroem permanentemente a propriedade.

## 3. Protagonista e narrativa

### Passado

O protagonista era considerado o maior herói de sua geração. Derrotou o Rei Demônio, mas sofreu lesões graves que comprometeram seu vigor, mobilidade e capacidade de canalizar energia. Ele conserva experiência, memória muscular, leitura de inimigos e conhecimento tático; seu corpo ainda não consegue executar o que sua mente sabe.

### A nova vida

Ele compra uma fazenda que começa com uma cabana e um cercado simples. A caminhonete antiga herdada do pai falecido é um objeto emocional e uma ferramenta de gameplay: transporte de cargas, visitas à cidade, venda de produtos, viagens a acessos de regiões e melhorias mecânicas.

O herói sabe lutar, mas é iniciante em agricultura, alvenaria, carpintaria, manejo animal, culinária, comércio e gestão. Não deve começar sabendo construir os melhores muros ou cultivar com máxima eficiência.

### Recuperação

A recuperação depende de qualidade de vida, alimentação, sono, condicionamento, treinamento e domínio de energia. Qualidade de vida contribui, mas não substitui as outras variáveis. O jogador pode recuperar grande parte do potencial ou priorizar a aposentadoria tranquila; a história não deve exigir que ele volte a ser o guerreiro de antes.

### Estrutura narrativa sugerida

- **Ato I — Uma nova vida:** chegada, reparos, primeiros cultivos, cidade e floresta.
- **Ato II — A tranquilidade ameaçada:** miasma, mutações, pactos, antigos companheiros e invasões maiores.
- **Ato III — O passado alcança a fazenda:** origem das anomalias e ameaça regional que exige o uso de tudo o que foi construído.

## 4. Loop principal

### Loop diário

Acordar, consultar clima/calendário, cuidar ou delegar tarefas, plantar/colher, cuidar dos animais, cozinhar/construir, escolher uma atividade externa, negociar ou aprender, preparar defesas se houver aviso de ameaça e descansar.

O roteiro é livre; o jogador pode dedicar o dia inteiro à exploração, à construção ou à vida social.

### Loop sazonal e de longo prazo

Quatro estações alteram cultivos, clima, fauna, flora, eventos e oportunidades comerciais. Em longo prazo, o jogador amplia a casa, melhora a fazenda, aprende disciplinas, encontra criaturas, firma pactos, recupera o herói, restaura relações, melhora a caminhonete e enfrenta ameaças regionais.

## 5. Habilidades e aprendizado

O sistema separa três conceitos:
- **Conhecimento:** sabe como uma técnica ou receita funciona.
- **Proficiência:** consegue executar a atividade com qualidade e eficiência.
- **Condição física:** consegue sustentar esforço ou canalizar energia.

O combate é especial: o protagonista mantém conhecimento avançado, mas precisa recuperar sua capacidade física. As habilidades rurais começam no nível iniciante.

### Formas de aprender

1. **Prática:** executar atividades concede experiência na disciplina.
2. **Observação:** assistir a um profissional gera conhecimento parcial e pode revelar etapas ou técnicas.
3. **Professor:** contratar ou receber aulas acelera a aprendizagem, revela técnicas e pode desbloquear receitas/projetos.
4. **Delegação:** pagar um profissional para fazer o trabalho entrega o resultado, mas não concede automaticamente o conhecimento que seria obtido executando a tarefa.

### Disciplinas iniciais

| Disciplina | Abrangência |
|---|---|
| Agricultura | Solo, sementes, irrigação, adubação e colheita |
| Manejo animal | Alimentação, higiene, vínculo e reprodução |
| Construção | Carpintaria, alvenaria, cercas e estruturas |
| Fabricação | Bancada, ferramentas, componentes e reparos |
| Culinária | Técnicas, preparo, conservação e receitas |
| Coleta e exploração | Forrageamento, rastros e recursos naturais |
| Mineração e extração | Minérios, pedras, madeira e materiais |
| Combate | Armas, defesa, esquiva, técnicas e tática |
| Botânica e magia natural | Miasma, mutações, espíritos e pactos |
| Comércio e gestão | Compras, vendas, negociação e contratos |
| Mecânica | Caminhonete, manutenção e melhorias |

Proposta inicial de níveis de 0 a 10, do iniciante ao mestre. Os marcos liberam autonomia, eficiência, qualidade, técnicas e especializações. A progressão não deve exigir repetição excessiva.

### Professores e profissionais

NPCs podem ser professores, contratados, fornecedores, funcionários ou conselheiros. Um mesmo NPC pode acumular mais de um papel.

- Professor: oferece aula, curso ou demonstração.
- Contratado: executa uma obra ou serviço.
- Fornecedor: vende ferramentas, materiais ou produtos prontos.
- Funcionário: trabalha em uma instalação, quando o jogador decide manter alguém fixo.
- Conselheiro: auxilia em gestão, ameaça regional ou planejamento.

O jogador pode contratar um pedreiro para levantar um muro, fornecer os materiais e observar a execução. Uma passiva como **Aprendiz Atento** melhora o conhecimento obtido ao assistir e ajudar. A qualidade de uma obra depende da habilidade do executor, projeto conhecido, material, ferramenta e tempo.

Tarefas básicas devem continuar acessíveis sem especialização. Serviços avançados podem oferecer três caminhos claros: aprender, contratar ou executar com qualidade inferior/risco explicado.

## 6. Qualidade de vida e recuperação

Indicador de 0 a 100 que considera conforto residencial, paisagismo, natureza/ecologia, alimentação, segurança, convivência e lazer. Melhora o descanso e contribui para a recuperação, mas não substitui treinamento ou cuidados específicos.

A qualidade de vida deve ser flexível: não exigir uma estética específica, nem tornar móveis ou decoração obrigatórios para vencer. O protagonista deve poder desfrutar de uma aposentadoria satisfatória sem recuperar todos os poderes.

## 7. Fazenda e agricultura

A fazenda começa com cabana, cercado e espaço aberto. O jogador amplia áreas de cultivo, pomar, jardim, curral, galinheiro, estufa, oficina, depósito e espaços defensivos.

Cultivos possuem estação, tempo de maturação, água, qualidade do solo, adubação, rendimento e qualidade. Chuva pode substituir irrigação no dia. Irrigadores, estufas e ajudantes são melhorias futuras.

Flores e paisagismo melhoram a qualidade de vida, atraem polinizadores e podem ter sinergia com abelhas e espíritos.

### Cultivos mágicos

Miasma ou excesso de energia pode provocar mutações benéficas ou instáveis:
- **Girassol Balístico:** sementes energizadas que funcionam como pequenos projéteis/mísseis.
- **Pimenta Explosiva:** fruto que libera energia explosiva.
- **Fruto Glacial:** ingrediente e efeito de lentidão.
- **Cogumelo Luminescente:** iluminação e reagentes.
- **Planta Carnívora:** captura ou retarda criaturas pequenas.
- **Trepadeira Espinhosa:** controle de passagem e defesa.

Pesquisa botânica, laboratório, substratos e fertilizantes ajudam a identificar e estabilizar mutações. A instabilidade pode criar riscos comunicados, nunca destruir irreversivelmente uma linhagem sem escolha do jogador.

## 8. Animais, monstros e espíritos

### Animais domésticos

Galinhas, vacas, ovelhas, patos, abelhas e outras espécies produzem ovos, leite, lã, mel e recursos. Precisam de alimento, água, abrigo, higiene e interação. Bem-estar afeta produção.

### Animais mutantes

Exemplos: Galinha Solar, Vaca Cristalina, Ovelha Nebulosa, Pato Aquático e Cabra Rochosa. Mutações oferecem propriedades e produtos especiais; reprodução pode transmitir características sob regras simples.

### Monstros domesticáveis

A domesticação acontece por descoberta, observação, aproximação, oferta de alimentos/objetos, confiança e habitat compatível. Exemplos: Slime Verde (fertilizante), Pequeno Golem (transporte/mineração), Raposa Ígnea (calor/forja), Besouro Cristalino (extração), Lagarto Luminoso (luz) e Lobo Musgoso (patrulha/combate).

Criaturas têm especialidades, personalidade, cansaço e necessidade de descanso. Uma criatura não pode trabalhar na fazenda e acompanhar expedição simultaneamente. Derrotas comuns não causam morte permanente; companheiros podem ficar assustados ou feridos e precisam se recuperar.

### Espíritos e pactos

Espíritos são entidades naturais conscientes, não animais capturados. O protagonista conquista sua confiança e firma um pacto de reciprocidade; o espírito continua vivendo na natureza ou em um santuário.

Elementos iniciais: Água, Terra, Vento, Fogo e Natureza. Avançados: Raio, Gelo, Luz, Sombra e Cristal.

Exemplos: Água irriga uma área limitada; Terra melhora solo e revela minerais; Vento favorece polinização; Fogo auxilia forja/cozinha; Natureza favorece plantas e animais. O encontro envolve sinais ambientais, descobrir o local, resolver um problema natural e realizar um ritual.

Santuários (fonte, árvore especial, círculo de pedras, pequeno altar) ligam o pacto à fazenda. O jogador pode conhecer vários espíritos, mas terá espaços ativos limitados. Pactos não criam tarefas diárias punitivas.

## 9. Construção e casa

A residência evolui por seis estágios sugeridos: cabana, casa simples, casa de campo, casa ampliada, residência superior e mansão rural. Módulos incluem cozinha, oficina, biblioteca, adega, sala de troféus, jardim de inverno, quarto de hóspedes e varanda.

O livro de receitas/projetos fica na cabeceira da cama. A bancada de construção utiliza uma grade 3x3 para fabricar ferramentas, móveis, cercas, componentes e materiais. Estações especializadas incluem forja, bigorna, serraria, laboratório botânico e oficina mecânica.

A cozinha usa caldeirão, panela, frigideira e forno (melhoria). O jogador pode aprender receitas, comprá-las, descobri-las ou contratar alguém para cozinhar. Comida recupera energia/vida e oferece bônus temporários.

## 10. Defesa viva da fazenda

O Tower Defense será uma rede defensiva integrada à propriedade, não uma fileira de torres militares isoladas.

Defesas possíveis:
- Cercas, muros e portões reforçados.
- Runas de resistência, espinhos, alarmes e barreiras.
- Cristais, emissores elementais e armadilhas de raízes.
- Selos protetores na casa, celeiro e estufa.
- Plantas mágicas, animais compatíveis e monstros aliados.
- Bênçãos de espíritos e participação ativa do protagonista.

Invasões são anunciadas. Inimigos podem destruir barreiras, voar, escalar, atacar construções, procurar alimentos ou atingir habitats. O jogador ataca, repara, ativa mecanismos, usa itens e orienta seu companheiro.

Derrotas causam danos recuperáveis, perda temporária de produção ou animais assustados. Não causam morte permanente nem destruição irreversível.

## 11. Combate

Monstros comuns são enfrentados em tempo real no mapa, sem troca de tela. O jogador usa arma, sequência de golpes, esquiva, bloqueio, habilidades e itens.

Chefes, criaturas raras e encontros narrativos especiais iniciam batalha por turnos, com arena, câmera, efeitos, animações próprias, padrões de ataque e fases. Comandos: Golpear, Técnicas, Mochila, Defender, Analisar e Recuar quando permitido.

O herói mantém experiência e leitura de combate, mas recupera gradualmente vigor, mobilidade e controle de energia.

## 12. Economia e lojas inteligentes

O jogador pode vender tudo que colhe, coleta, fabrica ou produz com animais. Também pode comprar sementes, materiais, ingredientes, refeições, ferramentas, móveis, armas, componentes mágicos e produtos prontos.

**Todo material recorrente usado em uma receita ou construção deve ter uma via de compra.** A coleta é uma alternativa rentável e interessante, não uma obrigação. Materiais raros podem exigir fornecedores especializados, preço muito alto, licença ou prazo de entrega; não devem depender exclusivamente de drops aleatórios.

Um catálogo comercial de encomendas complementa os estoques físicos. O jogador pesquisa itens, compara preço, quantidade, frete e prazo. Lojas físicas têm especialidades e horários; encomendas e remessas reduzem deslocamentos.

Preços podem variar moderadamente por raridade, estação, demanda, eventos, relacionamento e qualidade. Diferenças compra/venda, orçamento de lojas e limites de mercado evitam arbitragem simples.

Vendas incluem produtos agrícolas, flores, produtos animais, peixes, minérios, itens fabricados, refeições e recursos encontrados. Uma caixa de remessa permite vender grandes volumes na fazenda.

Quadros de encomendas oferecem pedidos de moradores e organizações; entregar rende dinheiro, reputação, amizade e acesso a projetos. Contratos podem ser recusados sem penalidade severa.

Serviços também são vendáveis: pedreiro, carpinteiro, mecânico, agricultor, cozinheiro, tratador e transportador. O orçamento indica materiais, mão de obra, prazo e qualidade prevista. O jogador pode fornecer materiais ou pagar pacote completo.

## 13. NPCs e comunidade

NPCs têm horários, rotinas, personalidade, serviços e relacionamentos. Professores, artesãos, comerciantes, contratados, gestores e antigos companheiros de batalha podem habitar a cidade.

Antigos heróis podem ter se aposentado ou assumido cargos: diretora da guarda, diretor de academia, ferreiro, curandeira, explorador/comerciante. Amizade, presentes, missões e contratos desbloqueiam aulas, descontos, projetos e histórias.

## 14. Mundo e exploração

Regiões: fazenda, vila, floresta, minas, pântano, montanhas e ruínas. A porteira da fazenda é o acesso principal à floresta.

Mapas são desenhados manualmente; pontos de coleta, criaturas, clima, encontros e recursos variam por dia, estação, horário e progresso. Sinais ambientais (luz, som, pegadas, vegetação, água) sugerem segredos.

A caminhonete leva até pontos de acesso e transporta grandes cargas; trilhas estreitas são exploradas a pé.

## 15. Tempo, clima e estações

Dia/noite e quatro estações alteram cultivos, fauna, flora, eventos, clima e comércio. Chuva, vento, frio e calor podem modificar disponibilidade de recursos e aparição de espíritos. O jogador deve saber quanto tempo uma atividade consome; menus e diálogos não avançam o relógio inesperadamente.

## 16. Inventário e interface

Barra rápida de nove posições como proposta inicial, com ferramentas e itens comuns. PC: teclas 1–9 e scroll; mobile: barra deslizável e alvos grandes. Inventário com categorias, busca, filtros, favoritos, comparação e baús organizáveis.

Interfaces próprias: livro na cabeceira; bancada; cozinha; quadro de manejo; registro de pactos; catálogo comercial; quadro de contratos; tela de habilidades e professores.

## 17. Direção visual e áudio

Pixel art HD original, personagens mais altos e detalhados que os sprites pequenos tradicionais de Stardew Valley. Clima rural acolhedor, cenários ricos, iluminação moderna, leitura clara em telas pequenas.

Referência inicial a testar: tiles 32x32; protagonista entre 48x64 e 64x80; NPCs semelhantes; inimigos variados; chefes maiores com animações próprias. Arte final deve priorizar legibilidade e fluidez.

Exploração tem animações de movimento, ferramentas, combate e interação; cenário tem água, vegetação e clima animados. Batalhas especiais têm entrada, idle, ataque, técnica, dano, bloqueio, esquiva, estados e vitória/derrota. Música e efeitos variam entre fazenda, floresta, cidade, clima, defesa e chefes.

## 18. Tecnologia

Stack proposta:
- Phaser 4 + TypeScript.
- Vite.
- Tiled para mapas.
- IndexedDB para salvamento local.
- Service Worker/PWA para cache e instalação.
- GitHub para versionamento.

Na data deste GDD, Phaser 4.3.0 é a versão mais recente identificada (10/12/2026). Confirmar compatibilidade e desempenho em protótipo antes de congelar dependências.

Arquitetura modular: core/cenas; mundo/mapas; personagem/input; inventário; skills/professores; agricultura; animais; construção; crafting/cozinha; criaturas; espíritos; economia; NPCs; combate em tempo real; combate por turnos; defesa/invasões; qualidade de vida; caminhonete; salvamento.

Conteúdo deve ser orientado a dados: itens, receitas, plantas, animais, monstros, espíritos, lojas, contratos, NPCs e construções usam identificadores estáveis e definições reutilizáveis.

## 19. Salvamento e desempenho

Múltiplos slots, autosave, backup manual, exportação/importação, validação e versionamento. O jogo deve resistir a fechamento inesperado e indicar o último salvamento.

Alvo: estabilidade em celulares médios e navegadores desktop. Carregamento por região, atlas, pooling, limite de entidades e opções para reduzir partículas/efeitos.

## 20. Escopo inicial de conteúdo

Metas para orientar produção, sujeitas ao orçamento de arte:
- 4 estações; 6 ou mais regiões.
- 25 ou mais cultivos e flores.
- 30 ou mais receitas culinárias.
- 40 ou mais projetos de fabricação/construção.
- 5 ou mais famílias de animais.
- 8 ou mais monstros domesticáveis.
- 5 espíritos principais e 5 afinidades avançadas planejadas.
- 6–8 NPCs principais.
- 10 ou mais monstros comuns; 5 ou mais criaturas raras; 4 ou mais chefes.
- 6 estágios de residência; 11 disciplinas propostas.

É preferível ter menos espécies com comportamento e animação próprios do que muitas variantes sem identidade.

## 21. Plano de produção e critérios de aceite

1. **Fundação:** motor, cenas, controles, mapa, colisões, input PC/mobile e save. Aceite: mover, interagir, trocar ferramenta e salvar/recarregar.
2. **Vida rural:** dia/noite, estações, agricultura, inventário, loja, venda e qualidade de vida. Aceite: plantar, colher, vender e comprar sementes.
3. **Construção e aprendizado:** casa, crafting, cozinha, skills, observação, professores e contratação. Aceite: aprender por prática/aula e contratar uma obra.
4. **Animais, criaturas e espíritos:** manejo, mutações, habitats, domesticação, floresta, pacto e santuário. Aceite: acolher criatura, atribuir tarefa e ativar bênção limitada.
5. **Economia avançada:** catálogo, raridade, entrega, contratos e serviços. Aceite: encomendar material raro, vender safra e contratar especialista.
6. **Defesa viva:** cercas, módulos, plantas, criaturas, IA e ondas anunciadas. Aceite: defender com três tipos de proteção sem destruição irreversível.
7. **Combate especial e campanha:** batalhas por turnos, chefes, recuperação do protagonista, cidade e antigos companheiros. Aceite: transição correta entre combates e progressão do herói.
8. **Polimento:** conteúdo, animação, áudio, acessibilidade, mobile, PWA e desempenho.

## 22. Riscos e decisões para prototipar

- Aprendizado excessivamente lento: combinar prática, observação, professores e livros.
- Delegação retirar agência: mostrar custos, prazo, qualidade e possibilidade de acompanhar a obra.
- Economia trivial: diferenças de compra/venda, orçamento de loja, prazos e demanda controlada.
- Automação jogar sozinha: alcance limitado, manutenção e participação ativa.
- Invasões interromperem a vida rural: avisos, frequência controlada e perdas recuperáveis.
- História contradizer o herói: separar conhecimento de combate e condição física.
- Mobile sobrecarregado: UI simples, limites de partículas e entidades.

Testar duração do dia, progressão de skills, custos de aula, quantidade de santuários ativos, quantidade de criaturas simultâneas, preço/entrega de materiais, impacto da qualidade de vida e escala de sprites.

## 23. Princípios finais

1. O protagonista é um herói experiente em combate e um aprendiz na vida rural.
2. O jogador entende por que ainda não consegue executar uma tarefa avançada.
3. Aprender, contratar e comprar são caminhos válidos, com custos diferentes.
4. Todo material recorrente pode ser comprado.
5. Criaturas e espíritos têm identidade, necessidades e funções diferentes.
6. A defesa nasce da fazenda e de seu ecossistema.
7. A fazenda permanece acolhedora e o fracasso é recuperável.
8. O combate especial é um espetáculo pontual; o cotidiano permanece fluido.
9. Qualidade de vida complementa a progressão, não substitui habilidade ou conhecimento.
10. O jogador define o que significa ter uma boa aposentadoria.

## Referências de design consultadas

- Stardew Valley — About / Skills: https://www.stardewvalley.net/about/ ; https://stardewvalleywiki.com/Skills
- Rune Factory 5 — Daily Life & Adventure: https://runefactory.com/rf5/dailylifeandadventure/dailylife/
- Medieval Dynasty — Recruiting / Village Management: https://medievaldynastywiki.com/en/recruiting-villagers.html ; https://medievaldynastywiki.com/en/village.html
- My Time at Sandrock — Knowledge / Commissions / Shops: https://mytimeatsandrock.wiki.gg/wiki/Knowledge ; https://mytimeatsandrock.wiki.gg/wiki/Commissions ; https://mytimeatsandrock.wiki.gg/wiki/Shops
- Fantasy Life i — 14 Lives: https://www.fantasylife.jp/fli/en/life/
- Phaser — Docs / Release Archive: https://phaser.io/oss/docs/ ; https://phaser.io/download/archive

Documentos complementares:
- [Sistema de criaturas, espíritos e pactos](SISTEMA-DE-CRIATURAS-E-ESPIRITOS.md)
- [Defesa viva e equipamentos mágicos](DEFESA-VIVA-E-EQUIPAMENTOS.md)
- [Aprendizado, professores e economia](SISTEMA-DE-APRENDIZADO-E-ECONOMIA.md)
