import { GameApplication } from './core/GameApplication';
import './styles.css';

const parent = document.getElementById('game-root');

if (!parent) {
  throw new Error('Elemento #game-root não encontrado.');
}

const application = new GameApplication();
application.mount(parent);

window.addEventListener('pagehide', () => application.destroy());
window.addEventListener('pageshow', event => {
  if (event.persisted) application.mount(parent);
});
