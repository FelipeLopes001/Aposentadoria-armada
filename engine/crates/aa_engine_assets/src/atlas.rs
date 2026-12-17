//! Catálogo de atlas e regiões nomeadas, sem dependência de renderer ou plataforma.

use std::collections::{BTreeMap, BTreeSet};

use serde_json::{Map, Value};

pub const SUPPORTED_SPRITEKILN_FORMAT: u32 = 1;

/// Retângulo inteiro em pixels dentro de uma imagem.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct PixelRect {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

impl PixelRect {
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
    pub fn fits(self, width: u32, height: u32) -> bool {
        self.width > 0
            && self.height > 0
            && self
                .x
                .checked_add(self.width)
                .is_some_and(|right| right <= width)
            && self
                .y
                .checked_add(self.height)
                .is_some_and(|bottom| bottom <= height)
    }
}

/// Tamanho lógico original de um frame antes de trim.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct PixelSize {
    pub width: u32,
    pub height: u32,
}

/// Região nomeada do atlas. Os retângulos preservam as coordenadas do JSON
/// SpriteKiln/Aseprite; rotação e trim são registrados, não descartados.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct AtlasRegion {
    pub name: String,
    pub texture_rect: PixelRect,
    pub sprite_source_rect: PixelRect,
    pub source_size: PixelSize,
    pub duration_ms: u32,
    pub rotated: bool,
    pub trimmed: bool,
}

/// Metadados de um atlas individual exportado pelo SpriteKiln.
#[derive(Clone, Debug, PartialEq)]
pub struct SpriteAtlas {
    pub name: String,
    pub image_file: String,
    pub width: u32,
    pub height: u32,
    pub frame_size: u32,
    /// Pivô em pixels do frame original, com origem no canto superior esquerdo.
    pub pivot: [f32; 2],
    pub directions: Vec<String>,
    pub normal_map: Option<String>,
    pub emissive_map: Option<String>,
    pub regions: BTreeMap<String, AtlasRegion>,
}

