import Phaser from 'phaser';
import {
  FoundationSaveRepository,
  type FoundationSnapshot
} from '../platform/persistence/FoundationSaveRepository';

type DirectionKeys = Record<string, Phaser.Input.Keyboard.Key>;

export class FoundationScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private playerBody!: Phaser.Physics.Arcade.Body;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys: DirectionKeys = {};
  private moveTarget: { x: number; y: number } | null = null;
  private selectedTool = 1;
  private readonly saveRepository = new FoundationSaveRepository();
  private ui!: Phaser.GameObjects.DOMElement;
  private interactionPoint!: Phaser.GameObjects.Rectangle;
  private staticWalls: Phaser.GameObjects.Rectangle[] = [];
  private readonly speed = 180;

  constructor() {
    super('FoundationScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#17251d');
    this.physics.world.setBounds(0, 0, 1280, 720);
    this.drawTestWorld();
    this.createPlayer();
    this.createCollisions();
    this.createInterface();
    this.setupInput();
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.setStatus('Fundação carregada. Use WASD/setas ou toque no mapa para mover.');
  }

  private drawTestWorld(): void {
    this.add.rectangle(0, 0, 1280, 720, 0x233a2b).setOrigin(0);
    this.add.rectangle(640, 390, 1080, 540, 0x416544)
      .setStrokeStyle(4, 0x9dbb78);
    this.add.text(36, 88, 'AMBIENTE DE VALIDAÇÃO DA FUNDAÇÃO', {
      fontFamily: 'system-ui',
      fontSize: '17px',
      color: '#f4e9c7',
      fontStyle: 'bold'
    }).setScrollFactor(0).setDepth(20);

    const obstacles = [
      { x: 420, y: 300, width: 100, height: 42 },
      { x: 760, y: 470, width: 52, height: 150 },
      { x: 930, y: 245, width: 160, height: 38 }
    ];
    for (const obstacle of obstacles) {
      const wall = this.add.rectangle(
        obstacle.x, obstacle.y, obstacle.width, obstacle.height, 0x76553a
      ).setStrokeStyle(3, 0xc6a16c);
      this.staticWalls.push(wall);
    }

    this.interactionPoint = this.add.rectangle(600, 320, 46, 46, 0xe4bd63)
      .setStrokeStyle(4, 0xffedb5);
    this.interactionPoint.setDepth(5);
    this.add.text(600, 285, 'PONTO DE TESTE', {
      fontFamily: 'system-ui', fontSize: '12px', color: '#fff4d8',
      backgroundColor: '#26382a', padding: { x: 6, y: 4 }
    }).setOrigin(0.5).setDepth(6);

    const boundary = [
      this.add.rectangle(640, 116, 1080, 12, 0x9dbb78),
      this.add.rectangle(640, 664, 1080, 12, 0x9dbb78),
      this.add.rectangle(106, 390, 12, 548, 0x9dbb78),
      this.add.rectangle(1174, 390, 12, 548, 0x9dbb78)
    ];
    for (const wall of boundary) {
      this.staticWalls.push(wall);
    }
  }

  private createPlayer(): void {
    this.player = this.add.rectangle(190, 210, 30, 38, 0x83c5a0)
      .setStrokeStyle(3, 0xe4f2d8);
    this.physics.add.existing(this.player);
    this.playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    this.playerBody.setCollideWorldBounds(true);
    this.playerBody.setBounce(0);
    this.playerBody.setDrag(900, 900);
    this.physics.world.setBounds(112, 122, 1056, 536);
  }

  private createCollisions(): void {
    for (const wall of this.staticWalls) {
      this.physics.add.existing(wall, true);
      this.physics.add.collider(this.player, wall);
    }
  }

  private createInterface(): void {
    const tools = Array.from({ length: 9 }, (_, index) =>
      '<button type="button" class="foundation-tool' + (index === 0 ? ' is-active' : '') +
      '" data-tool="' + (index + 1) + '" aria-label="Selecionar ferramenta ' + (index + 1) + '">' +
      (index + 1) + '</button>'
    ).join('');

    const markup = `
      <section class="foundation-hud" data-testid="foundation-hud">
        <div class="foundation-heading">
          <strong>APOSENTADORIA ARMADA</strong>
          <span>Etapa 0 · Fundação técnica</span>
        </div>
        <p id="foundation-status" role="status" aria-live="polite">Inicializando…</p>
        <div class="foundation-actions">
          <button type="button" data-action="interact">Interagir (E)</button>
          <button type="button" data-action="save">Salvar teste</button>
          <button type="button" data-action="load">Carregar teste</button>
        </div>
        <div class="foundation-tools" aria-label="Seleção técnica de ferramenta">${tools}</div>
        <small>PC: WASD/setas · Mobile: toque no mapa para mover</small>
      </section>
    `;
    this.ui = this.add.dom(12, 12).createFromHTML(markup)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(1000);
    this.ui.addListener('click');
    this.ui.on('click', (event: Event) => {
      const target = event.target as HTMLElement;
      const action = target.closest<HTMLElement>('[data-action]')?.dataset.action;
      if (action === 'interact') this.interact();
      if (action === 'save') void this.save();
      if (action === 'load') void this.loadSnapshot();
      const tool = target.closest<HTMLElement>('[data-tool]')?.dataset.tool;
      if (tool) this.selectTool(Number(tool));
    });
  }

  private setupInput(): void {
    const keyboard = this.input.keyboard;
    if (keyboard) {
      this.cursors = keyboard.createCursorKeys();
      this.keys = keyboard.addKeys(
        'W,A,S,D,E,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE'
      ) as DirectionKeys;
    }
    this.input.on('pointerdown', this.handlePointer, this);
  }

  private handlePointer(pointer: Phaser.Input.Pointer): void {
    if (pointer.y < 112 || pointer.y > this.scale.height - 24) return;
    this.moveTarget = { x: pointer.worldX, y: pointer.worldY };
  }

  private handleResize(): void {
    this.ui?.setPosition(12, 12);
  }

  update(): void {
    const keyboardX =
      (this.cursors?.left.isDown || this.keys.A?.isDown ? -1 : 0) +
      (this.cursors?.right.isDown || this.keys.D?.isDown ? 1 : 0);
    const keyboardY =
      (this.cursors?.up.isDown || this.keys.W?.isDown ? -1 : 0) +
      (this.cursors?.down.isDown || this.keys.S?.isDown ? 1 : 0);

    let x = keyboardX;
    let y = keyboardY;
    if (x !== 0 || y !== 0) {
      this.moveTarget = null;
    } else if (this.moveTarget) {
      const dx = this.moveTarget.x - this.player.x;
      const dy = this.moveTarget.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 8) this.moveTarget = null;
      else {
        x = dx / distance;
        y = dy / distance;
      }
    }

    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    this.playerBody.setVelocity(x * this.speed, y * this.speed);

    const hudNode = this.ui?.node.querySelector<HTMLElement>('[data-testid="foundation-hud"]');
    if (hudNode) {
      hudNode.dataset.playerX = this.player.x.toFixed(1);
      hudNode.dataset.playerY = this.player.y.toFixed(1);
      hudNode.dataset.selectedTool = String(this.selectedTool);
    }

    const numericKeys = ['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE'];
    numericKeys.forEach((key, index) => {
      if (Phaser.Input.Keyboard.JustDown(this.keys[key]!)) this.selectTool(index + 1);
    });
    if (this.keys.E && Phaser.Input.Keyboard.JustDown(this.keys.E)) this.interact();
  }

  private selectTool(tool: number): void {
    if (!Number.isInteger(tool) || tool < 1 || tool > 9) return;
    this.selectedTool = tool;
    this.ui.node.querySelectorAll<HTMLElement>('[data-tool]').forEach(button => {
      button.classList.toggle('is-active', Number(button.dataset.tool) === tool);
    });
    this.setStatus('Ferramenta de teste ' + tool + ' selecionada.');
  }

  private interact(): void {
    const distance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.interactionPoint.x, this.interactionPoint.y
    );
    this.setStatus(distance <= 92
      ? 'Interação técnica validada no ponto de teste.'
      : 'Aproxime-se do ponto de teste para validar a interação.');
  }

  private snapshot(): FoundationSnapshot {
    return {
      version: 1,
      player: { x: this.player.x, y: this.player.y },
      selectedTool: this.selectedTool,
      updatedAt: new Date().toISOString()
    };
  }

  private async save(): Promise<void> {
    try {
      await this.saveRepository.save(this.snapshot());
      this.setStatus('Salvamento de teste concluído no IndexedDB.');
    } catch (error) {
      this.setStatus(error instanceof Error ? error.message : 'Falha ao salvar.');
    }
  }

  private async loadSnapshot(): Promise<void> {
    try {
      const snapshot = await this.saveRepository.load();
      if (!snapshot) {
        this.setStatus('Nenhum salvamento de teste encontrado.');
        return;
      }
      this.player.setPosition(snapshot.player.x, snapshot.player.y);
      this.playerBody.setVelocity(0, 0);
      this.moveTarget = null;
      this.selectTool(snapshot.selectedTool);
      this.setStatus('Salvamento de teste carregado do IndexedDB.');
    } catch (error) {
      this.setStatus(error instanceof Error ? error.message : 'Falha ao carregar.');
    }
  }

  private setStatus(message: string): void {
    const status = this.ui?.node.querySelector<HTMLElement>('#foundation-status');
    if (status) status.textContent = message;
  }

  private shutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    this.input.off('pointerdown', this.handlePointer, this);
  }
}
