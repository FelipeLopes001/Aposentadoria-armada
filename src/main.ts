import Phaser from 'phaser';
import { FarmScene } from './scenes/FarmScene';
import { BootScene } from './scenes/BootScene';
import { HouseInteriorScene } from './scenes/HouseInteriorScene';
import { ForestScene } from './scenes/ForestScene';
import './styles.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#6b9f50',
  pixelArt: true,
  roundPixels: true,
  dom: { createContainer: true },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
    min: { width: 320, height: 480 }
  },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [BootScene, FarmScene, HouseInteriorScene, ForestScene]
};

new Phaser.Game(config);
