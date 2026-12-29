import '@fontsource/germania-one/latin-400.css';
import '@fontsource/saira-semi-condensed/latin-500.css';
import '@fontsource/saira-semi-condensed/latin-600.css';
import '@fontsource/saira-semi-condensed/latin-700.css';
import './ui/style.css';
import { AudioManager, setVibration } from './core/audio';
import { InputManager } from './core/input';
import { SaveManager } from './core/save';
import { SceneManager } from './core/scenes';
import { GameStateManager } from './core/state';
import { UIManager, install } from './ui/UIManager';

addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); install.prompt = e as unknown as typeof install.prompt; });

async function boot() {
  const save = new SaveManager();
  await Promise.all([save.load(), Promise.race([Promise.all([document.fonts.load('40px "Germania One"'), document.fonts.load('600 16px "Saira Semi Condensed"')]), new Promise((r) => setTimeout(r, 2500))]).catch(() => 0)]);
  const s = save.data.settings, audio = new AudioManager(), input = new InputManager(document.getElementById('touch')!), state = new GameStateManager(save);
  audio.volumes(s.music, s.sfx); setVibration(s.vibration); for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, () => audio.unlock(), true);
  const scenes = new SceneManager(document.getElementById('game')!, s.quality), ui = new UIManager(document.getElementById('ui')!, save, state, audio, input, scenes);
  await scenes.ready; document.getElementById('load')?.remove(); ui.show('menu'); if (save.recovered) ui.note('Salvataggio danneggiato: ripristinata l’ultima copia valida');
  // sprite sheets are drawn while the player looks at the menu, so PLAY is instant
  setTimeout(() => { if (!scenes.running) scenes.prepare('citadel'); }, 350);
  if (location.search.includes('qa')) Object.assign(window, { __DF_QA: true, DF: { save, state, audio, input, scenes, ui } });
}
void boot().catch((e) => { console.error(e); const l = document.getElementById('load'); if (l) l.textContent = 'Il gioco non è partito. Ricarica la pagina.'; });
if (import.meta.env.PROD && 'serviceWorker' in navigator && window === window.top) addEventListener('load', () => { navigator.serviceWorker.register('service-worker.js').catch(() => { /* offline mode unavailable here */ }); });
