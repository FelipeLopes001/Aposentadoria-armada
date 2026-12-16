//! Tipos e contratos portáveis. Sem I/O, janela, DOM ou APIs de SO.

pub const ENGINE_NAME: &str = "Aposentadoria Armada Engine";

/// Configuração global da engine.
///
/// A estrutura começa sem opções porque frequência de simulação, limites de
/// catch-up e políticas de tempo serão definidas nas subtarefas do relógio.
/// O atributo non_exhaustive permite adicionar opções sem quebrar consumidores.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
#[non_exhaustive]
pub struct EngineConfig {}

/// Estado de alto nível do ciclo de vida da engine.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EngineState {
    Created,
    Initialized,
    Running,
    Paused,
    Stopping,
    Stopped,
    Failed,
}

/// Erros de contrato da engine, independentes de plataforma.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EngineError {
    InvalidStateTransition { from: EngineState, to: EngineState },
}

/// Controla transições de estado sem executar I/O ou acessar o runtime gráfico.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct EngineLifecycle {
    state: EngineState,
}

impl Default for EngineLifecycle {
    fn default() -> Self {
        Self::new()
    }
}

impl EngineLifecycle {
    /// Cria um ciclo de vida ainda não inicializado.
    #[must_use]
    pub const fn new() -> Self {
        Self {
            state: EngineState::Created,
        }
    }

    /// Retorna o estado atual.
    #[must_use]
    pub const fn state(&self) -> EngineState {
        self.state
    }

    /// Tenta avançar para um novo estado, validando o contrato de transição.
    pub fn transition(&mut self, next: EngineState) -> Result<(), EngineError> {
        let allowed = matches!(
            (self.state, next),
            (EngineState::Created, EngineState::Initialized)
                | (EngineState::Created, EngineState::Stopping)
                | (EngineState::Created, EngineState::Failed)
                | (EngineState::Initialized, EngineState::Running)
                | (EngineState::Initialized, EngineState::Stopping)
                | (EngineState::Initialized, EngineState::Failed)
                | (EngineState::Running, EngineState::Paused)
                | (EngineState::Running, EngineState::Stopping)
                | (EngineState::Running, EngineState::Failed)
                | (EngineState::Paused, EngineState::Running)
                | (EngineState::Paused, EngineState::Stopping)
                | (EngineState::Paused, EngineState::Failed)
                | (EngineState::Stopping, EngineState::Stopped)
                | (EngineState::Stopping, EngineState::Failed)
                | (EngineState::Failed, EngineState::Stopping)
        );

        if !allowed {
            return Err(EngineError::InvalidStateTransition {
                from: self.state,
                to: next,
            });
        }

        self.state = next;
        Ok(())
    }
}

/// Número lógico de atualizações da simulação, independente de FPS.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord)]
pub struct Tick(u64);

impl Tick {
    #[must_use]
    pub const fn get(self) -> u64 {
        self.0
    }
}

/// Frequência configurada de atualizações fixas por segundo.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TickRate(core::num::NonZeroU32);

impl TickRate {
    pub fn new(ticks_per_second: u32) -> Result<Self, ClockError> {
        core::num::NonZeroU32::new(ticks_per_second)
            .map(Self)
            .ok_or(ClockError::ZeroTickRate)
    }

    #[must_use]
    pub const fn ticks_per_second(self) -> u32 {
        self.0.get()
    }
}

/// Erros do relógio lógico.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ClockError {
    ZeroTickRate,
    TickCounterOverflow,
}

/// Resultado de um avanço do relógio lógico.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TickAdvance {
    pub ticks_due: u64,
    pub current_tick: Tick,
}

/// Relógio headless que recebe tempo decorrido do chamador.
///
/// O acumulador usa unidades racionais de nanossegundo × frequência, evitando
/// arredondar a duração de cada tick e acumular drift ao longo do tempo.
/// Não consulta relógio de parede e não limita catch-up; esse limite pertence
/// à camada de runtime (etapa 0.3.3).
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct SimulationClock {
    rate: TickRate,
    tick: Tick,
    accumulated_units: u128,
}

impl SimulationClock {
    #[must_use]
    pub const fn new(rate: TickRate) -> Self {
        Self {
            rate,
            tick: Tick(0),
            accumulated_units: 0,
        }
    }

    #[must_use]
    pub const fn current_tick(&self) -> Tick {
        self.tick
    }

    #[must_use]
    pub const fn rate(&self) -> TickRate {
        self.rate
    }

