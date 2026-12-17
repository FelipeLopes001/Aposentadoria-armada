# Decisão pendente — backend gráfico da engine

**Data:** 16/12/2026  
**Estado:** Miniquad 0.4.11 aprovado para continuar a prototipagem após CI completo; não é aprovação de release final.  
**Branch:** `refatoramento`  
**Bloqueio original:** [CI run 49915618729](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49915618729)

## Evidência do bloqueio Macroquad

O cargo-deny 0.22.3 detectou RUSTSEC-2025-0035 em Macroquad 0.4.16. RustSec descreve problemas de soundness, uso disseminado de `static mut` e possibilidade de use-after-free alcançável por código Rust seguro. Não há versão corrigida listada. O gate interrompeu a sequência antes do build WASM/browser. Nenhuma supressão do advisory foi adicionada.

O CI anterior confirmou fmt, Clippy, teste de composição, build nativo e inspeção do grafo. A auditoria de licenças/fontes passou; advisories falhou pelo Macroquad. O problema de configuração `bans` para dependências path foi corrigido com `allow-workspace = true`.

## Alternativas e pesquisa

| Critério | Miniquad direto 0.4.11 | wgpu 31.x |
|---|---|---|
| Abstração | Baixo nível; janela/contexto e comandos gráficos; a engine implementa sprites, câmera, batching e camadas | API gráfica de nível mais alto, mas ainda exige renderer 2D e gestão de GPU |
| Desktop | Windows, Linux, macOS | Vulkan/Metal/DX12/OpenGL conforme plataforma |
| Browser | WASM + WebGL1; documentado em Chrome, Firefox e Safari | WASM + WebGPU ou fallback WebGL2 |
| Mobile | Android/iOS documentados | Android/iOS via backends nativos, com integração adicional |
| Complexidade | Menor superfície de integração; renderer fica sob controle da engine | Maior complexidade e esforço de integração |
| Risco/validação | Auditoria cargo-deny e smoke ainda obrigatórios | Auditoria cargo-deny, WebGPU/WebGL2 e fallback em hardware ainda obrigatórios |

Miniquad 0.4.11 declara suporte a Windows, Linux, macOS, iOS, Android e WASM/WebGL1; a documentação apresenta build wasm e execução em browsers. Wgpu 31 declara suporte nativo a Vulkan/Metal/D3D12/OpenGL e WebGPU/WebGL2 em wasm. Isso demonstra compatibilidade declarada, não validação no nosso projeto.

## Protótipo Miniquad iniciado

**Nota cronológica:** os itens desta seção registram o estado no início do spike; os gates e resultados posteriores estão no fechamento de validação ao final deste documento.

Para testar a alternativa de menor complexidade sem tocar no jogo legado:
- Os manifests de `aa_desktop` e `aa_web` foram alterados de Macroquad 0.4.16 para Miniquad 0.4.11.
- Os dois pontos de entrada agora usam `miniquad::start`, `EventHandler` e `GlContext`; a cena é apenas uma tela de cor sólida, sem gameplay.
- O renderer e os contratos dos crates continuam vazios; nenhum tipo Miniquad foi exposto ao jogo/simulação.
- A mudança é experimental. Ainda não há evidência de compilação, auditoria cargo-deny, execução Chromium ou teste físico.
- O smoke de browser atual deve ser reavaliado: canvas com dimensões válidas e HTTP 200 do WASM não bastam para provar que o frame foi desenhado corretamente.

## Recomendação técnica

**Miniquad direto foi validado como backend de prototipagem**, pois mantém WebGL1 e suporte mobile declarados, evita a dependência Macroquad com o advisory conhecido e deixa o renderer 2D sob controle da engine. Isso não é aprovação de release final: renderer 2D, desempenho e teste físico ainda precisam ser concluídos. Se Miniquad falhar em segurança, build ou execução em etapas posteriores, o próximo protótipo será wgpu; não se deve ignorar advisories.

## Gates obrigatórios para aceitar Miniquad

1. `cargo fmt --check`, Clippy sem warnings e testes do workspace.
2. Build nativo e build `wasm32-unknown-unknown`.
3. `cargo deny check` sem advisory ignorado e sem wildcard indevido.
4. Chromium smoke real, confirmando carregamento WASM, frame/canvas funcional, resize e ausência de erros JS.
5. Verificação de dependências transitivas e licença.
6. Confirmar que Build HTML5, Deploy Pages e workflow Sprite Studio/SpriteKiln permanecem inalterados e funcionais.

