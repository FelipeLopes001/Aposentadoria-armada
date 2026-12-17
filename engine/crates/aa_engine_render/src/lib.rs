//! Contratos portáveis de apresentação 2D.
//!
//! Este crate define a fronteira entre o renderer e qualquer backend gráfico.
//! Tipos concretos de janela/GPU não atravessam esta API.

pub const CRATE_NAME: &str = "aa_engine_render";

mod sprite;
pub use sprite::{SpriteInstance, SpriteOrder, SpriteRenderer};

#[cfg(feature = "miniquad-backend")]
pub mod miniquad_backend;

/// Identificador opaco de uma textura, protegido contra reciclagem de slots.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct TextureHandle {
    slot: u32,
    generation: u32,
}

impl TextureHandle {
    /// Cria um handle para implementações de backend.
    ///
    /// A geração deve ser incrementada sempre que um slot for liberado e
    /// reutilizado. Usuários do renderer devem apenas armazenar o handle.
    #[must_use]
    pub const fn from_parts(slot: u32, generation: u32) -> Self {
        Self { slot, generation }
    }

    #[must_use]
    pub const fn slot(self) -> u32 {
        self.slot
    }

    #[must_use]
    pub const fn generation(self) -> u32 {
        self.generation
    }
}

/// Filtro usado ao amostrar uma textura.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum TextureFilter {
    /// Padrão para pixel art: seleciona o texel mais próximo.
    #[default]
    Nearest,
    /// Interpolação linear, que deve ser solicitada explicitamente.
    Linear,
}

/// Política de endereçamento fora dos limites da textura.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum TextureWrap {
    #[default]
    ClampToEdge,
    Repeat,
}

/// Descrição imutável da alocação de uma textura RGBA8.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TextureDescriptor {
    pub width: u32,
    pub height: u32,
    pub filter: TextureFilter,
    pub wrap: TextureWrap,
}

impl TextureDescriptor {
    #[must_use]
    pub const fn rgba8(width: u32, height: u32) -> Self {
        Self {
            width,
            height,
            filter: TextureFilter::Nearest,
            wrap: TextureWrap::ClampToEdge,
        }
    }

    /// Quantidade de bytes necessária para o conteúdo inicial RGBA8.
    pub fn byte_len(self) -> Result<usize, RenderError> {
        if self.width == 0 || self.height == 0 {
            return Err(RenderError::InvalidTextureDimensions);
        }
        let pixels = (self.width as usize)
            .checked_mul(self.height as usize)
            .ok_or(RenderError::SizeOverflow)?;
        pixels.checked_mul(4).ok_or(RenderError::SizeOverflow)
    }
}

/// Retângulo inteiro em texels, com origem no canto superior esquerdo.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TextureRegion {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

impl TextureRegion {
    pub const fn new(x: u32, y: u32, width: u32, height: u32) -> Self {
        Self {
            x,
            y,
            width,
            height,
        }
    }

    pub fn byte_len(self) -> Result<usize, RenderError> {
        if self.width == 0 || self.height == 0 {
            return Err(RenderError::InvalidTextureRegion);
        }
        (self.width as usize)
            .checked_mul(self.height as usize)
            .and_then(|pixels| pixels.checked_mul(4))
            .ok_or(RenderError::SizeOverflow)
    }

    #[must_use]
    pub fn fits(self, texture_width: u32, texture_height: u32) -> bool {
        self.width > 0
            && self.height > 0
            && self
                .x
                .checked_add(self.width)
                .is_some_and(|right| right <= texture_width)
            && self
                .y
                .checked_add(self.height)
                .is_some_and(|bottom| bottom <= texture_height)
    }
}

/// Retângulo em coordenadas de tela, com origem superior esquerda.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct ScreenRect {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
}

impl ScreenRect {
    #[must_use]
    pub const fn new(x: f32, y: f32, width: f32, height: f32) -> Self {
        Self {
            x,
            y,
            width,
            height,
        }
    }

    #[must_use]
    pub fn is_valid(self) -> bool {
        [self.x, self.y, self.width, self.height]
            .into_iter()
            .all(f32::is_finite)
            && self.width > 0.0
            && self.height > 0.0
    }
}

