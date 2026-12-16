import Phaser from 'phaser';
import type { MovementIntent } from '../../domain/player/PlayerMotion';

export interface PlayerInputFrame {
  movement: MovementIntent;
  interactionPressed: boolean;
  selectedSlot: number | null;
  inventoryPressed: boolean;
  hotbarDelta: number;
}

export class PlayerInputAdapter {
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key>;
  private target: { x: number; y: number } | null = null;
  private interactionPressed = false;
  private selectedSlot: number | null = null;
  private inventoryPressed = false;
  private hotbarDelta = 0;
  private uiCaptured = false;
  private wheelDelta = 0;

  constructor(private readonly scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Entrada de teclado indisponível.');
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,I,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE') as Record<string, Phaser.Input.Keyboard.Key>;
    keyboard.on('keydown-E', this.requestInteraction, this);
    keyboard.on('keydown-I', this.requestInventory, this);
    keyboard.on('keydown-ESC', this.requestEscape, this);
    keyboard.on('keydown', this.handleNumber, this);
    scene.input.on('pointerdown', this.handlePointer, this);
    scene.input.on('wheel', this.handleWheel, this);
  }

  readFrame(x: number, y: number): PlayerInputFrame {
    const horizontal = Number(this.cursors.right.isDown || this.keys.D.isDown)
      - Number(this.cursors.left.isDown || this.keys.A.isDown);
    const vertical = Number(this.cursors.down.isDown || this.keys.S.isDown)
      - Number(this.cursors.up.isDown || this.keys.W.isDown);
    let movement = this.uiCaptured ? { x: 0, y: 0 } : { x: horizontal, y: vertical };
    if (this.uiCaptured) this.target = null;
    else if (horizontal !== 0 || vertical !== 0) this.target = null;
    else if (this.target) {
      const dx = this.target.x - x;
      const dy = this.target.y - y;
      const distance = Math.hypot(dx, dy);
      if (distance <= 8) this.target = null;
      else movement = { x: dx / distance, y: dy / distance };
    }
    const frame = {
      movement,
      interactionPressed: this.interactionPressed,
      selectedSlot: this.selectedSlot,
      inventoryPressed: this.inventoryPressed,
      hotbarDelta: this.uiCaptured ? 0 : this.hotbarDelta
    };
    this.interactionPressed = false;
    this.selectedSlot = null;
    this.inventoryPressed = false;
    this.hotbarDelta = 0;
    return frame;
  }

  clearTarget(): void { this.target = null; }

  setUiCaptured(captured: boolean): void {
    this.uiCaptured = captured;
    if (captured) this.target = null;
  }

  destroy(): void {
    this.scene.input.off('pointerdown', this.handlePointer, this);
    this.scene.input.off('wheel', this.handleWheel, this);
    this.scene.input.keyboard?.off('keydown-E', this.requestInteraction, this);
    this.scene.input.keyboard?.off('keydown-I', this.requestInventory, this);
    this.scene.input.keyboard?.off('keydown-ESC', this.requestEscape, this);
    this.scene.input.keyboard?.off('keydown', this.handleNumber, this);
    this.target = null;
  }

  private requestInteraction(event?: KeyboardEvent): void {
    if (this.uiCaptured || this.isTextEntry(event)) return;
    this.interactionPressed = true;
  }
  private requestInventory(event?: KeyboardEvent): void {
    if (this.isTextEntry(event)) return;
    this.inventoryPressed = true;
  }
  private requestEscape(): void { this.inventoryPressed = true; }
  private isTextEntry(event?: KeyboardEvent): boolean {
    const target = event?.target as HTMLElement | null;
    return Boolean(target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)));
  }

  private handleNumber(event: KeyboardEvent): void {
    const slot = Number(event.key);
    if (this.uiCaptured || this.isTextEntry(event)) return;
    if (Number.isInteger(slot) && slot >= 1 && slot <= 9) this.selectedSlot = slot;
  }

  private handlePointer(pointer: Phaser.Input.Pointer): void {
    if (this.uiCaptured || pointer.button !== 0 || !pointer.isDown) return;
    if (pointer.event.target instanceof HTMLElement && pointer.event.target !== this.scene.game.canvas) return;
    this.target = { x: pointer.worldX, y: pointer.worldY };
  }

  private handleWheel(_pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _dx: number, dy: number): void {
    if (this.uiCaptured) return;
    this.wheelDelta += dy;
    if (Math.abs(this.wheelDelta) >= 30) {
      this.hotbarDelta = this.wheelDelta > 0 ? 1 : -1;
      this.wheelDelta = 0;
    }
  }
}
