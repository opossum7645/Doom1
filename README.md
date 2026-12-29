# DOOMFORGE: Rise of the Iron Sorcerer

Arcade action roguelite, mobile-first, installabile come PWA e giocabile offline.
Phaser 3, TypeScript, Vite. Personaggi, nomi, grafica e audio sono originali.

## Avvio

Serve Node 20 o superiore.

```bash
npm install
npm run dev        # sviluppo, http://localhost:5173
npm run build      # controllo dei tipi e build in dist/
npm run preview    # prova la build su http://localhost:4173
```

Per provarlo dal telefono sulla stessa rete apri `http://IP-DEL-PC:4173`. Il service worker, quindi offline e installazione, richiede HTTPS oppure `localhost`.

## Pubblicazione

`dist/` è un sito statico con percorsi relativi: funziona alla radice di un dominio o in una sottocartella.

- **Netlify, Vercel, Cloudflare Pages**: comando `npm run build`, cartella `dist`.
- **GitHub Pages** (branch `main`, cartella `/root`): la versione online è in `play/` e la pagina principale ci reindirizza. Dopo ogni modifica esegui `npm run pages` e fai il commit di `play/`.
- **Server proprio**: copia `dist/` e servila in HTTPS. Dai `Cache-Control: no-cache` a `service-worker.js` e `index.html`.

A ogni build il service worker riceve una nuova versione. Il gioco aggiornato compare alla seconda apertura.

**Installazione.** Android e desktop: Settings, Installa, oppure il menu del browser. iPhone e iPad: Condividi, poi Aggiungi alla schermata Home.

## Comandi

| | Touch | Tastiera | Gamepad |
|---|---|---|---|
| Movimento | trascina ovunque | WASD o frecce | stick sinistro |
| Schivata | freccia | Spazio | A |
| Speciale | potere attivo | E | X |
| Ultimate | corona | Q | Y |
| Pausa | in alto a destra | Esc | Start |

Le armi sparano da sole. Tocca le icone piccole accanto ai pulsanti per cambiare potere attivo.

## Sblocchi

- **Survival**: subito. **Campaign**: un boss sconfitto o livello account 2. **Time Attack**: livello 3. **Boss Rush**: 3 boss diversi. **Endless**: una Survival vinta o 3 mondi.
- **Poteri**: due iniziali (Arcane Nova, Royal Barrier) e uno per ogni boss.
- **Evoluzione di un'arma**: livello 5 in partita più la carta indicata nell'Armory.

Struttura, sistemi, test e limiti: [docs/TECNICA.md](docs/TECNICA.md).
