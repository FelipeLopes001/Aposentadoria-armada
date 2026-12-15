# Defesa Viva e Equipamentos Mágicos

**Projeto:** Aposentadoria Armada  
**Estado:** especificação de design inicial  
**Data:** 15 de dezembro de 2026

## 1. Direção: uma fazenda viva, não uma base militar

A defesa da propriedade continua sendo um sistema de estratégia em tempo real inspirado em Tower Defense, mas sua linguagem visual e mecânica será diferente.

O jogador não precisa preencher o mapa com torres isoladas. A defesa nasce das estruturas e seres que fazem parte da fazenda:
- Cercas e portões equipados.
- Casa e construções protegidas.
- Plantas mágicas defensivas.
- Animais e monstros aliados.
- Espíritos pactuados.
- Armadilhas e mecanismos de terreno.

Postos de vigia integrados a portões ou cercas podem existir como melhorias opcionais, mas torres militares isoladas no meio da fazenda não serão o foco.

## 2. Camadas defensivas

### Perímetro
Cercas, muros, portões, sebes e barreiras. Definem os caminhos de aproximação e atrasam os invasores.

### Núcleo doméstico
Casa, celeiro, estábulos, estufa e oficina. Cada prédio pode receber proteções adequadas à sua função.

### Defesa viva
Animais mutantes, monstros aliados, plantas mágicas e espíritos. Cada um possui comportamento, alcance e necessidades próprios.

### Protagonista
O jogador participa ativamente, usando armas, ferramentas, habilidades recuperadas e itens preparados.

## 3. Módulos de equipamento

Cada estrutura terá pontos de instalação compatíveis com seu tipo e nível.

### Módulos de cercas e portões
- Runa de resistência: aumenta a durabilidade.
- Espinhos encantados: causam dano de contato.
- Sinalizador: alerta sobre aproximação.
- Cristal de barreira: cria proteção temporária.
- Emissor elemental: aplica um efeito em inimigos próximos.
- Armadilha de solo: ativa quando uma criatura atravessa um trecho.

### Módulos da casa
- Selo do lar: reduz dano recebido pela estrutura.
- Cristal guardião: cria escudo temporário durante invasões.
- Alarme: avisa o protagonista antes da chegada da horda.
- Luminária repelente: enfraquece determinadas criaturas noturnas.

### Módulos de celeiros e instalações
- Proteção de abrigo: reduz susto e risco aos animais.
- Selo de estufa: estabiliza cultivos mutantes.
- Mecanismo de reparo: auxilia na manutenção após uma invasão.
- Sensor de ameaça: identifica inimigos que se aproximam.

### Equipamentos para animais
Acessórios devem complementar aptidões existentes:
- Amuleto protetor.
- Coleira de alerta.
- Proteção leve.
- Foco elemental para uma habilidade natural.

Equipamentos não devem transformar todos os animais em soldados. Animais comuns recebem proteção; criaturas com habilidades compatíveis podem assumir funções defensivas.

## 4. Plantas mágicas defensivas

Cultivos mutantes também podem compor a defesa:
- Girassol Balístico: lança sementes como pequenos projéteis.
- Pimenta Explosiva: pode ser usada como munição ou armadilha.
- Planta Carnívora: captura ou retarda pequenos inimigos.
- Fruto Glacial: produz efeito de lentidão.
- Trepadeira Espinhosa: cria uma faixa de controle de passagem.

As plantas precisam de espaço, água, nutrientes e manutenção. Não podem ser posicionadas como torres instantâneas e infinitas.

## 5. Comportamento das invasões

As ameaças seguem rotas para alcançar objetivos da propriedade. A construção de cercas, portões e caminhos influencia o trajeto, mas inimigos específicos podem:
- Destruir ou escalar barreiras.
- Voar sobre cercas.
- Abrir brechas.
- Atacar plantas e construções.
- Causar efeitos elementais.
- Invocar criaturas auxiliares.

A IA deve escolher alvos de forma legível, permitindo que o jogador entenda por que uma estrutura está sendo atacada.

## 6. Participação do jogador

Durante a invasão, o jogador:
- Ataca diretamente.
- Repara estruturas em pontos adequados.
- Aciona mecanismos e barreiras.
- Usa sementes e consumíveis mágicos.
- Dá ordens simples ao companheiro ativo.
- Interage com dispositivos de defesa.

O combate permanece em tempo real. Chefes e criaturas raras podem iniciar uma transição para a batalha por turnos, com a defesa previamente preparada influenciando o suporte disponível.

## 7. Aviso, frequência e consequências

Invasões são eventos anunciados, não uma punição diária. O jogador deve ter oportunidade de preparar a propriedade.

A derrota pode causar:
- Cercas danificadas.
- Reparos necessários.
- Plantas temporariamente pisoteadas.
- Animais assustados e produção reduzida por um período.
- Perda de parte das recompensas possíveis.

Não deve causar:
- Morte permanente de animais ou companheiros.
- Destruição irreversível de construções adquiridas.
- Perda permanente de plantações raras.
- Bloqueio da progressão principal.

A propriedade deve poder ser recuperada com recursos e tempo razoáveis.

## 8. Progressão

As defesas começam simples:
1. Cerca de madeira e portão básico.
2. Reforços e alarmes.
3. Módulos de runas e armadilhas.
4. Plantas mágicas e animais defensores.
5. Pactos espirituais e equipamentos elementais.
6. Integração avançada entre construções, criaturas e habilidades do protagonista.

As melhorias oferecem especializações. O jogador poderá optar por resistência, dano, controle de rota, alerta antecipado ou suporte, em vez de comprar sempre uma melhoria linear mais forte.

## 9. Limites de design

- A casa e as construções devem continuar parecendo parte de uma fazenda acolhedora.
- A defesa usa espaços de instalação limitados, não uma quantidade infinita de armas.
- Nenhuma solução defensiva deve tornar as invasões totalmente automáticas.
- O protagonista permanece importante durante a defesa.
- Os sistemas precisam funcionar em telas pequenas, com comandos simples e boa leitura visual.
- A quantidade de efeitos simultâneos deve respeitar o desempenho de celulares.

## 10. Diretriz de implementação

Construções, módulos, armas automáticas, armadilhas, plantas, criaturas e espíritos devem implementar interfaces de defesa compatíveis. O motor de invasão calcula rotas, alvos, alcance, dano, efeitos e estado dos objetivos.

O sistema deverá permitir adicionar novos módulos e defensores via dados, sem criar uma lógica específica para cada espécie ou construção.