/// Viewport de saída em pixels físicos.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct RenderViewport {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

impl RenderViewport {
    #[must_use]
    pub const fn new(x: u32, y: u32, width: u32, height: u32) -> Self {
        Self {
            x,
            y,
            width,
            height,
        }
    }

    #[must_use]
    pub const fn is_valid(self) -> bool {
        self.width > 0 && self.height > 0
    }
}

/// Cor RGBA de 8 bits por canal.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Color {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    pub a: u8,
}

impl Color {
    pub const TRANSPARENT: Self = Self::rgba(0, 0, 0, 0);
    pub const BLACK: Self = Self::rgba(0, 0, 0, 255);
    pub const WHITE: Self = Self::rgba(255, 255, 255, 255);

    #[must_use]
    pub const fn rgba(r: u8, g: u8, b: u8, a: u8) -> Self {
        Self { r, g, b, a }
    }
}

/// Transformação final de um sprite em coordenadas de tela.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SpriteDraw {
    pub texture: TextureHandle,
    /// Região de origem em texels da textura.
    pub source: TextureRegion,
    /// Destino já convertido para coordenadas de tela.
    pub destination: ScreenRect,
    /// Pivô normalizado; (0,0) é o canto superior esquerdo e (1,1) o inferior direito.
    pub pivot: [f32; 2],
    /// Rotação em radianos; positiva no sentido horário em tela Y-down.
    pub rotation_radians: f32,
    pub tint: Color,
    pub flip_x: bool,
    pub flip_y: bool,
}

impl SpriteDraw {
    #[must_use]
    pub fn is_valid(self) -> bool {
        self.destination.is_valid()
            && self
                .pivot
                .into_iter()
                .all(|value| value.is_finite() && (0.0..=1.0).contains(&value))
            && self.rotation_radians.is_finite()
            && self.source.width > 0
            && self.source.height > 0
    }
}

/// Comandos já transformados e ordenados pelo renderer.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum RenderCommand {
    Sprite(SpriteDraw),
}

/// Dados imutáveis de um frame submetido ao backend.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct RenderFrame<'a> {
    pub viewport: RenderViewport,
    pub clear_color: Color,
    /// A ordem desta fatia é autoritativa; o backend não pode reordená-la.
    pub commands: &'a [RenderCommand],
}

impl<'a> RenderFrame<'a> {
    #[must_use]
    pub const fn new(
        viewport: RenderViewport,
        clear_color: Color,
        commands: &'a [RenderCommand],
    ) -> Self {
        Self {
            viewport,
            clear_color,
            commands,
        }
    }

    pub fn validate(&self) -> Result<(), RenderError> {
        if !self.viewport.is_valid() {
            return Err(RenderError::InvalidViewport);
        }
        if self.commands.iter().any(|command| match command {
            RenderCommand::Sprite(sprite) => !sprite.is_valid(),
        }) {
            return Err(RenderError::InvalidDrawCommand);
        }
        Ok(())
    }
}

/// Falhas portáveis do contrato de renderização.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RenderError {
    InvalidTextureDimensions,
    InvalidTextureDataLength { expected: usize, actual: usize },
    InvalidTextureRegion,
    TextureRegionOutOfBounds,
    InvalidTextureHandle,
    InvalidViewport,
    InvalidDrawCommand,
    SizeOverflow,
    BackendFailure,
}

/// Valida o conteúdo inicial de uma textura RGBA8.
pub fn validate_texture_data(
    descriptor: TextureDescriptor,
    rgba8: &[u8],
) -> Result<(), RenderError> {
    let expected = descriptor.byte_len()?;
    if rgba8.len() != expected {
        return Err(RenderError::InvalidTextureDataLength {
            expected,
            actual: rgba8.len(),
        });
    }
    Ok(())
}

/// Valida os bytes de uma atualização RGBA8 parcial.
pub fn validate_region_data(region: TextureRegion, rgba8: &[u8]) -> Result<(), RenderError> {
    let expected = region.byte_len()?;
    if rgba8.len() != expected {
        return Err(RenderError::InvalidTextureDataLength {
            expected,
            actual: rgba8.len(),
        });
    }
    Ok(())
}

