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
    InvalidStateTransition {
        from: EngineState,
        to: EngineState,
    },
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

#[cfg(test)]
mod tests {
    use super::{EngineConfig, EngineError, EngineLifecycle, EngineState};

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
    fn stopped_lifecycle_is_terminal() {
        let mut lifecycle = EngineLifecycle::new();
        lifecycle.transition(EngineState::Stopping).unwrap();
        lifecycle.transition(EngineState::Stopped).unwrap();

        assert!(lifecycle.transition(EngineState::Running).is_err());
        assert_eq!(lifecycle.state(), EngineState::Stopped);
    }
}
