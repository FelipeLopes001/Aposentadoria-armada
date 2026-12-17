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
    pub const fn new(texture: TextureHandle, source: TextureRegion, position: [f32; 2]) -> Self {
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
            || !self
                .origin
                .into_iter()
                .all(|value| (0.0..=1.0).contains(&value))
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

/// Ordem de apresentação explícita. Valores menores são desenhados primeiro;
/// empates preservam a ordem de inserção.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord)]
pub struct SpriteOrder {
    pub layer: i16,
    pub depth: i32,
}

#[derive(Clone, Debug, PartialEq)]
struct QueuedSprite {
    order: SpriteOrder,
    command: RenderCommand,
}

/// Fila de comandos de sprite com ordenação estável por camada e profundidade.
#[derive(Clone, Debug, PartialEq)]
pub struct SpriteRenderer {
    commands: Vec<QueuedSprite>,
    culling_enabled: bool,
}

impl Default for SpriteRenderer {
    fn default() -> Self {
        Self {
            commands: Vec::new(),
            culling_enabled: true,
        }
    }
}

impl SpriteRenderer {
    /// Adiciona um sprite na ordem padrão (camada 0, profundidade 0).
    pub fn draw_sprite(&mut self, sprite: SpriteInstance) -> Result<(), RenderError> {
        self.draw_sprite_with_order(sprite, SpriteOrder::default())
    }

    /// Adiciona um sprite com camada e profundidade explícitas.
    /// Não infere depth da posição; o chamador escolhe a política de ordenação.
    pub fn draw_sprite_with_order(
        &mut self,
        sprite: SpriteInstance,
        order: SpriteOrder,
    ) -> Result<(), RenderError> {
        self.commands.push(QueuedSprite {
            order,
            command: RenderCommand::Sprite(sprite.to_draw()?),
        });
        Ok(())
    }

    /// Liga/desliga o descarte de sprites inteiramente fora do viewport.
    pub fn set_culling_enabled(&mut self, enabled: bool) {
        self.culling_enabled = enabled;
    }

    #[must_use]
    pub const fn culling_enabled(&self) -> bool {
        self.culling_enabled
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

    /// Retorna um snapshot ordenado, preservando inserção quando layer/depth empatam.
    #[must_use]
    pub fn commands(&self) -> Vec<RenderCommand> {
        let mut ordered: Vec<&QueuedSprite> = self.commands.iter().collect();
        ordered.sort_by_key(|queued| queued.order);
        ordered.into_iter().map(|queued| queued.command).collect()
    }

    /// Submete os comandos ordenados ao backend.
    pub fn render(
        &self,
        backend: &mut dyn RenderBackend,
        viewport: RenderViewport,
        clear_color: Color,
    ) -> Result<(), RenderError> {
        let mut commands = self.commands();
        if self.culling_enabled {
            commands.retain(|command| {
                let RenderCommand::Sprite(sprite) = command;
                intersects_viewport(transformed_bounds(*sprite), viewport)
            });
        }
        backend.render_frame(&RenderFrame::new(viewport, clear_color, &commands))
    }
}

fn transformed_bounds(sprite: SpriteDraw) -> ScreenRect {
    if sprite.rotation_radians == 0.0 {
        return sprite.destination;
    }

    let destination = sprite.destination;
    let pivot_x = destination.x + destination.width * sprite.pivot[0];
    let pivot_y = destination.y + destination.height * sprite.pivot[1];
    let (sin, cos) = sprite.rotation_radians.sin_cos();
    let corners = [
        (destination.x, destination.y),
        (destination.x + destination.width, destination.y),
        (
            destination.x + destination.width,
            destination.y + destination.height,
        ),
        (destination.x, destination.y + destination.height),
    ];

    let mut min_x = f32::INFINITY;
    let mut min_y = f32::INFINITY;
    let mut max_x = f32::NEG_INFINITY;
    let mut max_y = f32::NEG_INFINITY;
    for (x, y) in corners {
        let dx = x - pivot_x;
        let dy = y - pivot_y;
        let rotated_x = pivot_x + dx * cos - dy * sin;
        let rotated_y = pivot_y + dx * sin + dy * cos;
        min_x = min_x.min(rotated_x);
        min_y = min_y.min(rotated_y);
        max_x = max_x.max(rotated_x);
        max_y = max_y.max(rotated_y);
    }

    ScreenRect::new(min_x, min_y, max_x - min_x, max_y - min_y)
}

fn intersects_viewport(bounds: ScreenRect, viewport: RenderViewport) -> bool {
    if !viewport.is_valid() {
        return false;
    }
    let left = viewport.x as f32;
    let top = viewport.y as f32;
    let right = left + viewport.width as f32;
    let bottom = top + viewport.height as f32;
    bounds.x < right
        && bounds.y < bottom
        && bounds.x + bounds.width > left
        && bounds.y + bounds.height > top
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rotated_sprite_bounds_expand_around_explicit_pivot() {
        let sprite = SpriteInstance {
            origin: [0.5, 0.5],
            rotation_radians: std::f32::consts::FRAC_PI_2,
            ..SpriteInstance::new(
                TextureHandle::from_parts(0, 1),
                TextureRegion::new(0, 0, 8, 4),
                [14.0, 22.0],
            )
        };
        let bounds = transformed_bounds(sprite.to_draw().unwrap());
        assert!((bounds.x - 12.0).abs() < 0.0001);
        assert!((bounds.y - 18.0).abs() < 0.0001);
        assert!((bounds.width - 4.0).abs() < 0.0001);
        assert!((bounds.height - 8.0).abs() < 0.0001);
    }

    #[test]
    fn viewport_intersection_keeps_partial_sprites_and_rejects_offscreen() {
        let viewport = RenderViewport::new(0, 0, 100, 100);
        assert!(intersects_viewport(
            ScreenRect::new(-4.0, 10.0, 8.0, 4.0),
            viewport
        ));
        assert!(!intersects_viewport(
            ScreenRect::new(100.0, 10.0, 8.0, 4.0),
            viewport
        ));
        assert!(!intersects_viewport(
            ScreenRect::new(-20.0, 10.0, 8.0, 4.0),
            viewport
        ));
    }
}