    /// Injeta uma duração e retorna quantos passos fixos ficaram disponíveis.
    ///
    /// Em caso de overflow, o estado do relógio permanece inalterado.
    pub fn advance(&mut self, elapsed: core::time::Duration) -> Result<TickAdvance, ClockError> {
        const NANOS_PER_SECOND: u128 = 1_000_000_000;

        let added_units = elapsed.as_nanos() * u128::from(self.rate.ticks_per_second());
        let total_units = self.accumulated_units + added_units;
        let due = total_units / NANOS_PER_SECOND;
        let due = u64::try_from(due).map_err(|_| ClockError::TickCounterOverflow)?;
        let next_tick = self
            .tick
            .0
            .checked_add(due)
            .ok_or(ClockError::TickCounterOverflow)?;

        self.accumulated_units = total_units % NANOS_PER_SECOND;
        self.tick = Tick(next_tick);

        Ok(TickAdvance {
            ticks_due: due,
            current_tick: self.tick,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::{
        ClockError, EngineConfig, EngineError, EngineLifecycle, EngineState, SimulationClock, Tick,
        TickRate,
    };
    use core::time::Duration;

    #[test]
    fn lifecycle_starts_created_and_config_is_defaultable() {
        let lifecycle = EngineLifecycle::new();
        assert_eq!(lifecycle.state(), EngineState::Created);
        assert_eq!(EngineConfig::default(), EngineConfig {});
    }

    #[test]
    fn lifecycle_accepts_normal_start_pause_resume_and_shutdown() {
        let mut lifecycle = EngineLifecycle::new();

        for state in [
            EngineState::Initialized,
            EngineState::Running,
            EngineState::Paused,
            EngineState::Running,
            EngineState::Stopping,
            EngineState::Stopped,
        ] {
            assert_eq!(lifecycle.transition(state), Ok(()));
            assert_eq!(lifecycle.state(), state);
        }
    }

    #[test]
    fn lifecycle_rejects_skipping_initialization() {
        let mut lifecycle = EngineLifecycle::new();

        assert_eq!(
            lifecycle.transition(EngineState::Running),
            Err(EngineError::InvalidStateTransition {
                from: EngineState::Created,
                to: EngineState::Running,
            })
        );
        assert_eq!(lifecycle.state(), EngineState::Created);
    }

    #[test]
    fn failed_lifecycle_can_enter_cleanup_but_cannot_restart() {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Failed).unwrap();

        assert_eq!(lifecycle.transition(EngineState::Stopping), Ok(()));
        assert_eq!(lifecycle.transition(EngineState::Stopped), Ok(()));
        assert!(lifecycle.transition(EngineState::Running).is_err());
    }

    #[test]
    fn tick_rate_rejects_zero_and_accepts_positive_values() {
        assert_eq!(TickRate::new(0), Err(ClockError::ZeroTickRate));
        assert_eq!(TickRate::new(60).unwrap().ticks_per_second(), 60);
    }

    #[test]
    fn simulation_clock_waits_for_a_complete_fixed_step() {
        let mut clock = SimulationClock::new(TickRate::new(10).unwrap());

        let first = clock.advance(Duration::from_millis(99)).unwrap();
        assert_eq!(first.ticks_due, 0);
        assert_eq!(first.current_tick, Tick(0));

        let second = clock.advance(Duration::from_millis(1)).unwrap();
        assert_eq!(second.ticks_due, 1);
        assert_eq!(second.current_tick, Tick(1));
    }

    #[test]
    fn simulation_clock_can_produce_multiple_ticks_from_one_delta() {
        let mut clock = SimulationClock::new(TickRate::new(20).unwrap());
        let advance = clock.advance(Duration::from_millis(175)).unwrap();

        assert_eq!(advance.ticks_due, 3);
        assert_eq!(advance.current_tick, Tick(3));
    }

    #[test]
    fn fractional_tick_durations_do_not_accumulate_rounding_drift() {
        let mut clock = SimulationClock::new(TickRate::new(60).unwrap());

        for index in 0..60 {
            let nanos = if index < 40 { 16_666_667 } else { 16_666_666 };
            clock.advance(Duration::from_nanos(nanos)).unwrap();
        }

        assert_eq!(clock.current_tick(), Tick(60));
    }

    #[test]
    fn equivalent_elapsed_sequences_produce_the_same_tick_state() {
        let rate = TickRate::new(60).unwrap();
        let mut one_delta = SimulationClock::new(rate);
        let mut split_deltas = SimulationClock::new(rate);

        one_delta.advance(Duration::from_secs(1)).unwrap();
        for _ in 0..60 {
            split_deltas
                .advance(Duration::from_nanos(16_666_666))
                .unwrap();
        }
        split_deltas.advance(Duration::from_nanos(40)).unwrap();

        assert_eq!(one_delta, split_deltas);
    }

    #[test]
    fn overflow_does_not_mutate_clock_state() {
        let mut clock = SimulationClock::new(TickRate::new(1).unwrap());
        clock.advance(Duration::from_secs(1)).unwrap();
        let before = clock.clone();

        assert_eq!(
            clock.advance(Duration::MAX),
            Err(ClockError::TickCounterOverflow)
        );
        assert_eq!(clock, before);
    }

    #[test]
    fn stopped_lifecycle_is_terminal() {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Stopping).unwrap();
        lifecycle.transition(EngineState::Stopped).unwrap();

        assert!(lifecycle.transition(EngineState::Running).is_err());
        assert_eq!(lifecycle.state(), EngineState::Stopped);
    }
}
