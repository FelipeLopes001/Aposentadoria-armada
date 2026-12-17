//! Adaptador de renderização 2D usando Miniquad 0.4.11.
//!
//! Todo tipo Miniquad fica confinado neste módulo. O adaptador possui o contexto
//! gráfico e seus recursos; chame `shutdown` antes de destruir/perder o contexto.

use miniquad::{
    Backend, BlendFactor, BlendState, BlendValue, BufferId, BufferLayout, BufferSource, BufferType,
    BufferUsage, Equation, FilterMode, Pipeline, PipelineParams, PrimitiveType, RenderingBackend,
    ShaderId, ShaderMeta, ShaderSource, TextureAccess, TextureFormat, TextureId, TextureKind,
    TextureParams, TextureSource, TextureWrap as MiniquadTextureWrap, UniformBlockLayout,
    VertexAttribute, VertexFormat,
};

use crate::{
    RenderBackend, RenderCommand, RenderError, RenderFrame, SpriteDraw, TextureDescriptor,
    TextureFilter, TextureHandle, TextureRegion, TextureWrap, validate_region_data,
    validate_texture_data,
};

const MAX_BATCH_SPRITES: usize = 256;

const VERTEX_SHADER_GLSL: &str = r#"#version 100
attribute vec2 in_pos;
attribute vec2 in_uv;
attribute vec4 in_tint;
varying lowp vec2 texcoord;
varying lowp vec4 tint;
void main() {
    gl_Position = vec4(in_pos, 0.0, 1.0);
    texcoord = in_uv;
    tint = in_tint;
}"#;

const FRAGMENT_SHADER_GLSL: &str = r#"#version 100
varying lowp vec2 texcoord;
varying lowp vec4 tint;
uniform sampler2D tex;
void main() {
    gl_FragColor = texture2D(tex, texcoord) * tint;
}"#;

const SHADER_METAL: &str = r#"
#include <metal_stdlib>
using namespace metal;

struct VertexIn {
    float2 position [[attribute(0)]];
    float2 uv [[attribute(1)]];
    float4 tint [[attribute(2)]];
};

struct VertexOut {
    float4 position [[position]];
    float2 uv [[user(locn0)]];
    float4 tint [[user(locn1)]];
};

vertex VertexOut vertexShader(VertexIn input [[stage_in]]) {
    VertexOut output;
    output.position = float4(input.position, 0.0, 1.0);
    output.uv = input.uv;
    output.tint = input.tint;
    return output;
}

fragment float4 fragmentShader(
    VertexOut input [[stage_in]],
    texture2d<float> tex [[texture(0)]],
    sampler tex_sampler [[sampler(0)]]
) {
    return tex.sample(tex_sampler, input.uv) * input.tint;
}
"#;

#[repr(C)]
#[derive(Clone, Copy, Debug, Default, PartialEq)]
struct Vertex {
    position: [f32; 2],
    uv: [f32; 2],
    tint: [f32; 4],
}

struct TextureRecord {
    id: TextureId,
    width: u32,
    height: u32,
}

struct TextureSlot {
    generation: u32,
    resource: Option<TextureRecord>,
}

/// Backend Miniquad com ciclo de vida explícito dos recursos.
pub struct MiniquadRenderBackend {
    context: Box<dyn RenderingBackend>,
    shader: ShaderId,
    pipeline: Pipeline,
    vertex_buffer: BufferId,
    index_buffer: BufferId,
    textures: Vec<TextureSlot>,
    shutdown: bool,
}

