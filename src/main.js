import { Game } from './engine/game.js';

window.addEventListener('DOMContentLoaded', () => {
  /* PHASE6_APPLIED */
  window.__RR3D__ = new Game();
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
