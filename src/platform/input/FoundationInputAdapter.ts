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
  private selectedTool: number | null = null;
  private interactRequested = false;

  constructor(private readonly scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (keyboard) {
      this.cursors = keyboard.createCursorKeys();
      this.keys = keyboard.addKeys(
        'W,A,S,D,E,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE'
      ) as DirectionKeys;
    }
    scene.input.on('pointerdown', this.handlePointer, this);
    scene.input.keyboard?.on('keydown', this.handleKeyDown, this);
  }

  readFrame(playerX: number, playerY: number): FoundationInputFrame {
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
      const dx = this.moveTarget.x - playerX;
      const dy = this.moveTarget.y - playerY;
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

    const frame: FoundationInputFrame = {
      x: moveX,
      y: moveY,
      interact: this.interactRequested,
      selectedTool: this.selectedTool
    };
    this.interactRequested = false;
    this.selectedTool = null;
    return frame;
  }

  clearTarget(): void {
    this.moveTarget = null;
  }

  destroy(): void {
    this.scene.input.off('pointerdown', this.handlePointer, this);
    this.scene.input.keyboard?.off('keydown', this.handleKeyDown, this);
    this.moveTarget = null;
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    if (key === 'e') this.interactRequested = true;
    const tool = Number(key);
    if (Number.isInteger(tool) && tool >= 1 && tool <= 9) this.selectedTool = tool;
  }

  private handlePointer(pointer: Phaser.Input.Pointer): void {
    if (pointer.y < 112 || pointer.y > this.scene.scale.height - 24) return;
    this.moveTarget = { x: pointer.worldX, y: pointer.worldY };
  }
}