/// Erros de parsing e validação dos metadados de atlas.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum AssetError {
    InvalidJson,
    MissingField(&'static str),
    InvalidField(&'static str),
    UnsupportedSpriteKilnFormat(u32),
    UnsupportedImageFormat(String),
    UnsafeAssetFilename(&'static str),
    EmptyAtlas,
    InvalidPivot,
    InvalidFrame(String),
    FrameOutsideAtlas(String),
    SourceOutsideOriginalFrame(String),
    FrameDimensionMismatch(String),
    InvalidFrameDuration(String),
    ImageDimensionsMismatch {
        expected_width: u32,
        expected_height: u32,
        actual_width: u32,
        actual_height: u32,
    },
}

impl SpriteAtlas {
    /// Faz parse do JSON exportado pelo SpriteKiln e valida os campos geométricos.
    ///
    /// Campos extras (animações, sockets, eventos, camera e tags) são tolerados
    /// para que o formato possa evoluir sem quebrar o catálogo de regiões.
    pub fn parse_json(json: &str) -> Result<Self, AssetError> {
        let root: Value = serde_json::from_str(json).map_err(|_| AssetError::InvalidJson)?;
        let meta = object_field(&root, "meta")?;
        let kiln = object_field(&root, "spritekiln")?;
        let frames = object_field(&root, "frames")?;

        let app = string_field(meta, "app")?;
        if app != "spritekiln" {
            return Err(AssetError::InvalidField("meta.app"));
        }
        let image_format = string_field(meta, "format")?;
        if image_format != "RGBA8888" {
            return Err(AssetError::UnsupportedImageFormat(image_format.to_owned()));
        }

        let format = u32_field(kiln, "format")?;
        if format != SUPPORTED_SPRITEKILN_FORMAT {
            return Err(AssetError::UnsupportedSpriteKilnFormat(format));
        }

        let name = string_field(kiln, "name")?;
        if !is_safe_identifier(name) {
            return Err(AssetError::InvalidField("spritekiln.name"));
        }
        let image_file = safe_filename(string_field(meta, "image")?, "meta.image")?;
        let (width, height) = size_fields(map_field(meta, "size")?)?;
        let frame_size = u32_field(kiln, "frame_size")?;
        if frame_size == 0 {
            return Err(AssetError::InvalidField("spritekiln.frame_size"));
        }

        let pivot_object = map_field(kiln, "pivot")?;
        let pivot = [
            finite_f32_field(pivot_object, "x")?,
            finite_f32_field(pivot_object, "y")?,
        ];
        if pivot[0] < 0.0
            || pivot[1] < 0.0
            || pivot[0] > frame_size as f32
            || pivot[1] > frame_size as f32
        {
            return Err(AssetError::InvalidPivot);
        }

        let directions = string_array_field(kiln, "directions")?;
        if directions.is_empty() {
            return Err(AssetError::InvalidField("spritekiln.directions"));
        }
        let mut direction_set = BTreeSet::new();
        if directions
            .iter()
            .any(|direction| !direction_set.insert(direction.clone()))
        {
            return Err(AssetError::InvalidField("spritekiln.directions"));
        }

        if frames.is_empty() {
            return Err(AssetError::EmptyAtlas);
        }
        let mut regions = BTreeMap::new();
        for (region_name, frame_value) in frames {
            if region_name.is_empty() {
                return Err(AssetError::InvalidFrame(region_name.clone()));
            }
            let region = parse_region(region_name, frame_value, width, height)?;
            regions.insert(region_name.clone(), region);
        }

        let normal_map = optional_filename(kiln, "normal_map")?;
        let emissive_map = optional_filename(kiln, "emissive_map")?;

        Ok(Self {
            name: name.to_owned(),
            image_file,
            width,
            height,
            frame_size,
            pivot,
            directions,
            normal_map,
            emissive_map,
            regions,
        })
    }

    /// Confirma que as dimensões reais da imagem correspondem ao atlas JSON.
    /// A decodificação da imagem é responsabilidade do carregador de assets.
    pub fn validate_image_dimensions(
        &self,
        actual_width: u32,
        actual_height: u32,
    ) -> Result<(), AssetError> {
        if self.width != actual_width || self.height != actual_height {
            return Err(AssetError::ImageDimensionsMismatch {
                expected_width: self.width,
                expected_height: self.height,
                actual_width,
                actual_height,
            });
        }
        Ok(())
    }

    #[must_use]
    pub fn region(&self, name: &str) -> Option<&AtlasRegion> {
        self.regions.get(name)
    }

    /// Converte o pivô em pixels do frame para coordenadas normalizadas.
    #[must_use]
    pub fn pivot_normalized(&self) -> [f32; 2] {
        let divisor = self.frame_size as f32;
        [self.pivot[0] / divisor, self.pivot[1] / divisor]
    }
}

fn object_field<'a>(
    object: &'a Value,
    field: &'static str,
) -> Result<&'a Map<String, Value>, AssetError> {
    object
        .get(field)
        .and_then(Value::as_object)
        .ok_or(AssetError::MissingField(field))
}

fn map_field<'a>(
    object: &'a Map<String, Value>,
    field: &'static str,
) -> Result<&'a Map<String, Value>, AssetError> {
    object
        .get(field)
        .and_then(Value::as_object)
        .ok_or(AssetError::MissingField(field))
}

fn string_field<'a>(
    object: &'a Map<String, Value>,
    field: &'static str,
) -> Result<&'a str, AssetError> {
    object
        .get(field)
        .and_then(Value::as_str)
        .filter(|value| !value.is_empty())
        .ok_or(AssetError::MissingField(field))
}

fn u32_field(object: &Map<String, Value>, field: &'static str) -> Result<u32, AssetError> {
    object
        .get(field)
        .and_then(Value::as_u64)
        .and_then(|value| u32::try_from(value).ok())
        .ok_or(AssetError::InvalidField(field))
}

fn finite_f32_field(object: &Map<String, Value>, field: &'static str) -> Result<f32, AssetError> {
    let value = object
        .get(field)
        .and_then(Value::as_f64)
        .ok_or(AssetError::InvalidField(field))?;
    if !value.is_finite() || value < 0.0 || value > f64::from(f32::MAX) {
        return Err(AssetError::InvalidField(field));
    }
    Ok(value as f32)
}

fn size_fields(object: &Map<String, Value>) -> Result<(u32, u32), AssetError> {
    let width = u32_field(object, "w")?;
    let height = u32_field(object, "h")?;
    if width == 0 || height == 0 {
        return Err(AssetError::InvalidField("meta.size"));
    }
    Ok((width, height))
}

fn rect_fields(object: &Map<String, Value>) -> Result<PixelRect, AssetError> {
    Ok(PixelRect::new(
        u32_field(object, "x")?,
        u32_field(object, "y")?,
        u32_field(object, "w")?,
        u32_field(object, "h")?,
    ))
}

