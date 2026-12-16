import Phaser from 'phaser';
import { VISUAL_DIRECTIONS, type PlayerAnimationState, type VisualDirection } from '../domain/player/PlayerMotion';

const DIRECTIONS: readonly VisualDirection[] = VISUAL_DIRECTIONS;
const ANIMATIONS: readonly PlayerAnimationState[] = ['idle', 'walk'];

export class PlayerView {
  readonly sprite: Phaser.Physics.Arcade.Sprite;

  constructor(
    private readonly scene: Phaser.Scene,
    x: number,
    y: number
  ) {
    this.registerAnimations();
    this.sprite = scene.physics.add.sprite(x, y, 'protagonist', 'idle_s_0');
    this.sprite.setOrigin(0.5, 0.8189);
    this.sprite.setDepth(y);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setMaxVelocity(142, 142);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(22, 18);
    body.setOffset(21, 43);
    body.setDrag(0, 0);
    body.setBounce(0);
    this.play('idle', 's');
  }

  play(state: PlayerAnimationState, direction: VisualDirection): void {
    const key = `player-${state}-${direction}`;
    if (this.sprite.anims.currentAnim?.key !== key) this.sprite.play(key, true);
  }

  setWorldPosition(x: number, y: number): void {
    this.sprite.setPosition(x, y);
    this.sprite.setDepth(y);
  }

  destroy(): void {
    this.sprite.destroy();
  }

  private registerAnimations(): void {
    const texture = this.scene.textures.get('protagonist');
    const names = texture.getFrameNames();
    for (const state of ANIMATIONS) {
      for (const direction of DIRECTIONS) {
        const prefix = `${state}_${direction}_`;
        const frames = names
          .filter(name => name.startsWith(prefix))
          .sort((a, b) => Number(a.slice(prefix.length)) - Number(b.slice(prefix.length)))
          .map(key => ({ key: 'protagonist', frame: key }));
        if (frames.length === 0) {
          throw new Error(`Atlas do protagonista sem frames para ${prefix}`);
        }
        const key = `player-${state}-${direction}`;
        if (!this.scene.anims.exists(key)) {
          this.scene.anims.create({
            key,
            frames,
            frameRate: 1000 / 150,
            repeat: -1
          });
        }
      }
    }
  }
}
