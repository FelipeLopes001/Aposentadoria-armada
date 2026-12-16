//! Composição específica do jogo; regras de gameplay serão implementadas depois.

use core::time::Duration;

use aa_engine_core::{
    CatchUpLimit, ClockError, EngineError, EngineLifecycle, EngineState, Tick, TickRate,
};
use aa_engine_sim::{FrameRunner, FrameRunnerError};

pub const DEFAULT_TICK_RATE: u32 = 60;
pub const DEFAULT_CATCH_UP_LIMIT: u32 = 8;

/// Erros ao construir ou avançar a composição do jogo.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GameRuntimeError {
    Engine(EngineError),
    Clock(ClockError),
    Frame(FrameRunnerError),
}

impl From<EngineError> for GameRuntimeError {
    fn from(error: EngineError) -> Self {
        Self::Engine(error)
    }
}
impl From<ClockError> for GameRuntimeError {
    fn from(error: ClockError) -> Self {
        Self::Clock(error)
    }
}
impl From<FrameRunnerError> for GameRuntimeError {
    fn from(error: FrameRunnerError) -> Self {
        Self::Frame(error)
    }
}

/// Composição compartilhada entre os hosts desktop e web. Não possui relógio:
/// recebe a duração calculada pelo adaptador de plataforma.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct GameRuntime {
    lifecycle: EngineLifecycle,
    frames: FrameRunner,
}

impl GameRuntime {
    pub fn new() -> Result<Self, GameRuntimeError> {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Initialized)?;
        lifecycle.transition(EngineState::Running)?;
        Ok(Self {
            lifecycle,
            frames: FrameRunner::new(
                TickRate::new(DEFAULT_TICK_RATE)?,
                CatchUpLimit::new(DEFAULT_CATCH_UP_LIMIT)?,
            ),
        })
    }

    /// Planeja a simulação para o delta monotônico fornecido pelo host.
    pub fn run_frame(
        &mut self,
        elapsed: Duration,
    ) -> Result<aa_engine_core::FramePlan, GameRuntimeError> {
        Ok(self.frames.run_frame(&self.lifecycle, elapsed)?)
    }

    #[must_use]
    pub const fn state(&self) -> EngineState {
        self.lifecycle.state()
    }
    #[must_use]
    pub const fn current_tick(&self) -> Tick {
        self.frames.current_tick()
    }
    #[must_use]
    pub const fn pending_ticks(&self) -> u64 {
        self.frames.pending_ticks()
    }
}

/// Mantido para verificar a ligação da composição inicial.
#[must_use]
pub const fn initialize() -> &'static str {
    aa_engine_core::ENGINE_NAME
}

#[cfg(test)]
mod tests {
    use super::{DEFAULT_CATCH_UP_LIMIT, DEFAULT_TICK_RATE, GameRuntime, initialize};
    use aa_engine_core::EngineState;
    use core::time::Duration;

    #[test]
    fn runtime_uses_approved_initial_simulation_defaults() {
        assert_eq!(DEFAULT_TICK_RATE, 60);
        assert_eq!(DEFAULT_CATCH_UP_LIMIT, 8);
        let runtime = GameRuntime::new().unwrap();
        assert_eq!(runtime.state(), EngineState::Running);
    }

    #[test]
    fn runtime_caps_a_long_frame_and_preserves_the_backlog() {
        let mut runtime = GameRuntime::new().unwrap();
        let plan = runtime.run_frame(Duration::from_secs(1)).unwrap();
        assert_eq!(plan.fixed_updates(), 8);
        assert_eq!(plan.pending_ticks(), 52);
        assert_eq!(runtime.current_tick().get(), 8);
        assert_eq!(runtime.pending_ticks(), 52);
    }

    #[test]
    fn zero_elapsed_frame_does_not_advance_authoritative_simulation() {
        let mut runtime = GameRuntime::new().unwrap();
        let before = runtime.current_tick();
        let plan = runtime.run_frame(Duration::ZERO).unwrap();
        assert_eq!(plan.fixed_updates(), 0);
        assert_eq!(runtime.current_tick(), before);
    }

    #[test]
    fn game_composition_still_links_all_engine_crates() {
        assert_eq!(initialize(), "Aposentadoria Armada Engine");
        assert_eq!(aa_engine_sim::CRATE_NAME, "aa_engine_sim");
        assert_eq!(aa_engine_render::CRATE_NAME, "aa_engine_render");
        assert_eq!(aa_engine_assets::CRATE_NAME, "aa_engine_assets");
        assert_eq!(aa_engine_platform::CRATE_NAME, "aa_engine_platform");
    }
}