fn parse_region(
    name: &str,
    value: &Value,
    atlas_width: u32,
    atlas_height: u32,
) -> Result<AtlasRegion, AssetError> {
    let frame_object = object_field(value, "frame")?;
    let texture_rect = rect_fields(frame_object)?;
    if !texture_rect.fits(atlas_width, atlas_height) {
        return Err(AssetError::FrameOutsideAtlas(name.to_owned()));
    }

    let rotated = value
        .get("rotated")
        .and_then(Value::as_bool)
        .ok_or(AssetError::MissingField("frames.rotated"))?;
    let trimmed = value
        .get("trimmed")
        .and_then(Value::as_bool)
        .ok_or(AssetError::MissingField("frames.trimmed"))?;
    let sprite_source_rect = rect_fields(object_field(value, "spriteSourceSize")?)?;
    let (source_width, source_height) = size_fields(object_field(value, "sourceSize")?)?;
    if !sprite_source_rect.fits(source_width, source_height) {
        return Err(AssetError::SourceOutsideOriginalFrame(name.to_owned()));
    }

    let expected_frame_size = if rotated {
        (sprite_source_rect.height, sprite_source_rect.width)
    } else {
        (sprite_source_rect.width, sprite_source_rect.height)
    };
    if texture_rect.width != expected_frame_size.0 || texture_rect.height != expected_frame_size.1 {
        return Err(AssetError::FrameDimensionMismatch(name.to_owned()));
    }
    if !trimmed
        && (sprite_source_rect.x != 0
            || sprite_source_rect.y != 0
            || sprite_source_rect.width != source_width
            || sprite_source_rect.height != source_height)
    {
        return Err(AssetError::FrameDimensionMismatch(name.to_owned()));
    }

    let duration = value
        .get("duration")
        .and_then(Value::as_u64)
        .and_then(|duration| u32::try_from(duration).ok())
        .filter(|duration| *duration > 0)
        .ok_or_else(|| AssetError::InvalidFrameDuration(name.to_owned()))?;

    Ok(AtlasRegion {
        name: name.to_owned(),
        texture_rect,
        sprite_source_rect,
        source_size: PixelSize {
            width: source_width,
            height: source_height,
        },
        duration_ms: duration,
        rotated,
        trimmed,
    })
}

fn string_array_field(
    object: &Map<String, Value>,
    field: &'static str,
) -> Result<Vec<String>, AssetError> {
    let values = object
        .get(field)
        .and_then(Value::as_array)
        .ok_or(AssetError::MissingField(field))?;
    values
        .iter()
        .map(|value| {
            value
                .as_str()
                .filter(|value| !value.is_empty())
                .map(str::to_owned)
                .ok_or(AssetError::InvalidField(field))
        })
        .collect()
}

fn optional_filename(
    object: &Map<String, Value>,
    field: &'static str,
) -> Result<Option<String>, AssetError> {
    object
        .get(field)
        .map(|value| {
            value
                .as_str()
                .ok_or(AssetError::InvalidField(field))
                .and_then(|filename| safe_filename(filename, field))
        })
        .transpose()
}

fn safe_filename(value: &str, field: &'static str) -> Result<String, AssetError> {
    if value.is_empty()
        || value == "."
        || value == ".."
        || value.contains('/')
        || value.contains('\\')
        || value.contains(':')
    {
        return Err(AssetError::UnsafeAssetFilename(field));
    }
    Ok(value.to_owned())
}

fn is_safe_identifier(value: &str) -> bool {
    !value.is_empty()
        && value.chars().all(|character| {
            character.is_ascii_alphanumeric() || character == '_' || character == '-'
        })
}

#[cfg(test)]
mod tests {
    use super::*;