Até a evidência desses gates, não declarar backend aprovado, não publicar release e não iniciar renderer completo.

## Histórico de validação CI — 16/12/2026

- [Run 49921854313](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49921854313): falhou apenas em formatação; import ordering foi corrigido nos dois entrypoints.
- [Run 49922095276](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922095276): fmt, Clippy, testes e build nativo passaram. O cargo-deny passou em advisories, licenças e fontes, mas falhou em bans porque dependências internas `path` sem `version` eram classificadas como wildcard.
- Correção aplicada: declarar `version = "0.1.0"` explicitamente em todos os relacionamentos internos de crates nos manifests.
- [Run 49922710119](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49922710119): disparado para o commit `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`; estava pendente na última consulta. O run intermediário #49922696437 ainda estava em execução, portanto não existe resultado final verificável para o commit mais recente.
- Tentativa de clonar e executar localmente não foi possível porque o ambiente de execução não resolveu `github.com`; não foi apresentada como teste.

**Resultado:** Miniquad 0.4.11 aprovado para continuar a prototipagem. Não é aprovação de release final: o renderer 2D ainda não existe, o runner não executou janela nativa com display e falta teste físico em aparelho. Nenhum advisory foi ignorado. Build HTML5 legado [#49924353914](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353914) e Deploy Pages [#49924353874](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353874) concluíram com `success` no head `0cdbb0c292b9c206466ba1e507ffd09c81054e4a`. A comparação Git confirmou que os dois commits documentais após o SHA do Engine CI alteraram somente `docs/DECISAO-BACKEND-GRAFICO.md` e `docs/TAREFA-ATIVA.md`.


## Fechamento do gate legado — 16/12/2026

- Build HTML5: [#49924353914](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353914) — `success`.
- Deploy GitHub Pages: [#49924353874](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49924353874) — `success`.
- Ambos no head documental `0cdbb0c292b9c206466ba1e507ffd09c81054e4a`; o Engine CI validou o SHA ancestral `26abb2dd6efd76cdd252eb471c7d10b586d0ec06`. A comparação Git mostrou que os commits posteriores tocaram apenas documentação.
- Resultado: backend Miniquad 0.4.11 aprovado para seguir prototipagem; etapa 0.2 concluída. Não há renderer 2D nem gameplay ainda. Teste nativo com display e teste físico em aparelho seguem como limitações.


## Validação atual do runtime e relógio — 16/12/2026

- [Engine CI #49934498037](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498037), SHA `bc3945b2a37170392080f0705365ce6c00781c4a`: success em fmt, Clippy, 30 testes, build nativo, cargo-deny, WASM e smoke Chromium. O smoke confirmou canvas 960×540, resize 640×720, WASM HTTP 200 e zero erros JS.
- O loader Miniquad distribuído no pacote web recebe um patch controlado no CI: a função de tempo importada passa de `Date.now()` para `performance.now()`. O passo falha de forma explícita se a expressão esperada não existir exatamente uma vez.
- O desktop injeta `std::time::Instant`; o host WASM injeta o tempo monotônico fornecido pelo import Miniquad corrigido. O core não consulta relógio.
- O adaptador descarta delta igual ou superior a 1 segundo como heurística de retorno de suspensão. Isso evita catch-up artificial, mas não equivale a um evento de foco/visibilidade nativo em todas as plataformas.
- Build HTML5 [#49934498032](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498032) e Deploy Pages [#49934498060](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49934498060) passaram no mesmo SHA.
- `engine/Cargo.lock` foi versionado após extração do artefato validado. Macroquad continua suspenso por RUSTSEC-2025-0035, sem supressão.

**Limites:** renderer 2D real, execução desktop com display, input funcional, gameplay e teste físico em aparelho ainda não foram validados. Miniquad segue aprovado para a próxima fase de prototipagem, não para release final.


## Validação posterior — adaptador 2D inicial (17/12/2026)

Miniquad 0.4.11 foi integrado como adaptador feature-gated em `aa_engine_render`. A API neutra, os testes headless e os hosts desktop/WASM passaram no Engine CI [#49943048926](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49943048926), commit `8eacbae38b08d8e67321ea3fdbfe99d5647be725`. Resultado: fmt, Clippy, 41 testes, build nativo, cargo-deny, build WASM e Chromium smoke em success. Isso valida a fundação e a inicialização/apresentação; não fecha a etapa de renderização 2D, que ainda precisa de atlas, câmera, camadas, culling/batching e teste visual integrado.
