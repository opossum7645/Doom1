# Documentazione tecnica

## Cartelle

```
index.html            pagina unica
public/               manifest.json, service-worker.js, icons/, audio/
play/                 gioco compilato per GitHub Pages, creato da npm run pages
src/main.ts           avvio
src/art/              grafica procedurale Canvas 2D e atlanti (hero, enemies, bosses, worlds, fx, icons)
src/data/             content.ts: armi, poteri, fusioni, nemici, boss, mondi, carte, skin, obiettivi
src/core/             save, state, input, audio, scenes
src/game/             sistemi della battaglia
src/ui/               menu, HUD, logo, stile
tools/                generatori di audio e icone
tests/                bot, QA, bilanciamento, prestazioni, screenshot
```

## Sistemi

| Sistema | File |
|---|---|
| SceneManager, profili grafici | `core/scenes.ts` |
| GameStateManager (sblocchi, premi, missioni) | `core/state.ts` |
| SaveManager, AchievementManager | `core/save.ts` |
| InputManager, AudioManager | `core/input.ts`, `core/audio.ts` |
| PlayerController, EnemyManager, EnemyAI | `game/` |
| CombatSystem, WeaponSystem, AbilitySystem | `game/` |
| PowerCombinationSystem, BossManager, ProgressionSystem | `game/` |
| ParticleManager, Projectiles, ZoneSystem, Pickups | `game/`, tutti con pool |
| WaveDirector (ondate, modalità, difficoltà) | `game/WaveDirector.ts` |
| UIManager | `ui/UIManager.ts` |

`BattleScene` crea i sistemi e avanza con `step(dt)`. Le collisioni usano una griglia spaziale propria, non la fisica di Phaser. Gli attacchi dei boss sono generatori che cedono i secondi di attesa fra un gesto e il successivo.

## Aggiungere contenuti

I numeri stanno in `src/data/content.ts`. Un nuovo nemico richiede una voce lì, un disegno in `art/enemies.ts` e un comportamento in `game/EnemyAI.ts`. TypeScript segnala le voci mancanti.

## Salvataggi

IndexedDB più copia in localStorage, ciascuna con checksum. All'avvio vince la copia valida più recente; se entrambe sono danneggiate si usa il backup dell'avvio precedente. La partita si salva all'inizio di ogni ondata.

## Profili grafici

| | Nemici | Risoluzione massima |
|---|---|---|
| LOW | 70 | 1x |
| MEDIUM | 105 | 1.5x |
| HIGH | 145 | 2x |

AUTO sceglie in base a CPU e memoria. Sotto 46 FPS per qualche secondo riduce risoluzione e particelle, poi il profilo dalla partita successiva.

## Test

Servono Playwright con Chromium e `npm run preview` attivo.

```bash
npm run qa                                    # tutto
node tests/qa.mjs bosses1 save offline        # solo alcune parti
node tests/balance.mjs campaign throne late 4 # partite del bot
node tests/perf.mjs                           # costo della simulazione
node tests/screens.mjs phone                  # screenshot in tests/shots
```

`?qa` nell'indirizzo espone `window.DF` per i test e disattiva la pausa automatica.

`npm run audio` rigenera i suoni (serve ffmpeg). `npm run icons` rigenera le icone (serve `npx vite --port 5199` attivo).

## Limiti noti

- Provato in Chromium con emulazione touch, non su telefoni reali né su Safari.
- FPS su GPU mobile non misurati: `perf.mjs` misura solo la simulazione.
- Audio sintetizzato e controllato nei livelli, non valutato all'ascolto.
- La vibrazione non esiste su Safari iOS.
- Grafica 2D cel-shaded animata, non modelli 3D.
- I progressi restano sul dispositivo: nessuna sincronizzazione.
