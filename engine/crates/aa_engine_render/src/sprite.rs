//! API de alto nível para compor comandos de sprites.
//!
//! A posição desta primeira versão é expressa em coordenadas lógicas de tela.
//! A conversão mundo/câmera será adicionada na subtarefa 0.4.6.

use crate::{
    Color, RenderBackend, RenderCommand, RenderError, RenderFrame, RenderViewport, ScreenRect,
    SpriteDraw, TextureHandle, TextureRegion,
};

/// Uma instância de sprite com transform explícito.
/// position indica a posição do ponto de origem em pixels lógicos de tela.
/// origin é normalizado: (0,0) no canto superior esquerdo e (1,1) no inferior direito.
/// O tamanho base é a dimensão da região-fonte em texels; scale aplica escala por eixo.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SpriteInstance {
    pub texture: TextureHandle,
    pub source: TextureRegion,
    pub position: [f32; 2],
    pub scale: [f32; 2],
    pub origin: [f32; 2],
    pub rotation_radians: f32,
    pub tint: Color,
    pub flip_x: bool,
    pub flip_y: bool,
}

impl SpriteInstance {
    /// Cria um sprite sem deslocamento implícito: origem no canto superior esquerdo,
    /// escala 1:1 e sem rotação/espelhamento.
    #[must_use]
    pub const fn new(
        texture: TextureHandle,
        source: TextureRegion,
        position: [f32; 2],
    ) -> Self {
        Self {
            texture,
            source,
            position,
            scale: [1.0, 1.0],
            origin: [0.0, 0.0],
            rotation_radians: 0.0,
            tint: Color::WHITE,
            flip_x: false,
            flip_y: false,
        }
    }

    /// Converte o transform explícito em um comando de tela para o backend.
    pub fn to_draw(self) -> Result<SpriteDraw, RenderError> {
        if self.source.width == 0 || self.source.height == 0 {
            return Err(RenderError::InvalidTextureRegion);
        }
        let transform_values = [
            self.position[0],
            self.position[1],
            self.scale[0],
            self.scale[1],
            self.origin[0],
            self.origin[1],
            self.rotation_radians,
        ];
        if !transform_values.into_iter().all(f32::is_finite)
            || self.scale[0] <= 0.0
            || self.scale[1] <= 0.0
            || !self.origin.into_iter().all(|value| (0.0..=1.0).contains(&value))
        {
            return Err(RenderError::InvalidDrawCommand);
        }

        let width = self.source.width as f32 * self.scale[0];
        let height = self.source.height as f32 * self.scale[1];
        let destination = ScreenRect::new(
            self.position[0] - width * self.origin[0],
            self.position[1] - height * self.origin[1],
            width,
            height,
        );
        let draw = SpriteDraw {
            texture: self.texture,
            source: self.source,
            destination,
            pivot: self.origin,
            rotation_radians: self.rotation_radians,
            tint: self.tint,
            flip_x: self.flip_x,
            flip_y: self.flip_y,
        };
        if !draw.is_valid() {
            return Err(RenderError::InvalidDrawCommand);
        }
        Ok(draw)
    }
}

/// Fila de comandos de sprite. A ordem de inserção é preservada nesta etapa;
/// ordenação por camada/profundidade será introduzida em 0.4.4.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct SpriteRenderer {
    commands: Vec<RenderCommand>,
}

impl SpriteRenderer {
    /// Adiciona uma instância depois de validar seu transform.
    pub fn draw_sprite(&mut self, sprite: SpriteInstance) -> Result<(), RenderError> {
        self.commands
            .push(RenderCommand::Sprite(sprite.to_draw()?));
        Ok(())
    }

    /// Remove todos os comandos acumulados para iniciar outro frame.
    pub fn clear(&mut self) {
        self.commands.clear();
    }

    #[must_use]
    pub fn len(&self) -> usize {
        self.commands.len()
    }

    #[must_use]
    pub fn is_empty(&self) -> bool {
        self.commands.is_empty()
    }

    #[must_use]
    pub fn commands(&self) -> &[RenderCommand] {
        &self.commands
    }

    /// Submete a fila atual ao backend sem alterar sua ordem.
    pub fn render(
        &self,
        backend: &mut dyn RenderBackend,
        viewport: RenderViewport,
        clear_color: Color,
    ) -> Result<(), RenderError> {
        backend.render_frame(&RenderFrame::new(
            viewport,
            clear_color,
            &self.commands,
        ))
    }
}