impl MiniquadRenderBackend {
    /// Inicializa shader, pipeline e buffers no contexto gráfico já criado.
    pub fn new(mut context: Box<dyn RenderingBackend>) -> Result<Self, RenderError> {
        let shader_source = match context.info().backend {
            Backend::OpenGl => ShaderSource::Glsl {
                vertex: VERTEX_SHADER_GLSL,
                fragment: FRAGMENT_SHADER_GLSL,
            },
            Backend::Metal => ShaderSource::Msl {
                program: SHADER_METAL,
            },
        };
        let shader = context
            .new_shader(
                shader_source,
                ShaderMeta {
                    images: vec!["tex".to_owned()],
                    uniforms: UniformBlockLayout {
                        uniforms: Vec::new(),
                    },
                },
            )
            .map_err(|_| RenderError::BackendFailure)?;

        let pipeline = context.new_pipeline(
            &[BufferLayout::default()],
            &[
                VertexAttribute::new("in_pos", VertexFormat::Float2),
                VertexAttribute::new("in_uv", VertexFormat::Float2),
                VertexAttribute::new("in_tint", VertexFormat::Float4),
            ],
            shader,
            PipelineParams {
                primitive_type: PrimitiveType::Triangles,
                color_blend: Some(BlendState::new(
                    Equation::Add,
                    BlendFactor::Value(BlendValue::SourceAlpha),
                    BlendFactor::OneMinusValue(BlendValue::SourceAlpha),
                )),
                alpha_blend: Some(BlendState::new(
                    Equation::Add,
                    BlendFactor::Zero,
                    BlendFactor::One,
                )),
                ..PipelineParams::default()
            },
        );

        let initial_vertices = vec![Vertex::default(); MAX_BATCH_SPRITES * 4];
        let vertex_buffer = context.new_buffer(
            BufferType::VertexBuffer,
            BufferUsage::Stream,
            BufferSource::slice(&initial_vertices),
        );
        let mut indices = Vec::with_capacity(MAX_BATCH_SPRITES * 6);
        for sprite_index in 0..MAX_BATCH_SPRITES {
            let base = u16::try_from(sprite_index * 4)
                .expect("batch vertex indices fit in u16");
            indices.extend_from_slice(&[base, base + 1, base + 2, base, base + 2, base + 3]);
        }
        let index_buffer = context.new_buffer(
            BufferType::IndexBuffer,
            BufferUsage::Immutable,
            BufferSource::slice(&indices),
        );

        Ok(Self {
            context,
            shader,
            pipeline,
            vertex_buffer,
            index_buffer,
            textures: Vec::new(),
            shutdown: false,
        })
    }

    /// Libera explicitamente texturas, buffers, pipeline e shader.
    /// Deve ser chamado enquanto o contexto gráfico ainda está válido.
    pub fn shutdown(&mut self) {
        if self.shutdown {
            return;
        }

        for slot in &mut self.textures {
            if let Some(resource) = slot.resource.take() {
                self.context.delete_texture(resource.id);
                slot.generation = slot.generation.wrapping_add(1).max(1);
            }
        }
        self.context.delete_buffer(self.vertex_buffer);
        self.context.delete_buffer(self.index_buffer);
        self.context.delete_pipeline(self.pipeline);
        self.context.delete_shader(self.shader);
        self.shutdown = true;
    }

    fn texture_record(&self, handle: TextureHandle) -> Result<&TextureRecord, RenderError> {
        let slot = self
            .textures
            .get(handle.slot() as usize)
            .ok_or(RenderError::InvalidTextureHandle)?;
        if slot.generation != handle.generation() {
            return Err(RenderError::InvalidTextureHandle);
        }
        slot.resource
            .as_ref()
            .ok_or(RenderError::InvalidTextureHandle)
    }

    fn validate_frame_textures(&self, frame: &RenderFrame<'_>) -> Result<(), RenderError> {
        for command in frame.commands {
            let RenderCommand::Sprite(sprite) = command;
            let texture = self.texture_record(sprite.texture)?;
            if !sprite.source.fits(texture.width, texture.height) {
                return Err(RenderError::TextureRegionOutOfBounds);
            }
        }
        Ok(())
    }

    fn flush_batch(&mut self, texture: TextureId, vertices: &[Vertex]) {
        if vertices.is_empty() {
            return;
        }
        self.context
            .buffer_update(self.vertex_buffer, BufferSource::slice(vertices));
        self.context.apply_pipeline(&self.pipeline);
        self.context.apply_bindings_from_slice(
            &[self.vertex_buffer],
            self.index_buffer,
            &[texture],
        );
        let index_count = i32::try_from(vertices.len() / 4 * 6)
            .expect("sprite batch index count fits in i32");
        self.context.draw(0, index_count, 1);
    }
}

