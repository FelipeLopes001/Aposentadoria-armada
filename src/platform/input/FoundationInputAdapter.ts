import Phaser from 'phaser';

type DirectionKeys = Record<string, Phaser.Input.Keyboard.Key>;

export interface FoundationInputFrame {
  x: number;
  y: number;
  interact: boolean;
  selectedTool: number | null;
}

export class FoundationInputAdapter {
  private readonly cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly keys: DirectionKeys = {};
  private moveTarget: { x: number; y: number } | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (keyboard) {
      this.cursors = keyboard.createCursorKeys();
      this.keys = keyboard.addKeys(
        'W,A,S,D,E,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE'
      ) as DirectionKeys;
    }
    scene.input.on('pointerdown', this.handlePointer, this);
  }

  readFrame(): FoundationInputFrame {
    const x =
      (this.cursors?.left.isDown || this.keys.A?.isDown ? -1 : 0) +
      (this.cursors?.right.isDown || this.keys.D?.isDown ? 1 : 0);
    const y =
      (this.cursors?.up.isDown || this.keys.W?.isDown ? -1 : 0) +
      (this.cursors?.down.isDown || this.keys.S?.isDown ? 1 : 0);

    let moveX = x;
    let moveY = y;
    if (moveX !== 0 || moveY !== 0) {
      this.moveTarget = null;
    } else if (this.moveTarget) {
      const dx = this.moveTarget.x - this.scene.input.activePointer.worldX;
      const dy = this.moveTarget.y - this.scene.input.activePointer.worldY;
      const distance = Math.hypot(dx, dy);
      if (distance < 8) this.moveTarget = null;
      else {
        moveX = dx / distance;
        moveY = dy / distance;
      }
    }

    if (moveX !== 0 && moveY !== 0) {
      moveX *= Math.SQRT1_2;
      moveY *= Math.SQRT1_2;
    }

    const numericKeys = ['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE'];
    let selectedTool: number | null = null;
    numericKeys.forEach((key, index) => {
      if (this.keys[key] && Phaser.Input.Keyboard.JustDown(this.keys[key]!)) {
        selectedTool = index + 1;
      }
    });

    return {
      x: moveX,
      y: moveY,
      interact: Boolean(this.keys.E && Phaser.Input.Keyboard.JustDown(this.keys.E)),
      selectedTool
    };
  }

  clearTarget(): void {
    this.moveTarget = null;
  }

  destroy(): void {
    this.scene.input.off('pointerdown', this.handlePointer, this);
    this.moveTarget = null;
  }

  private handlePointer(pointer: Phaser.Input.Pointer): void {
    if (pointer.y < 112 || pointer.y > this.scene.scale.height - 24) return;
    this.moveTarget = { x: pointer.worldX, y: pointer.worldY };
  }
}