    const VALID_ATLAS: &str = r#"{
        "frames": {
            "idle_s_0": {
                "frame": {"x": 0, "y": 0, "w": 64, "h": 64},
                "rotated": false,
                "trimmed": false,
                "spriteSourceSize": {"x": 0, "y": 0, "w": 64, "h": 64},
                "sourceSize": {"w": 64, "h": 64},
                "duration": 150
            }
        },
        "meta": {
            "app": "spritekiln",
            "version": "0.4.0",
            "image": "hero.png",
            "format": "RGBA8888",
            "size": {"w": 64, "h": 64},
            "scale": "1",
            "frameTags": []
        },
        "spritekiln": {
            "format": 1,
            "generator": "spritekiln 0.4.0",
            "name": "hero",
            "frame_size": 64,
            "pivot": {"x": 32.0, "y": 52.5},
            "directions": ["s", "se"],
            "normal_map": "hero_normal.png",
            "emissive_map": "hero_emissive.png",
            "animations": {}
        }
    }"#;

    #[test]
    fn parses_real_checked_in_spritekiln_exports() {
        const PROTAGONIST: &str =
            include_str!("../../../../public/assets/characters/protagonist/protagonist.json");
        const GRASS_TILE: &str =
            include_str!("../../../../public/assets/environment/grass_tile/grass_tile.json");

        let protagonist = SpriteAtlas::parse_json(PROTAGONIST).unwrap();
        assert_eq!(protagonist.regions.len(), 112);
        assert_eq!((protagonist.width, protagonist.height), (512, 1024));
        assert_eq!(
            protagonist.normal_map.as_deref(),
            Some("protagonist_normal.png")
        );

        let grass = SpriteAtlas::parse_json(GRASS_TILE).unwrap();
        assert_eq!(grass.regions.len(), 1);
        assert_eq!(grass.frame_size, 48);
        assert_eq!(grass.pivot_normalized(), [0.5, 25.89 / 48.0]);
    }

    #[test]
    fn parses_every_checked_in_spritekiln_export() {
        let exports: [&str; 18] = [
            include_str!("../../../../public/assets/characters/protagonist/protagonist.json"),
            include_str!("../../../../public/assets/environment/apple_tree/apple_tree.json"),
            include_str!("../../../../public/assets/environment/cabin_body/cabin_body.json"),
            include_str!("../../../../public/assets/environment/cabin_roof/cabin_roof.json"),
            include_str!("../../../../public/assets/environment/dirt_path/dirt_path.json"),
            include_str!("../../../../public/assets/environment/farm_mailbox/farm_mailbox.json"),
            include_str!("../../../../public/assets/environment/farm_pickup/farm_pickup.json"),
            include_str!("../../../../public/assets/environment/farm_tree/farm_tree.json"),
            include_str!("../../../../public/assets/environment/farm_well/farm_well.json"),
            include_str!(
                "../../../../public/assets/environment/farm_workbench/farm_workbench.json"
            ),
            include_str!("../../../../public/assets/environment/fence_section/fence_section.json"),
            include_str!("../../../../public/assets/environment/gate_section/gate_section.json"),
            include_str!("../../../../public/assets/environment/grass_tile/grass_tile.json"),
            include_str!("../../../../public/assets/environment/grass_tuft/grass_tuft.json"),
            include_str!("../../../../public/assets/environment/grass_variant/grass_variant.json"),
            include_str!("../../../../public/assets/environment/pine_tree/pine_tree.json"),
            include_str!("../../../../public/assets/environment/rock_cluster/rock_cluster.json"),
            include_str!("../../../../public/assets/environment/terrain_mound/terrain_mound.json"),
        ];

        for (index, json) in exports.into_iter().enumerate() {
            let atlas = SpriteAtlas::parse_json(json)
                .unwrap_or_else(|error| panic!("SpriteKiln export {index} failed: {error:?}"));
            assert!(!atlas.regions.is_empty());
            atlas
                .validate_image_dimensions(atlas.width, atlas.height)
                .unwrap();
        }
    }

    #[test]
    fn parses_spritekiln_atlas_and_named_region() {
        let atlas = SpriteAtlas::parse_json(VALID_ATLAS).unwrap();
        assert_eq!(atlas.name, "hero");
        assert_eq!(atlas.image_file, "hero.png");
        assert_eq!((atlas.width, atlas.height), (64, 64));
        assert_eq!(atlas.pivot, [32.0, 52.5]);
        assert_eq!(atlas.normal_map.as_deref(), Some("hero_normal.png"));
        let region = atlas.region("idle_s_0").unwrap();
        assert_eq!(region.texture_rect, PixelRect::new(0, 0, 64, 64));
        assert_eq!(region.duration_ms, 150);
        assert!(!region.rotated && !region.trimmed);
    }

    #[test]
    fn accepts_trimmed_and_rotated_frame_metadata_without_losing_geometry() {
        let json = VALID_ATLAS
            .replace(
                r#""frame": {"x": 0, "y": 0, "w": 64, "h": 64}"#,
                r#""frame": {"x": 8, "y": 4, "w": 8, "h": 4}"#,
            )
            .replace(r#""rotated": false"#, r#""rotated": true"#)
            .replace(r#""trimmed": false"#, r#""trimmed": true"#)
            .replace(
                r#""spriteSourceSize": {"x": 0, "y": 0, "w": 64, "h": 64}"#,
                r#""spriteSourceSize": {"x": 1, "y": 2, "w": 4, "h": 8}"#,
            )
            .replace(
                r#""sourceSize": {"w": 64, "h": 64}"#,
                r#""sourceSize": {"w": 8, "h": 12}"#,
            )
            .replace(
                r#""size": {"w": 64, "h": 64}"#,
                r#""size": {"w": 32, "h": 32}"#,
            );
        let atlas = SpriteAtlas::parse_json(&json).unwrap();
        let region = atlas.region("idle_s_0").unwrap();
        assert!(region.rotated && region.trimmed);
        assert_eq!(region.texture_rect, PixelRect::new(8, 4, 8, 4));
        assert_eq!(region.sprite_source_rect, PixelRect::new(1, 2, 4, 8));
        assert_eq!(
            region.source_size,
            PixelSize {
                width: 8,
                height: 12
            }
        );
    }

    #[test]
    fn rejects_frame_outside_atlas_and_invalid_source_bounds() {
        let outside = VALID_ATLAS.replace(
            r#""frame": {"x": 0, "y": 0, "w": 64, "h": 64}"#,
            r#""frame": {"x": 1, "y": 0, "w": 64, "h": 64}"#,
        );
        assert_eq!(
            SpriteAtlas::parse_json(&outside),
            Err(AssetError::FrameOutsideAtlas("idle_s_0".to_owned()))
        );

        let source = VALID_ATLAS.replace(
            r#""spriteSourceSize": {"x": 0, "y": 0, "w": 64, "h": 64}"#,
            r#""spriteSourceSize": {"x": 1, "y": 0, "w": 64, "h": 64}"#,
        );
        assert_eq!(
            SpriteAtlas::parse_json(&source),
            Err(AssetError::SourceOutsideOriginalFrame(
                "idle_s_0".to_owned()
            ))
        );
    }

    #[test]
    fn rejects_unsupported_format_and_unsafe_paths() {
        let unsupported = VALID_ATLAS.replace(r#""format": 1"#, r#""format": 2"#);
        assert_eq!(
            SpriteAtlas::parse_json(&unsupported),
            Err(AssetError::UnsupportedSpriteKilnFormat(2))
        );

        let unsafe_path =
            VALID_ATLAS.replace(r#""image": "hero.png""#, r#""image": "../hero.png""#);
        assert_eq!(
            SpriteAtlas::parse_json(&unsafe_path),
            Err(AssetError::UnsafeAssetFilename("meta.image"))
        );
    }

    #[test]
    fn validates_image_dimensions_and_frame_duration() {
        let atlas = SpriteAtlas::parse_json(VALID_ATLAS).unwrap();
        assert_eq!(atlas.validate_image_dimensions(64, 64), Ok(()));
        assert_eq!(
            atlas.validate_image_dimensions(128, 64),
            Err(AssetError::ImageDimensionsMismatch {
                expected_width: 64,
                expected_height: 64,
                actual_width: 128,
                actual_height: 64
            })
        );

        let zero_duration = VALID_ATLAS.replace(r#""duration": 150"#, r#""duration": 0"#);
        assert_eq!(
            SpriteAtlas::parse_json(&zero_duration),
            Err(AssetError::InvalidFrameDuration("idle_s_0".to_owned()))
        );
    }

    #[test]
    fn rejects_empty_or_malformed_atlases_and_pivots() {
        let mut empty_value: Value = serde_json::from_str(VALID_ATLAS).unwrap();
        empty_value["frames"] = Value::Object(Map::new());
        let empty = empty_value.to_string();
        assert_eq!(SpriteAtlas::parse_json(&empty), Err(AssetError::EmptyAtlas));
        assert_eq!(SpriteAtlas::parse_json("{"), Err(AssetError::InvalidJson));

        let invalid_pivot = VALID_ATLAS.replace(r#""y": 52.5"#, r#""y": 90.0"#);
        assert_eq!(
            SpriteAtlas::parse_json(&invalid_pivot),
            Err(AssetError::InvalidPivot)
        );
    }
}