impl RenderBackend for MiniquadRenderBackend {
    fn create_texture(
        &mut self,
        descriptor: TextureDescriptor,
        rgba8: &[u8],
    ) -> Result<TextureHandle, RenderError> {
        if self.shutdown {
            return Err(RenderError::BackendFailure);
        }
        validate_texture_data(descriptor, rgba8)?;

        let filter = match descriptor.filter {
            TextureFilter::Nearest => FilterMode::Nearest,
            TextureFilter::Linear => FilterMode::Linear,
        };
        let wrap = match descriptor.wrap {
            TextureWrap::ClampToEdge => MiniquadTextureWrap::Clamp,
            TextureWrap::Repeat => MiniquadTextureWrap::Repeat,
        };
        let params = TextureParams {
            kind: TextureKind::Texture2D,
            format: TextureFormat::RGBA8,
            wrap,
            min_filter: filter,
            mag_filter: filter,
            mipmap_filter: miniquad::MipmapFilterMode::None,
            width: descriptor.width,
            height: descriptor.height,
            allocate_mipmaps: false,
            sample_count: 1,
        };
        let id =
            self.context
                .new_texture(TextureAccess::Static, TextureSource::Bytes(rgba8), params);

        let slot_index = self
            .textures
            .iter()
            .position(|slot| slot.resource.is_none())
            .unwrap_or(self.textures.len());
        if slot_index == self.textures.len() {
            self.textures.push(TextureSlot {
                generation: 1,
                resource: None,
            });
        }
        let slot = &mut self.textures[slot_index];
        slot.resource = Some(TextureRecord {
            id,
            width: descriptor.width,
            height: descriptor.height,
        });
        Ok(TextureHandle::from_parts(
            u32::try_from(slot_index).map_err(|_| RenderError::SizeOverflow)?,
            slot.generation,
        ))
    }

    fn update_texture(
        &mut self,
        texture: TextureHandle,
        region: TextureRegion,
        rgba8: &[u8],
    ) -> Result<(), RenderError> {
        if self.shutdown {
            return Err(RenderError::BackendFailure);
        }
        validate_region_data(region, rgba8)?;
        let (texture_id, texture_width, texture_height) = {
            let record = self.texture_record(texture)?;
            (record.id, record.width, record.height)
        };
        if !region.fits(texture_width, texture_height) {
            return Err(RenderError::TextureRegionOutOfBounds);
        }
        let x = i32::try_from(region.x).map_err(|_| RenderError::SizeOverflow)?;
        let y = i32::try_from(region.y).map_err(|_| RenderError::SizeOverflow)?;
        let width = i32::try_from(region.width).map_err(|_| RenderError::SizeOverflow)?;
        let height = i32::try_from(region.height).map_err(|_| RenderError::SizeOverflow)?;
        self.context
            .texture_update_part(texture_id, x, y, width, height, rgba8);
        Ok(())
    }

    fn destroy_texture(&mut self, texture: TextureHandle) -> Result<(), RenderError> {
        if self.shutdown {
            return Err(RenderError::BackendFailure);
        }
        let slot = self
            .textures
            .get_mut(texture.slot() as usize)
            .ok_or(RenderError::InvalidTextureHandle)?;
        if slot.generation != texture.generation() {
            return Err(RenderError::InvalidTextureHandle);
        }
        let resource = slot
            .resource
            .take()
            .ok_or(RenderError::InvalidTextureHandle)?;
        self.context.delete_texture(resource.id);
        slot.generation = slot.generation.wrapping_add(1).max(1);
        Ok(())
    }

