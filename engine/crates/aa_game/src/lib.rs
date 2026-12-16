//! Composição específica do jogo; gameplay será implementado nas etapas posteriores.
pub fn initialize() -> &'static str {
    aa_engine_core::ENGINE_NAME
}
#[cfg(test)]
mod tests {
    #[test]
    fn game_composition_links_engine_foundation() {
        assert_eq!(super::initialize(), "Aposentadoria Armada Engine");
        assert_eq!(aa_engine_sim::CRATE_NAME, "aa_engine_sim");
        assert_eq!(aa_engine_render::CRATE_NAME, "aa_engine_render");
        assert_eq!(aa_engine_assets::CRATE_NAME, "aa_engine_assets");
        assert_eq!(aa_engine_platform::CRATE_NAME, "aa_engine_platform");
    }
}
