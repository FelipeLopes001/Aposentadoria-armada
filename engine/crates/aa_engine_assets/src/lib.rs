//! Catálogo, handles, validação e carregamento de recursos.
pub const CRATE_NAME: &str = "aa_engine_assets";

mod atlas;

pub use atlas::{
    AssetError, AtlasRegion, PixelRect, PixelSize, SpriteAtlas, SUPPORTED_SPRITEKILN_FORMAT,
};