    fn render_frame(&mut self, frame: &RenderFrame<'_>) -> Result<(), RenderError> {
        if self.shutdown {
            return Err(RenderError::BackendFailure);
        }
        frame.validate()?;
        self.validate_frame_textures(frame)?;

        let viewport = frame.viewport;
        let x = i32::try_from(viewport.x).map_err(|_| RenderError::SizeOverflow)?;
        let y = i32::try_from(viewport.y).map_err(|_| RenderError::SizeOverflow)?;
        let width = i32::try_from(viewport.width).map_err(|_| RenderError::SizeOverflow)?;
        let height = i32::try_from(viewport.height).map_err(|_| RenderError::SizeOverflow)?;
        let clear = frame.clear_color;
        self.context
            .begin_default_pass(miniquad::PassAction::clear_color(
                f32::from(clear.r) / 255.0,
                f32::from(clear.g) / 255.0,
                f32::from(clear.b) / 255.0,
                f32::from(clear.a) / 255.0,
            ));
        self.context.apply_viewport(x, y, width, height);

        for (start, end) in sprite_batch_ranges(frame.commands, MAX_BATCH_SPRITES) {
            let RenderCommand::Sprite(first) = frame.commands[start];
            let (texture_id, texture_width, texture_height) = {
                let texture = self.texture_record(first.texture)?;
                (texture.id, texture.width, texture.height)
            };
            let mut vertices = Vec::with_capacity((end - start) * 4);
            for command in &frame.commands[start..end] {
                let RenderCommand::Sprite(sprite) = command;
                let built = build_vertices(*sprite, texture_width, texture_height, viewport)?;
                vertices.extend_from_slice(&built);
            }
            self.flush_batch(texture_id, &vertices);
        }

        self.context.end_render_pass();
        self.context.commit_frame();
        Ok(())
    }
}


fn sprite_batch_ranges(commands: &[RenderCommand], max_batch_sprites: usize) -> Vec<(usize, usize)> {
    if max_batch_sprites == 0 {
        return Vec::new();
    }
    let mut ranges = Vec::new();
    let mut start = 0;
    while start < commands.len() {
        let RenderCommand::Sprite(first) = commands[start];
        let texture = first.texture;
        let mut end = start + 1;
        while end < commands.len() && end - start < max_batch_sprites {
            let RenderCommand::Sprite(next) = commands[end];
            if next.texture != texture {
                break;
            }
            end += 1;
        }
        ranges.push((start, end));
        start = end;
    }
    ranges
}