/// Backend gráfico independente da plataforma. Chamadas devem ocorrer no
/// contexto/thread exigido pela implementação concreta.
pub trait RenderBackend {
    fn create_texture(
        &mut self,
        descriptor: TextureDescriptor,
        rgba8: &[u8],
    ) -> Result<TextureHandle, RenderError>;

    fn update_texture(
        &mut self,
        texture: TextureHandle,
        region: TextureRegion,
        rgba8: &[u8],
    ) -> Result<(), RenderError>;

    fn destroy_texture(&mut self, texture: TextureHandle) -> Result<(), RenderError>;

    fn render_frame(&mut self, frame: &RenderFrame<'_>) -> Result<(), RenderError>;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Default)]
    struct FakeBackend {
        slots: Vec<Option<(u32, u32, Vec<u8>)>>,
        generations: Vec<u32>,
        last_frame: Option<(RenderViewport, Color, Vec<RenderCommand>)>,
    }

    impl FakeBackend {
        fn is_live(&self, handle: TextureHandle) -> bool {
            self.slots
                .get(handle.slot() as usize)
                .is_some_and(|slot| slot.is_some())
                && self.generations.get(handle.slot() as usize) == Some(&handle.generation())
        }
    }

    impl RenderBackend for FakeBackend {
        fn create_texture(
            &mut self,
            descriptor: TextureDescriptor,
            rgba8: &[u8],
        ) -> Result<TextureHandle, RenderError> {
            validate_texture_data(descriptor, rgba8)?;
            let slot = self
                .slots
                .iter()
                .position(Option::is_none)
                .unwrap_or(self.slots.len());
            if slot == self.slots.len() {
                self.slots.push(None);
                self.generations.push(1);
            }
            let generation = self.generations[slot];
            self.slots[slot] = Some((descriptor.width, descriptor.height, rgba8.to_vec()));
            Ok(TextureHandle::from_parts(slot as u32, generation))
        }

        fn update_texture(
            &mut self,
            texture: TextureHandle,
            region: TextureRegion,
            rgba8: &[u8],
        ) -> Result<(), RenderError> {
            validate_region_data(region, rgba8)?;
            if !self.is_live(texture) {
                return Err(RenderError::InvalidTextureHandle);
            }
            let (width, height, pixels) = self.slots[texture.slot() as usize]
                .as_mut()
                .expect("live slot");
            if !region.fits(*width, *height) {
                return Err(RenderError::TextureRegionOutOfBounds);
            }
            for row in 0..region.height as usize {
                let source_start = row * region.width as usize * 4;
                let source_end = source_start + region.width as usize * 4;
                let target_start =
                    ((region.y as usize + row) * *width as usize + region.x as usize) * 4;
                let target_end = target_start + region.width as usize * 4;
                pixels[target_start..target_end].copy_from_slice(&rgba8[source_start..source_end]);
            }
            Ok(())
        }

        fn destroy_texture(&mut self, texture: TextureHandle) -> Result<(), RenderError> {
            if !self.is_live(texture) {
                return Err(RenderError::InvalidTextureHandle);
            }
            self.slots[texture.slot() as usize] = None;
            self.generations[texture.slot() as usize] = self.generations[texture.slot() as usize]
                .wrapping_add(1)
                .max(1);
            Ok(())
        }

        fn render_frame(&mut self, frame: &RenderFrame<'_>) -> Result<(), RenderError> {
            frame.validate()?;
            for command in frame.commands {
                let RenderCommand::Sprite(sprite) = command;
                if !self.is_live(sprite.texture) {
                    return Err(RenderError::InvalidTextureHandle);
                }
            }
            self.last_frame = Some((frame.viewport, frame.clear_color, frame.commands.to_vec()));
            Ok(())
        }
    }

    fn sprite(texture: TextureHandle, x: f32) -> RenderCommand {
        RenderCommand::Sprite(SpriteDraw {
            texture,
            source: TextureRegion::new(0, 0, 2, 2),
            destination: ScreenRect::new(x, 4.0, 2.0, 2.0),
            pivot: [0.5, 0.5],
            rotation_radians: 0.25,
            tint: Color::WHITE,
            flip_x: true,
            flip_y: false,
        })
    }

    #[test]
    fn sprite_instance_uses_explicit_top_left_origin_and_source_size() {
        let texture = TextureHandle::from_parts(3, 7);
        let sprite = SpriteInstance::new(texture, TextureRegion::new(2, 4, 8, 4), [10.0, 20.0]);
        let draw = sprite.to_draw().unwrap();

        assert_eq!(draw.destination, ScreenRect::new(10.0, 20.0, 8.0, 4.0));
        assert_eq!(draw.pivot, [0.0, 0.0]);
        assert_eq!(draw.texture, texture);
    }

    #[test]
    fn sprite_instance_applies_nonuniform_scale_around_origin() {
        let sprite = SpriteInstance {
            origin: [0.5, 0.5],
            scale: [2.0, 3.0],
            ..SpriteInstance::new(
                TextureHandle::from_parts(0, 1),
                TextureRegion::new(0, 0, 8, 4),
                [20.0, 30.0],
            )
        };
        let draw = sprite.to_draw().unwrap();

        assert_eq!(draw.destination, ScreenRect::new(12.0, 24.0, 16.0, 12.0));
        assert_eq!(draw.pivot, [0.5, 0.5]);
    }

    #[test]
    fn sprite_instance_preserves_rotation_tint_and_flips() {
        let sprite = SpriteInstance {
            origin: [0.25, 0.75],
            rotation_radians: 0.5,
            tint: Color::rgba(20, 40, 60, 80),
            flip_x: true,
            flip_y: true,
            ..SpriteInstance::new(
                TextureHandle::from_parts(1, 2),
                TextureRegion::new(0, 0, 4, 8),
                [15.0, 25.0],
            )
        };
        let draw = sprite.to_draw().unwrap();

        assert_eq!(draw.rotation_radians, 0.5);
        assert_eq!(draw.tint, Color::rgba(20, 40, 60, 80));
        assert!(draw.flip_x && draw.flip_y);
    }

    #[test]
    fn sprite_instance_rejects_invalid_transform_values() {
        let base = SpriteInstance::new(
            TextureHandle::from_parts(0, 1),
            TextureRegion::new(0, 0, 8, 4),
            [10.0, 20.0],
        );
        assert_eq!(
            SpriteInstance {
                scale: [0.0, 1.0],
                ..base
            }
            .to_draw(),
            Err(RenderError::InvalidDrawCommand)
        );
        assert_eq!(
            SpriteInstance {
                origin: [1.1, 0.0],
                ..base
            }
            .to_draw(),
            Err(RenderError::InvalidDrawCommand)
        );
        assert_eq!(
            SpriteInstance {
                position: [f32::NAN, 0.0],
                ..base
            }
            .to_draw(),
            Err(RenderError::InvalidDrawCommand)
        );
        assert_eq!(
            SpriteInstance {
                source: TextureRegion::new(0, 0, 0, 4),
                ..base
            }
            .to_draw(),
            Err(RenderError::InvalidTextureRegion)
        );
    }

    #[test]
    fn sprite_renderer_sorts_by_layer_then_depth_and_keeps_ties_stable() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(8, 4), &[255; 8 * 4 * 4])
            .unwrap();
        let mut renderer = SpriteRenderer::default();

