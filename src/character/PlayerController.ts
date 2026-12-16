import type Phaser from 'phaser';
import type { Facing } from '../domain/save/GameState';
import {
  resolvePlayerMotion,
  type MovementIntent,
  type VisualDirection
} from '../domain/player/PlayerMotion';
import type { PlayerView } from './PlayerView';

export interface PlayerControllerState {
  visualDirection: VisualDirection;
  persistedFacing: Facing;
}

export class PlayerController {
  private state: PlayerControllerState;

  constructor(
    private readonly view: PlayerView,
    private readonly body: Phaser.Physics.Arcade.Body,
    initialFacing: Facing,
    initialDirection: VisualDirection = initialFacing === 'up' ? 'n'
      : initialFacing === 'down' ? 's' : initialFacing === 'left' ? 'w' : 'e',
    private readonly speed = 142
  ) {
    this.state = { visualDirection: initialDirection, persistedFacing: initialFacing };
  }

  update(intent: MovementIntent): PlayerControllerState {
    const motion = resolvePlayerMotion(intent, this.state.visualDirection, this.state.persistedFacing);
    this.state = {
      visualDirection: motion.visualDirection,
      persistedFacing: motion.persistedFacing
    };
    this.body.setVelocity(motion.intent.x * this.speed, motion.intent.y * this.speed);
    this.view.play(motion.animation, motion.visualDirection);
    this.view.sprite.setDepth(this.view.sprite.y);
    return { ...this.state };
  }

  stop(): void {
    this.body.setVelocity(0, 0);
    this.view.play('idle', this.state.visualDirection);
  }

  getState(): PlayerControllerState {
    return { ...this.state };
  }
}
