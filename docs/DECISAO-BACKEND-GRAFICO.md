# Decisão pendente — backend gráfico da engine

**Data:** 16/12/2026  
**Estado:** bloqueio de segurança; requer decisão do usuário antes de prosseguir com o backend.  
**CI:** [run 49915618729](https://github.com/FelipeLopes001/Aposentadoria-armada/actions/runs/49915618729)

## Evidência

O cargo-deny 0.22.3 detectou RUSTSEC-2025-0035 em Macroquad 0.4.16. RustSec descreve múltiplos problemas de soundness, uso disseminado de `static mut` e possibilidade de use-after-free por código seguro. Não há versão corrigida listada. Por isso o gate interrompeu a sequência antes de compilar e executar o pacote WASM. Não foi adicionado ignore.

O mesmo CI confirmou:
- Rust 1.100.1 e target wasm instalados.
- cargo fmt passou após correção.
- Clippy passou sem warnings.
- Teste de composição passou.
- Build nativo de todo workspace passou.
- Inspeção cargo tree/metadata passou.
- Auditoria de licenças e fontes passou.
- Advisories falhou pelo Macroquad; bans também apontou path dependencies internas como wildcard (configuração corrigível com `allow-workspace = true`).

## Alternativas

| Critério | Miniquad direto 0.4.11 | wgpu 31.x |
|---|---|---|
| Abstração | Baixo nível; janela/contexto e comandos gráficos; engine implementa sprites, câmera, batching e camadas | API gráfica de nível mais alto, porém ainda exige construir renderer 2D e gerenciar GPU |
| Desktop | Windows, Linux, macOS | Vulkan/Metal/DX12/OpenGL conforme plataforma |
| Browser | WASM + WebGL1 | WASM + WebGPU ou fallback WebGL2 |
| Mobile | Android/iOS documentados | Android/iOS via backends nativos, com integração adicional |
| Complexidade | Menor dependência e caminho de integração mais próximo do spike atual | Maior complexidade, superfície técnica e esforço de integração |
| Risco/validação | Ainda precisa auditoria cargo-deny e smoke em todos os targets | Ainda precisa auditoria cargo-deny, WebGPU/WebGL2 e fallback em hardware |

Referências:
- [RustSec RUSTSEC-2025-0035](https://rustsec.org/advisories/RUSTSEC-2025-0035.html)
- [Macroquad 0.4.16](https://docs.rs/macroquad/latest/macroquad/)
- [Miniquad 0.4.11](https://docs.rs/miniquad/latest/miniquad/)
- [wgpu — web platform](https://wgpu.rs/doc/wgpu/documentation/platforms/web/index.html)

## Recomendação técnica

**Investigar primeiro Miniquad direto**, pois preserva o caminho de compatibilidade HTML5/WebGL1 já provado pelo ecossistema do spike, reduz a camada de abstração e deixa o renderer 2D sob controle da engine própria. Isso é apenas recomendação, não decisão aplicada. Se Miniquad também falhar no gate de segurança ou em browser/mobiles, comparar wgpu antes de escolher.

## Opções de decisão

- **A — Miniquad direto:** prototipar e auditar; se passar, substituir Macroquad e manter renderer 2D próprio.
- **B — wgpu:** abandonar o backend Miniquad e prototipar wgpu/WebGPU/WebGL2.
- **C — pesquisar uma terceira opção:** não integrar renderer até concluir a pesquisa.

Até a decisão, não suprimir advisory, não publicar build como release e não iniciar implementação do renderer dependente de Macroquad.