        for (x, order) in [
            (10.0, SpriteOrder { layer: 1, depth: 0 }),
            (
                20.0,
                SpriteOrder {
                    layer: 0,
                    depth: 100,
                },
            ),
            (30.0, SpriteOrder { layer: 1, depth: 0 }),
            (
                40.0,
                SpriteOrder {
                    layer: 1,
                    depth: -1,
                },
            ),
        ] {
            renderer
                .draw_sprite_with_order(
                    SpriteInstance::new(texture, TextureRegion::new(0, 0, 8, 4), [x, 10.0]),
                    order,
                )
                .unwrap();
        }

        renderer
            .render(
                &mut backend,
                RenderViewport::new(0, 0, 100, 100),
                Color::BLACK,
            )
            .unwrap();
        let (_, _, commands) = backend.last_frame.unwrap();
        let positions: Vec<f32> = commands
            .iter()
            .map(|command| {
                let RenderCommand::Sprite(sprite) = command;
                sprite.destination.x
            })
            .collect();
        assert_eq!(positions, vec![20.0, 40.0, 10.0, 30.0]);
    }

    #[test]
    fn sprite_renderer_culls_offscreen_sprites_without_reordering_visible_sprites() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(8, 4), &[255; 8 * 4 * 4])
            .unwrap();
        let mut renderer = SpriteRenderer::default();

        for (x, order) in [
            (-8.0, SpriteOrder { layer: 0, depth: 0 }),
            (-4.0, SpriteOrder { layer: 1, depth: 0 }),
            (20.0, SpriteOrder { layer: 0, depth: 1 }),
            (100.0, SpriteOrder { layer: 2, depth: 0 }),
        ] {
            renderer
                .draw_sprite_with_order(
                    SpriteInstance::new(texture, TextureRegion::new(0, 0, 8, 4), [x, 10.0]),
                    order,
                )
                .unwrap();
        }

        renderer
            .render(
                &mut backend,
                RenderViewport::new(0, 0, 100, 100),
                Color::BLACK,
            )
            .unwrap();

        let (_, _, commands) = backend.last_frame.unwrap();
        let positions: Vec<f32> = commands
            .iter()
            .map(|command| {
                let RenderCommand::Sprite(sprite) = command;
                sprite.destination.x
            })
            .collect();
        // x=-4 cruza a borda; x=20 está dentro. O x=-8 e x=100
        // ficam totalmente fora. Os visíveis continuam na ordem layer/depth.
        assert_eq!(positions, vec![20.0, -4.0]);
    }

    #[test]
    fn sprite_renderer_can_disable_culling_for_offscreen_commands() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(8, 4), &[255; 8 * 4 * 4])
            .unwrap();
        let mut renderer = SpriteRenderer::default();
        renderer.set_culling_enabled(false);
        assert!(!renderer.culling_enabled());

        renderer
            .draw_sprite(SpriteInstance::new(
                texture,
                TextureRegion::new(0, 0, 8, 4),
                [-20.0, 10.0],
            ))
            .unwrap();
        renderer
            .render(
                &mut backend,
                RenderViewport::new(0, 0, 100, 100),
                Color::BLACK,
            )
            .unwrap();

        let (_, _, commands) = backend.last_frame.unwrap();
        assert_eq!(commands.len(), 1);
    }

    #[test]
    fn sprite_renderer_preserves_insertion_order_and_can_clear_queue() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(8, 4), &[255; 8 * 4 * 4])
            .unwrap();
        let mut renderer = SpriteRenderer::default();
        renderer
            .draw_sprite(SpriteInstance::new(
                texture,
                TextureRegion::new(0, 0, 8, 4),
                [10.0, 20.0],
            ))
            .unwrap();
        renderer
            .draw_sprite(SpriteInstance::new(
                texture,
                TextureRegion::new(0, 0, 4, 4),
                [30.0, 40.0],
            ))
            .unwrap();

        renderer
            .render(
                &mut backend,
                RenderViewport::new(0, 0, 100, 100),
                Color::BLACK,
            )
            .unwrap();
        let (_, _, commands) = backend.last_frame.unwrap();
        assert_eq!(commands.len(), 2);
        let RenderCommand::Sprite(first) = commands[0];
        let RenderCommand::Sprite(second) = commands[1];
        assert_eq!(first.destination.x, 10.0);
        assert_eq!(second.destination.x, 30.0);

        renderer.clear();
        assert!(renderer.is_empty());
    }

    #[test]
    fn default_texture_policy_is_nearest_and_clamped() {
        assert_eq!(
            TextureDescriptor::rgba8(4, 8).filter,
            TextureFilter::Nearest
        );
        assert_eq!(
            TextureDescriptor::rgba8(4, 8).wrap,
            TextureWrap::ClampToEdge
        );
    }

    #[test]
    fn texture_upload_requires_exact_rgba8_length_and_nonzero_dimensions() {
        let descriptor = TextureDescriptor::rgba8(2, 2);
        assert_eq!(
            validate_texture_data(descriptor, &[0; 15]),
            Err(RenderError::InvalidTextureDataLength {
                expected: 16,
                actual: 15
            })
        );
        assert_eq!(
            validate_texture_data(TextureDescriptor::rgba8(0, 2), &[]),
            Err(RenderError::InvalidTextureDimensions)
        );
        assert_eq!(validate_texture_data(descriptor, &[0; 16]), Ok(()));
    }

    #[test]
    fn partial_update_checks_bounds_and_copies_rows() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(2, 2), &[0; 16])
            .unwrap();
        let update = [1, 2, 3, 4, 5, 6, 7, 8];
        backend
            .update_texture(texture, TextureRegion::new(1, 0, 1, 2), &update)
            .unwrap();
        let pixels = &backend.slots[0].as_ref().unwrap().2;
        assert_eq!(&pixels[4..8], &update[..4]);
        assert_eq!(&pixels[12..16], &update[4..]);
        assert_eq!(
            backend.update_texture(texture, TextureRegion::new(2, 0, 1, 1), &[0; 4]),
            Err(RenderError::TextureRegionOutOfBounds)
        );
    }

    #[test]
    fn released_handle_is_rejected_after_slot_reuse() {
        let mut backend = FakeBackend::default();
        let old = backend
            .create_texture(TextureDescriptor::rgba8(1, 1), &[0; 4])
            .unwrap();
        backend.destroy_texture(old).unwrap();
        let new = backend
            .create_texture(TextureDescriptor::rgba8(1, 1), &[0; 4])
            .unwrap();
        assert_eq!(old.slot(), new.slot());
        assert_ne!(old.generation(), new.generation());
        assert_eq!(
            backend.destroy_texture(old),
            Err(RenderError::InvalidTextureHandle)
        );
        assert_eq!(
            backend.update_texture(old, TextureRegion::new(0, 0, 1, 1), &[0; 4]),
            Err(RenderError::InvalidTextureHandle)
        );
    }

    #[test]
    fn frame_preserves_viewport_clear_color_and_command_order() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(2, 2), &[0; 16])
            .unwrap();
        let commands = [sprite(texture, 10.0), sprite(texture, 20.0)];
        let viewport = RenderViewport::new(3, 4, 640, 360);
        let clear = Color::rgba(8, 16, 24, 255);
        backend
            .render_frame(&RenderFrame::new(viewport, clear, &commands))
            .unwrap();
        let (actual_viewport, actual_clear, actual_commands) = backend.last_frame.unwrap();
        assert_eq!(actual_viewport, viewport);
        assert_eq!(actual_clear, clear);
        assert_eq!(actual_commands, commands);
    }

    #[test]
    fn frame_rejects_invalid_geometry_and_stale_texture() {
        let mut backend = FakeBackend::default();
        let texture = backend
            .create_texture(TextureDescriptor::rgba8(2, 2), &[0; 16])
            .unwrap();
        let bad = [RenderCommand::Sprite(SpriteDraw {
            texture,
            source: TextureRegion::new(0, 0, 2, 2),
            destination: ScreenRect::new(0.0, 0.0, f32::NAN, 2.0),
            pivot: [0.5, 0.5],
            rotation_radians: 0.0,
            tint: Color::WHITE,
            flip_x: false,
            flip_y: false,
        })];
        assert_eq!(
            backend.render_frame(&RenderFrame::new(
                RenderViewport::new(0, 0, 10, 10),
                Color::BLACK,
                &bad
            )),
            Err(RenderError::InvalidDrawCommand)
        );
        backend.destroy_texture(texture).unwrap();
        let commands = [sprite(texture, 0.0)];
        assert_eq!(
            backend.render_frame(&RenderFrame::new(
                RenderViewport::new(0, 0, 10, 10),
                Color::BLACK,
                &commands
            )),
            Err(RenderError::InvalidTextureHandle)
        );
    }

    #[test]
    fn invalid_viewport_and_region_lengths_are_rejected() {
        assert_eq!(
            RenderFrame::new(RenderViewport::default(), Color::BLACK, &[]).validate(),
            Err(RenderError::InvalidViewport)
        );
        assert_eq!(
            validate_region_data(TextureRegion::new(0, 0, 2, 2), &[0; 15]),
            Err(RenderError::InvalidTextureDataLength {
                expected: 16,
                actual: 15
            })
        );
    }
}