fn build_vertices(
    sprite: SpriteDraw,
    texture_width: u32,
    texture_height: u32,
    viewport: crate::RenderViewport,
) -> Result<[Vertex; 4], RenderError> {
    if !sprite.source.fits(texture_width, texture_height) {
        return Err(RenderError::TextureRegionOutOfBounds);
    }
    if !viewport.is_valid() {
        return Err(RenderError::InvalidViewport);
    }

    let source = sprite.source;
    let u_left = source.x as f32 / texture_width as f32;
    let u_right = (source.x + source.width) as f32 / texture_width as f32;
    let v_top = source.y as f32 / texture_height as f32;
    let v_bottom = (source.y + source.height) as f32 / texture_height as f32;
    let (u0, u1) = if sprite.flip_x {
        (u_right, u_left)
    } else {
        (u_left, u_right)
    };
    let (v0, v1) = if sprite.flip_y {
        (v_bottom, v_top)
    } else {
        (v_top, v_bottom)
    };

    let destination = sprite.destination;
    let pivot_x = destination.x + destination.width * sprite.pivot[0];
    let pivot_y = destination.y + destination.height * sprite.pivot[1];
    let (sin, cos) = sprite.rotation_radians.sin_cos();
    let corners = [
        (destination.x, destination.y, u0, v0),
        (destination.x + destination.width, destination.y, u1, v0),
        (
            destination.x + destination.width,
            destination.y + destination.height,
            u1,
            v1,
        ),
        (destination.x, destination.y + destination.height, u0, v1),
    ];
    let tint = [
        f32::from(sprite.tint.r) / 255.0,
        f32::from(sprite.tint.g) / 255.0,
        f32::from(sprite.tint.b) / 255.0,
        f32::from(sprite.tint.a) / 255.0,
    ];

    let mut vertices = [Vertex::default(); 4];
    for (index, (x, y, u, v)) in corners.into_iter().enumerate() {
        let dx = x - pivot_x;
        let dy = y - pivot_y;
        // Em tela Y-down, ângulo positivo gira no sentido horário.
        let rotated_x = pivot_x + dx * cos - dy * sin - viewport.x as f32;
        let rotated_y = pivot_y + dx * sin + dy * cos - viewport.y as f32;
        let ndc_x = rotated_x / viewport.width as f32 * 2.0 - 1.0;
        let ndc_y = 1.0 - rotated_y / viewport.height as f32 * 2.0;
        vertices[index] = Vertex {
            position: [ndc_x, ndc_y],
            uv: [u, v],
            tint,
        };
    }
    Ok(vertices)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Color, ScreenRect};

    fn test_sprite() -> SpriteDraw {
        SpriteDraw {
            texture: TextureHandle::from_parts(0, 1),
            source: TextureRegion::new(0, 0, 8, 4),
            destination: ScreenRect::new(10.0, 20.0, 8.0, 4.0),
            pivot: [0.5, 0.5],
            rotation_radians: 0.0,
            tint: Color::WHITE,
            flip_x: false,
            flip_y: false,
        }
    }

    #[test]
    fn batches_only_consecutive_matching_textures_and_respects_capacity() {
        let a = TextureHandle::from_parts(0, 1);
        let b = TextureHandle::from_parts(1, 1);
        let commands = [
            RenderCommand::Sprite(test_sprite_with_texture(a)),
            RenderCommand::Sprite(test_sprite_with_texture(a)),
            RenderCommand::Sprite(test_sprite_with_texture(b)),
            RenderCommand::Sprite(test_sprite_with_texture(a)),
            RenderCommand::Sprite(test_sprite_with_texture(a)),
            RenderCommand::Sprite(test_sprite_with_texture(a)),
        ];
        assert_eq!(
            sprite_batch_ranges(&commands, 2),
            vec![(0, 2), (2, 3), (3, 5), (5, 6)]
        );
        assert!(sprite_batch_ranges(&commands, 0).is_empty());
    }

    fn test_sprite_with_texture(texture: TextureHandle) -> SpriteDraw {
        SpriteDraw {
            texture,
            ..test_sprite()
        }
    }

    #[test]
    fn sprite_vertices_map_top_left_screen_to_top_left_clip() {
        let vertices = build_vertices(
            test_sprite(),
            8,
            4,
            crate::RenderViewport::new(0, 0, 100, 100),
        )
        .unwrap();
        assert_eq!(vertices[0].position, [-0.8, 0.6]);
        assert_eq!(vertices[0].uv, [0.0, 0.0]);
        assert_eq!(vertices[2].position, [-0.64, 0.52]);
    }

    #[test]
    fn sprite_flip_reverses_texture_coordinates_without_moving_geometry() {
        let mut sprite = test_sprite();
        sprite.flip_x = true;
        sprite.flip_y = true;
        let vertices =
            build_vertices(sprite, 8, 4, crate::RenderViewport::new(0, 0, 100, 100)).unwrap();
        assert_eq!(vertices[0].uv, [1.0, 1.0]);
        assert_eq!(vertices[2].uv, [0.0, 0.0]);
        assert_eq!(vertices[0].position, [-0.8, 0.6]);
    }

    #[test]
    fn sprite_rotation_uses_clockwise_screen_coordinates() {
        let mut sprite = test_sprite();
        sprite.rotation_radians = std::f32::consts::FRAC_PI_2;
        let vertices =
            build_vertices(sprite, 8, 4, crate::RenderViewport::new(0, 0, 100, 100)).unwrap();
        assert!((vertices[0].position[0] + 0.68).abs() < 0.0001);
        assert!((vertices[0].position[1] - 0.64).abs() < 0.0001);
    }

    #[test]
    fn sprite_source_outside_texture_is_rejected() {
        let result = build_vertices(
            test_sprite(),
            4,
            4,
            crate::RenderViewport::new(0, 0, 100, 100),
        );
        assert_eq!(result, Err(RenderError::TextureRegionOutOfBounds));
    }
}
