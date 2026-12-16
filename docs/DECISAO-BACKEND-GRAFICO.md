# Decisão pendente — backend gráfico da engine

**Data:** 16/12/2026  
**Estado:** protótipo Miniquad direto em andamento; decisão de produção condicionada a CI real.  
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

Para testar a alternativa de menor complexidade sem tocar no jogo legado:
- Os manifests de `aa_desktop` e `aa_web` foram alterados de Macroquad 0.4.16 para Miniquad 0.4.11.
- Os dois pontos de entrada agora usam `miniquad::start`, `EventHandler` e `GlContext`; a cena é apenas uma tela de cor sólida, sem gameplay.
- O renderer e os contratos dos crates continuam vazios; nenhum tipo Miniquad foi exposto ao jogo/simulação.
- A mudança é experimental. Ainda não há evidência de compilação, auditoria cargo-deny, execução Chromium ou teste físico.
- O smoke de browser atual deve ser reavaliado: canvas com dimensões válidas e HTTP 200 do WASM não bastam para provar que o frame foi desenhado corretamente.

## Recomendação técnica

**Miniquad direto é o primeiro candidato a validar**, pois mantém WebGL1 e suporte mobile declarados, evita a dependência Macroquad com o advisory conhecido e deixa o renderer 2D sob controle da engine. Não está aprovado para produção até todos os gates passarem. Se Miniquad falhar em segurança, build ou execução, o próximo protótipo será wgpu; não se deve ignorar advisories.

## Gates obrigatórios para aceitar Miniquad

1. `cargo fmt --check`, Clippy sem warnings e testes do workspace.
2. Build nativo e build `wasm32-unknown-unknown`.
3. `cargo deny check` sem advisory ignorado e sem wildcard indevido.
4. Chromium smoke real, confirmando carregamento WASM, frame/canvas funcional, resize e ausência de erros JS.
5. Verificação de dependências transitivas e licença.
6. Confirmar que Build HTML5, Deploy Pages e workflow Sprite Studio/SpriteKiln permanecem inalterados e funcionais.

Até a evidência desses gates, não declarar backend aprovado, não publicar release e não iniciar renderer completo.
