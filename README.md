# Aposentadoria Armada

Um RPG de fazenda, exploração, aprendizado e defesa para navegador (PC e mobile), com pixel art HD e sistemas interligados.

> **Depois de derrotar o Rei Demônio, o maior herói do mundo só quer cuidar da fazenda.**

O protagonista venceu a batalha final contra o Rei Demônio, mas sofreu ferimentos graves que o obrigaram a se aposentar. Ele herda do pai falecido uma velha caminhonete e compra uma propriedade rural. A partir daí, reconstrói sua saúde, sua rotina e seus vínculos, enquanto descobre que a região possui florestas, criaturas mutantes, espíritos e ameaças que podem alcançar sua propriedade.

O protagonista conserva experiência e memória de combate, mas começa como aprendiz em agricultura, construção, manejo, culinária, comércio e mecânica. Ele pode aprender praticando, observando profissionais, contratando professores ou delegando serviços.

## Pilares

- **Vida rural:** agricultura sazonal, animais, culinária, construção, decoração e qualidade de vida.
- **Aprendizado:** habilidades por prática, observação, professores, livros e contratação de especialistas.
- **Economia aberta:** vender a produção e comprar sementes, materiais, produtos prontos e serviços; materiais recorrentes têm via de compra.
- **Exploração:** floresta, coleta, materiais raros, criaturas e pactos com espíritos.
- **Defesa viva:** cercas, construções, plantas mágicas, animais e monstros aliados protegem a fazenda.
- **Combate:** monstros comuns em tempo real no mapa; chefes e criaturas raras em batalhas por turnos animadas.
- **Recuperação:** saúde, condicionamento e poderes do protagonista retornam progressivamente.

## Documentação do projeto

- [GDD — visão e sistemas completos](docs/GDD-APOSENTADORIA-ARMADA.md)
- [Aprendizado, professores e economia inteligente](docs/SISTEMA-DE-APRENDIZADO-E-ECONOMIA.md)
- [Criaturas, espíritos e pactos](docs/SISTEMA-DE-CRIATURAS-E-ESPIRITOS.md)
- [Defesa viva e equipamentos mágicos](docs/DEFESA-VIVA-E-EQUIPAMENTOS.md)

## Direção técnica planejada

- Phaser 4 + TypeScript + Vite para o jogo HTML5.
- Tiled para mapas.
- Layout adaptável a mouse/teclado e toque.
- IndexedDB para salvamento local; backup exportável/importável.
- Arquitetura modular e conteúdo orientado a dados.
- PWA e funcionamento offline como objetivos de distribuição.

## Estado do projeto

GDD v1.0 consolidado. A documentação define a base de design; balanceamento, valores numéricos e escopo final de conteúdo serão validados por protótipos. O código do jogo ainda não foi iniciado.


## Como executar a versão de desenvolvimento

Requisitos: Node.js 22 ou superior e npm.

```bash
npm install
npm run dev
```

Para validar a versão de produção:

```bash
npm run typecheck
npm run build
npm run preview
```

## Estado da produção

A branch `production/phase-1-foundation` contém a fundação jogável da Fase 1:
- Phaser 4 + TypeScript + Vite.
- Fazenda inicial com cabana, cercado, porteira e caminhonete.
- Movimento por teclado, câmera e HUD.
- Barra de ferramentas scrollável e seleção por teclado/toque.
- Primeiras interações com enxada e regador.
- Salvamento local automático e manual.
- Esquemas de dados para mobs, plantas, raridade, passivas e infusão mágica.
- GitHub Actions para typecheck e build.

A fundação usa formas temporárias para validar o loop e a escala. Sprites finais e animações entram na etapa de arte/polimento, mantendo a direção pixel art HD do GDD.

Consulte [Fase 1 — implementação](docs/FASE-1-IMPLEMENTACAO.md) e [Catálogo de conteúdo](docs/CATALOGO-DE-CONTEUDO.md).


CI: validação automática de tipos e build na branch de produção.
