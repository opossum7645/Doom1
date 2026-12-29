import type { BossId, Element, FamilyId, ModeId, PowerId, Rarity, SkinId, WeaponId, WorldId } from './types';
import type { HeroLook } from '../art/hero';

// ── Weapons ──────────────────────────────────────────────────────────────
export interface WeaponDef {
  id: WeaponId; name: string; evo: string; desc: string; evoDesc: string; el: Element;
  dmg: number; rate: number; range: number; cost: number; level: number; pair: PassiveId; color: string;
}
export const WEAPONS: Record<WeaponId, WeaponDef> = {
  blaster:   { id: 'blaster', name: 'Arcane Blaster', evo: 'Sovereign’s Verdict', desc: 'Dardi arcani che curvano verso il bersaglio.', evoDesc: 'Ventaglio di dardi perforanti.', el: 'arcane', dmg: 13, rate: 0.46, range: 430, cost: 0, level: 1, pair: 'damage', color: '#5dffb0' },
  gauntlets: { id: 'gauntlets', name: 'Thunder Gauntlets', evo: 'Stormking Fists', desc: 'Scariche che rimbalzano tra i nemici vicini.', evoDesc: 'Il doppio dei rimbalzi e un’onda d’urto.', el: 'thunder', dmg: 17, rate: 1.05, range: 300, cost: 0, level: 1, pair: 'elemental', color: '#ffe14d' },
  repeater:  { id: 'repeater', name: 'Plasma Repeater', evo: 'Plasma Hurricane', desc: 'Raffica rapidissima di plasma.', evoDesc: 'I colpi rimbalzano su altri nemici.', el: 'plasma', dmg: 6, rate: 0.13, range: 390, cost: 400, level: 2, pair: 'haste', color: '#ff6ad8' },
  shotgun:   { id: 'shotgun', name: 'Quantum Shotgun', evo: 'Multiverse Scatter', desc: 'Cono ravvicinato con forte respinta.', evoDesc: 'Spara davanti e alle spalle.', el: 'force', dmg: 11, rate: 1.0, range: 270, cost: 700, level: 3, pair: 'knock', color: '#8fe4ff' },
  blade:     { id: 'blade', name: 'Void Blade', evo: 'Oblivion Edge', desc: 'Fendente ad arco che falcia i gruppi.', evoDesc: 'Lancia mezzelune del vuoto.', el: 'shadow', dmg: 30, rate: 1.0, range: 170, cost: 1100, level: 4, pair: 'area', color: '#b98cff' },
  cannon:    { id: 'cannon', name: 'Royal Energy Cannon', evo: 'Crown Annihilator', desc: 'Raggio che attraversa ogni nemico.', evoDesc: 'Tre raggi simultanei.', el: 'arcane', dmg: 42, rate: 1.9, range: 520, cost: 1600, level: 5, pair: 'critdmg', color: '#ffcf4a' },
  rockets:   { id: 'rockets', name: 'Mystic Rocket Launcher', evo: 'Armageddon Swarm', desc: 'Razzi a ricerca con esplosione ad area.', evoDesc: 'Sciame di razzi incendiari.', el: 'fire', dmg: 26, rate: 1.7, range: 560, cost: 2200, level: 6, pair: 'multishot', color: '#ff7a4a' },
  reactor:   { id: 'reactor', name: 'Apocalypse Reactor', evo: 'Doomsday Heart', desc: 'Impulsi circolari attorno al sovrano.', evoDesc: 'Ogni impulso incendia il terreno.', el: 'fire', dmg: 22, rate: 1.3, range: 165, cost: 3000, level: 8, pair: 'vitality', color: '#ff9a2e' },
};
export const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[];
export const MAX_WEAPON_LEVEL = 5;

// ── Powers ───────────────────────────────────────────────────────────────
export interface PowerDef { id: PowerId; name: string; el: Element; cd: number; dmg: number; desc: string; boss?: BossId }
export const POWERS: Record<PowerId, PowerDef> = {
  nova:      { id: 'nova', name: 'Arcane Nova', el: 'arcane', cd: 7, dmg: 70, desc: 'Esplosione magica che travolge tutto attorno a te.' },
  barrier:   { id: 'barrier', name: 'Royal Barrier', el: 'shield', cd: 12, dmg: 24, desc: 'Scudo che assorbe i colpi e ustiona chi ti tocca.' },
  titanfist: { id: 'titanfist', name: 'Titan Fist', el: 'force', cd: 8, dmg: 130, desc: 'Un pugno colossale cade sul gruppo più folto e lo stordisce.', boss: 'behemoth' },
  inferno:   { id: 'inferno', name: 'Inferno Burst', el: 'fire', cd: 9, dmg: 62, desc: 'Anello di magma che incendia nemici e terreno.', boss: 'ember' },
  thunder:   { id: 'thunder', name: 'Thunder Dominion', el: 'thunder', cd: 8, dmg: 58, desc: 'Fulmini concatenati tra dodici nemici.', boss: 'thunderclaw' },
  gravity:   { id: 'gravity', name: 'Gravity Well', el: 'gravity', cd: 11, dmg: 22, desc: 'Campo gravitazionale che risucchia e stritola.', boss: 'colossus' },
  time:      { id: 'time', name: 'Time Fracture', el: 'time', cd: 15, dmg: 40, desc: 'Rallenta nemici e proiettili per cinque secondi.', boss: 'chronos' },
  dragon:    { id: 'dragon', name: 'Dragon Wrath', el: 'fire', cd: 13, dmg: 55, desc: 'Un drago di energia attraversa l’arena.', boss: 'dragon' },
  warp:      { id: 'warp', name: 'Shadow Warp', el: 'shadow', cd: 6, dmg: 85, desc: 'Teletrasporto che esplode alla partenza e all’arrivo.', boss: 'abyssal' },
  soul:      { id: 'soul', name: 'Soul Collector', el: 'soul', cd: 12, dmg: 46, desc: 'Strappa le anime ai nemici e le trasforma in vita.', boss: 'titan' },
  plasma:    { id: 'plasma', name: 'Plasma Rain', el: 'plasma', cd: 10, dmg: 48, desc: 'Pioggia di plasma sui nemici in vista.', boss: 'prime' },
  core:      { id: 'core', name: 'Apocalypse Core', el: 'arcane', cd: 22, dmg: 260, desc: 'Attacco definitivo: annienta l’intero schermo.', boss: 'overlord' },
};
export const POWER_IDS = Object.keys(POWERS) as PowerId[];
export const STARTER_POWERS: PowerId[] = ['nova', 'barrier'];

// ── Fusions ──────────────────────────────────────────────────────────────
export type FusionId = 'magmastorm' | 'singularity' | 'dimkill' | 'titanimpact' | 'supernova' | 'quantumstorm' | 'reactive' | 'devour' | 'chrono' | 'spectral' | 'collapse' | 'galvanic' | 'vital' | 'timeinferno' | 'apocalypse';
export interface FusionDef { id: FusionId; name: string; a: Element; b: Element; desc: string }
export const FUSIONS: FusionDef[] = [
  { id: 'magmastorm', name: 'Tempesta Magmatica', a: 'thunder', b: 'fire', desc: 'Fulmini continui che lasciano pozze di lava.' },
  { id: 'singularity', name: 'Singolarità', a: 'gravity', b: 'plasma', desc: 'Un buco nero cresce e collassa in plasma.' },
  { id: 'dimkill', name: 'Assassinio Dimensionale', a: 'shadow', b: 'time', desc: 'Tempo fermo: dodici esecuzioni istantanee.' },
  { id: 'titanimpact', name: 'Impatto Titanico', a: 'force', b: 'shield', desc: 'Tre onde d’urto con scudo e stordimento.' },
  { id: 'supernova', name: 'Supernova', a: 'arcane', b: 'fire', desc: 'Una stella cresce sopra di te ed esplode.' },
  { id: 'quantumstorm', name: 'Tempesta Quantica', a: 'thunder', b: 'gravity', desc: 'Vortice mobile carico di scariche.' },
  { id: 'reactive', name: 'Armatura Reattiva', a: 'shield', b: 'plasma', desc: 'Lo scudo spara plasma a ogni colpo subito.' },
  { id: 'devour', name: 'Fiamma Divoratrice', a: 'fire', b: 'soul', desc: 'Teschi infuocati inseguono e ti curano.' },
  { id: 'chrono', name: 'Crono-Elettricità', a: 'time', b: 'thunder', desc: 'Nemici congelati e folgorati ogni istante.' },
  { id: 'spectral', name: 'Fiamma Spettrale', a: 'shadow', b: 'fire', desc: 'Cloni ardenti caricano ed esplodono.' },
  { id: 'collapse', name: 'Collasso Titanico', a: 'force', b: 'gravity', desc: 'Attira tutti in un punto, poi il pugno.' },
  { id: 'galvanic', name: 'Tempesta Galvanica', a: 'plasma', b: 'thunder', desc: 'Quattro raggi rotanti attorno al sovrano.' },
  { id: 'vital', name: 'Barriera Vitale', a: 'soul', b: 'shield', desc: 'Lo scudo drena vita da chi è vicino.' },
  { id: 'timeinferno', name: 'Inferno Temporale', a: 'time', b: 'fire', desc: 'Le ustioni bruciano tutte in un istante.' },
  { id: 'apocalypse', name: 'Apocalypse Form', a: 'arcane', b: 'force', desc: 'Sei elementi in partita, o tutti i 12 poteri: la Ultimate ti trasforma.' },
];

// ── Enemies ──────────────────────────────────────────────────────────────
export interface EnemyDef { id: FamilyId; name: string; hp: number; dmg: number; spd: number; r: number; xp: number; score: number; weight: number; color: string; fly?: boolean; armor?: number; desc: string }
export const ENEMIES: Record<FamilyId, EnemyDef> = {
  imp:       { id: 'imp', name: 'Imp Runner', hp: 18, dmg: 8, spd: 118, r: 17, xp: 1, score: 10, weight: 1, color: '#ff5a5a', desc: 'Corre a zig-zag e balza addosso.' },
  goblin:    { id: 'goblin', name: 'Boom Goblin', hp: 26, dmg: 24, spd: 128, r: 19, xp: 2, score: 18, weight: 0.9, color: '#9be84a', desc: 'Si avvicina e si fa esplodere: colpisce anche i suoi.' },
  brute:     { id: 'brute', name: 'Iron Brute', hp: 120, dmg: 18, spd: 58, r: 34, xp: 5, score: 40, weight: 3, color: '#aebbd6', armor: 0.3, desc: 'Corazza spessa e schianto a terra.' },
  wraith:    { id: 'wraith', name: 'Sky Wraith', hp: 34, dmg: 11, spd: 122, r: 20, xp: 2, score: 22, weight: 0.7, color: '#7fd6ff', fly: true, desc: 'Vola in cerchio e scende in picchiata.' },
  sniper:    { id: 'sniper', name: 'Arcane Sniper', hp: 40, dmg: 16, spd: 82, r: 21, xp: 3, score: 30, weight: 1, color: '#c77dff', desc: 'Mira da lontano: esci dalla linea.' },
  leech:     { id: 'leech', name: 'Plasma Leech', hp: 46, dmg: 5, spd: 98, r: 22, xp: 3, score: 26, weight: 1.1, color: '#ff6ad8', desc: 'Si aggancia e ruba carica Ultimate.' },
  assassin:  { id: 'assassin', name: 'Shadow Assassin', hp: 52, dmg: 20, spd: 150, r: 20, xp: 4, score: 36, weight: 1, color: '#b84dff', desc: 'Svanisce e riappare alle tue spalle.' },
  knight:    { id: 'knight', name: 'Chaos Knight', hp: 170, dmg: 22, spd: 92, r: 28, xp: 8, score: 70, weight: 2.4, color: '#ff4668', armor: 0.15, desc: 'Para i colpi frontali e carica con lo spadone.' },
  beast:     { id: 'beast', name: 'Void Beast', hp: 380, dmg: 30, spd: 66, r: 50, xp: 14, score: 120, weight: 6, color: '#35e0c8', desc: 'Enorme: carica in linea retta.' },
  commander: { id: 'commander', name: 'Infernal Commander', hp: 260, dmg: 20, spd: 70, r: 32, xp: 14, score: 110, weight: 3, color: '#ff8a3a', desc: 'Evoca Imp e potenzia l’orda vicina.' },
};
export const ENEMY_IDS = Object.keys(ENEMIES) as FamilyId[];

// ── Bosses ───────────────────────────────────────────────────────────────
export type Pattern = 'slam' | 'charge' | 'radial' | 'spiral' | 'fan' | 'meteors' | 'beam' | 'wall' | 'shock' | 'summon' | 'blink' | 'pull' | 'timefield' | 'bolts' | 'mines' | 'cross' | 'orbit' | 'tentacles' | 'missiles' | 'rings';
export interface BossDef { id: BossId; name: string; title: string; hp: number; dmg: number; spd: number; r: number; color: string; world: WorldId; power: PowerId; p1: Pattern[]; p2: Pattern[]; scale: number }
export const BOSSES: Record<BossId, BossDef> = {
  behemoth:    { id: 'behemoth', name: 'The Iron Behemoth', title: 'La fornace che cammina', hp: 2600, dmg: 20, spd: 62, r: 70, color: '#ff9a2a', world: 'citadel', power: 'titanfist', p1: ['slam', 'fan', 'charge'], p2: ['shock', 'slam', 'radial', 'charge'], scale: 1 },
  ember:       { id: 'ember', name: 'Queen of Embers', title: 'Colei che non si spegne', hp: 3000, dmg: 19, spd: 88, r: 52, color: '#ff5a24', world: 'laboratory', power: 'inferno', p1: ['fan', 'meteors', 'rings'], p2: ['spiral', 'meteors', 'summon', 'rings'], scale: 1 },
  thunderclaw: { id: 'thunderclaw', name: 'Lord Thunderclaw', title: 'L’artiglio della tempesta', hp: 3500, dmg: 22, spd: 100, r: 60, color: '#ffe14d', world: 'neon', power: 'thunder', p1: ['bolts', 'charge', 'fan'], p2: ['cross', 'charge', 'bolts', 'shock'], scale: 1 },
  colossus:    { id: 'colossus', name: 'The Void Colossus', title: 'Pietra attorno al nulla', hp: 4300, dmg: 24, spd: 50, r: 72, color: '#a45cff', world: 'crimson', power: 'gravity', p1: ['pull', 'radial', 'slam'], p2: ['pull', 'orbit', 'slam', 'radial'], scale: 1.05 },
  chronos:     { id: 'chronos', name: 'Chronos Devourer', title: 'Il serpente delle ore', hp: 4700, dmg: 23, spd: 92, r: 58, color: '#4de0e0', world: 'wasteland', power: 'time', p1: ['timefield', 'fan', 'charge'], p2: ['timefield', 'spiral', 'beam', 'charge'], scale: 1 },
  dragon:      { id: 'dragon', name: 'The Crystal Dragon', title: 'Ali di vetro, fiato di stelle', hp: 5200, dmg: 25, spd: 84, r: 62, color: '#5fe0ff', world: 'cathedral', power: 'dragon', p1: ['beam', 'fan', 'mines'], p2: ['beam', 'wall', 'meteors', 'mines'], scale: 1.05 },
  abyssal:     { id: 'abyssal', name: 'Abyssal Emperor', title: 'Il re sotto ogni mare', hp: 5700, dmg: 25, spd: 74, r: 64, color: '#5dffd2', world: 'chaos', power: 'warp', p1: ['tentacles', 'blink', 'radial'], p2: ['tentacles', 'blink', 'spiral', 'summon'], scale: 1.05 },
  titan:       { id: 'titan', name: 'The Arcane Titan', title: 'Sei mani, un solo verdetto', hp: 6300, dmg: 26, spd: 78, r: 58, color: '#6ff5ff', world: 'quantum', power: 'soul', p1: ['orbit', 'cross', 'fan'], p2: ['wall', 'orbit', 'spiral', 'cross'], scale: 1.05 },
  prime:       { id: 'prime', name: 'Destroyer Prime', title: 'Macchina di fine mondo', hp: 7200, dmg: 28, spd: 66, r: 74, color: '#ff4a3a', world: 'destroyer', power: 'plasma', p1: ['missiles', 'beam', 'wall'], p2: ['missiles', 'cross', 'charge', 'mines', 'beam'], scale: 1.05 },
  overlord:    { id: 'overlord', name: 'The Eternal Overlord', title: 'Il trono non ha eredi', hp: 9000, dmg: 30, spd: 90, r: 62, color: '#63ffb4', world: 'throne', power: 'core', p1: ['spiral', 'blink', 'cross', 'rings'], p2: ['wall', 'spiral', 'meteors', 'blink', 'beam', 'pull'], scale: 1.12 },
};
export const BOSS_IDS = Object.keys(BOSSES) as BossId[];

// ── Worlds ───────────────────────────────────────────────────────────────
export type Hazard = 'surge' | 'fire' | 'neon' | 'lava' | 'sand' | 'light' | 'spore' | 'rift' | 'bombard' | 'decree';
export type Weather = 'spark' | 'ember' | 'rain' | 'ash' | 'dust' | 'petal' | 'spore' | 'star';
export interface WorldDef { id: WorldId; name: string; desc: string; boss: BossId; roster: FamilyId[]; mini: FamilyId; hazard: Hazard; weather: Weather; coins: number }
export const WORLDS: WorldDef[] = [
  { id: 'citadel', name: 'Iron Citadel', desc: 'La capitale tecnologica, prima linea della frattura.', boss: 'behemoth', roster: ['imp', 'goblin', 'brute'], mini: 'brute', hazard: 'surge', weather: 'spark', coins: 120 },
  { id: 'laboratory', name: 'Ember Laboratory', desc: 'Laboratorio arcano sfuggito al controllo.', boss: 'ember', roster: ['imp', 'goblin', 'wraith', 'brute'], mini: 'commander', hazard: 'fire', weather: 'ember', coins: 160 },
  { id: 'neon', name: 'Neon Apocalypse', desc: 'La metropoli invasa non dorme mai.', boss: 'thunderclaw', roster: ['imp', 'sniper', 'wraith', 'goblin'], mini: 'assassin', hazard: 'neon', weather: 'rain', coins: 200 },
  { id: 'crimson', name: 'Crimson Fortress', desc: 'Una fortezza costruita dentro il vulcano.', boss: 'colossus', roster: ['imp', 'brute', 'knight', 'goblin'], mini: 'knight', hazard: 'lava', weather: 'ash', coins: 250 },
  { id: 'wasteland', name: 'Golden Wasteland', desc: 'Deserto futuristico di pannelli e ossa.', boss: 'chronos', roster: ['leech', 'imp', 'sniper', 'beast'], mini: 'beast', hazard: 'sand', weather: 'dust', coins: 300 },
  { id: 'cathedral', name: 'Shadow Cathedral', desc: 'Vetrate vive e passi che non senti.', boss: 'dragon', roster: ['assassin', 'wraith', 'sniper', 'imp'], mini: 'assassin', hazard: 'light', weather: 'petal', coins: 360 },
  { id: 'chaos', name: 'Chaos Planet', desc: 'Pianeta alieno dove tutto ha fame.', boss: 'abyssal', roster: ['leech', 'beast', 'goblin', 'wraith'], mini: 'beast', hazard: 'spore', weather: 'spore', coins: 420 },
  { id: 'quantum', name: 'Quantum Abyss', desc: 'Piastrelle sospese sopra il cosmo.', boss: 'titan', roster: ['assassin', 'sniper', 'wraith', 'knight'], mini: 'knight', hazard: 'rift', weather: 'star', coins: 500 },
  { id: 'destroyer', name: 'Destroyer Kingdom', desc: 'Il regno d’acciaio del distruttore.', boss: 'prime', roster: ['brute', 'knight', 'commander', 'goblin', 'sniper'], mini: 'commander', hazard: 'bombard', weather: 'ash', coins: 600 },
  { id: 'throne', name: 'Eternal Throne', desc: 'Oltre il tappeto verde, l’ultimo sovrano.', boss: 'overlord', roster: ['wraith', 'assassin', 'knight', 'sniper', 'commander', 'beast'], mini: 'commander', hazard: 'decree', weather: 'star', coins: 900 },
];
export const worldIndex = (id: WorldId) => WORLDS.findIndex((w) => w.id === id);

// ── Modes ────────────────────────────────────────────────────────────────
export interface ModeDef { id: ModeId; name: string; desc: string; unlock: string; color: string }
export const MODES: ModeDef[] = [
  { id: 'survival', name: 'Survival', desc: 'Dodici ondate, tre boss. Resisti fino alla fine.', unlock: '', color: '#12a566' },
  { id: 'campaign', name: 'Campaign', desc: 'Dieci mondi, dieci boss, dieci poteri da conquistare.', unlock: 'Sconfiggi un boss o raggiungi il livello account 2', color: '#e0a52a' },
  { id: 'timeattack', name: 'Time Attack', desc: 'Tre minuti per il punteggio massimo. Le combo valgono doppio.', unlock: 'Raggiungi il livello account 3', color: '#1fa8a0' },
  { id: 'bossrush', name: 'Boss Rush', desc: 'I dieci boss uno dopo l’altro, senza orde.', unlock: 'Sconfiggi 3 boss diversi', color: '#d8362e' },
  { id: 'endless', name: 'Endless', desc: 'Nessun limite: i mondi si susseguono sempre più duri.', unlock: 'Vinci una Survival o completa 3 mondi', color: '#7a35d6' },
];

// ── Level-up cards ───────────────────────────────────────────────────────
export type PassiveId = 'damage' | 'speed' | 'area' | 'haste' | 'cooldown' | 'armor' | 'multishot' | 'crit' | 'critdmg' | 'power' | 'vitality' | 'regen' | 'elemental' | 'magnetc' | 'greed' | 'wisdom' | 'knock' | 'revive';
export interface PassiveDef { id: PassiveId; name: string; text: (v: number) => string; v: [number, number, number, number]; max: number; min?: number }
const pc = (v: number) => `${Math.round(v * 100)}%`;
/** v = value for common / rare / epic / legendary */
export const PASSIVES: PassiveDef[] = [
  { id: 'damage', name: 'Furia Reale', text: (v) => `+${pc(v)} danni`, v: [0.12, 0.2, 0.3, 0.45], max: 9 },
  { id: 'speed', name: 'Stivali di Mercurio', text: (v) => `+${pc(v)} velocità`, v: [0.08, 0.12, 0.15, 0.2], max: 5 },
  { id: 'area', name: 'Dominio Esteso', text: (v) => `+${pc(v)} raggio d’attacco`, v: [0.1, 0.15, 0.2, 0.3], max: 6 },
  { id: 'haste', name: 'Mani Veloci', text: (v) => `+${pc(v)} velocità d’attacco`, v: [0.1, 0.15, 0.22, 0.32], max: 8 },
  { id: 'cooldown', name: 'Clessidra Rapida', text: (v) => `-${pc(v)} ricarica poteri`, v: [0.07, 0.1, 0.14, 0.2], max: 5 },
  { id: 'armor', name: 'Piastra Runica', text: (v) => `-${pc(v)} danni subiti`, v: [0.05, 0.07, 0.1, 0.14], max: 5 },
  { id: 'multishot', name: 'Eco Balistica', text: (v) => `+${v} proiettile per arma`, v: [1, 1, 1, 2], max: 3, min: 2 },
  { id: 'crit', name: 'Occhio del Tiranno', text: (v) => `+${pc(v)} probabilità critico`, v: [0.05, 0.08, 0.12, 0.18], max: 6 },
  { id: 'critdmg', name: 'Colpo Fatale', text: (v) => `+${pc(v)} danni critici`, v: [0.25, 0.4, 0.6, 0.9], max: 5 },
  { id: 'power', name: 'Grimorio Vivo', text: (v) => `+${pc(v)} danni dei poteri`, v: [0.15, 0.25, 0.4, 0.6], max: 6 },
  { id: 'vitality', name: 'Cuore d’Acciaio', text: (v) => `+${v} vita massima`, v: [15, 25, 40, 60], max: 6 },
  { id: 'regen', name: 'Linfa Arcana', text: (v) => `+${v.toFixed(1)} vita al secondo`, v: [0.4, 0.7, 1.1, 1.8], max: 5 },
  { id: 'elemental', name: 'Trinità Elementale', text: (v) => `+${pc(v)} effetti elementali`, v: [0.2, 0.35, 0.5, 0.8], max: 5 },
  { id: 'magnetc', name: 'Attrazione Regale', text: (v) => `+${pc(v)} raggio di raccolta`, v: [0.25, 0.4, 0.6, 1], max: 4 },
  { id: 'greed', name: 'Tesoro di Guerra', text: (v) => `+${pc(v)} monete`, v: [0.15, 0.25, 0.4, 0.6], max: 4 },
  { id: 'wisdom', name: 'Mente Superiore', text: (v) => `+${pc(v)} esperienza`, v: [0.08, 0.12, 0.18, 0.25], max: 4 },
  { id: 'knock', name: 'Onda d’Urto', text: (v) => `+${pc(v)} respinta e +5% danni`, v: [0.3, 0.45, 0.6, 1], max: 4 },
  { id: 'revive', name: 'Fenice di Ferro', text: () => 'Risorgi una volta con metà vita', v: [1, 1, 1, 1], max: 1, min: 3 },
];
export const RARITY: Record<Rarity, { name: string; color: string }> = {
  common: { name: 'Comune', color: '#6f86b8' }, rare: { name: 'Raro', color: '#2f8af0' }, epic: { name: 'Epico', color: '#9a45f0' }, legendary: { name: 'Leggendario', color: '#f0a020' }, mythic: { name: 'Mitico', color: '#f03a5a' },
};
export const RARITIES: Rarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic'];

// ── Skins ────────────────────────────────────────────────────────────────
export interface SkinDef { id: SkinId; name: string; look: HeroLook; perk: string; bonus: Partial<Record<PassiveId, number>>; how: string; ok: (s: Counters) => boolean }
export interface Counters { bosses: number; bossKinds: number; worlds: number; level: number; kills: number; runs: number; wave: number; powers: number; fusions: number; time: number; rushBest: number; endlessWave: number; survivalWins: number; dodges: number; crits: number; evolved: number; bestCombo: number; weapons: number; coins: number; skins: number; throneDown: boolean }
const L = (armor: string, metal: string, cape: string, lining: string, trim: string, glow: string, crest: HeroLook['crest']): HeroLook => ({ armor, metal, cape, lining, trim, glow, crest });
export const SKINS: SkinDef[] = [
  { id: 'emerald', name: 'Emerald Sovereign', look: L('#12a566', '#c9d6e6', '#0c7a50', '#4b2a8f', '#ffc63a', '#5dffb0', 'horns'), perk: '+5% danni', bonus: { damage: 0.05 }, how: 'Disponibile da subito', ok: () => true },
  { id: 'royal', name: 'Royal Guardian', look: L('#2468e8', '#e3ebf8', '#1b3fa8', '#c22c4c', '#ffc63a', '#8fe4ff', 'fin'), perk: '-8% danni subiti', bonus: { armor: 0.08 }, how: 'Completa 1 mondo', ok: (s) => s.worlds >= 1 },
  { id: 'crimson', name: 'Crimson Overlord', look: L('#d42a4c', '#d9cfe0', '#8c1030', '#2a1650', '#ffb52e', '#ffdf5a', 'spikes'), perk: '+10% critico', bonus: { crit: 0.1 }, how: 'Elimina 1.000 nemici', ok: (s) => s.kills >= 1000 },
  { id: 'plasma', name: 'Plasma Knight', look: L('#d63bb8', '#cdd8ff', '#5a2ab0', '#1f3a94', '#5fe8ff', '#7dfcff', 'fin'), perk: '+12% velocità d’attacco', bonus: { haste: 0.12 }, how: 'Scopri 3 fusioni', ok: (s) => s.fusions >= 3 },
  { id: 'cyber', name: 'Cyber Phantom', look: L('#2b3070', '#8fa0d0', '#1c1f52', '#ff3fc0', '#35e8ff', '#ff5ad8', 'antlers'), perk: '+12% velocità', bonus: { speed: 0.12 }, how: 'Completa 3 mondi', ok: (s) => s.worlds >= 3 },
  { id: 'shadow', name: 'Shadow King', look: L('#3a2f78', '#8d86b8', '#1c1548', '#7a35d6', '#b98cff', '#d06bff', 'crown'), perk: '-10% ricarica poteri', bonus: { cooldown: 0.1 }, how: 'Schiva 150 volte', ok: (s) => s.dodges >= 150 },
  { id: 'golden', name: 'Golden Emperor', look: L('#f0a820', '#fff0c8', '#c22c4c', '#7a1238', '#fff2b0', '#ffffff', 'crown'), perk: '+30% monete', bonus: { greed: 0.3 }, how: 'Raccogli 5.000 monete in totale', ok: (s) => s.coins >= 5000 },
  { id: 'infernal', name: 'Infernal Commander', look: L('#33182e', '#b07a6a', '#e8332c', '#ff9a2e', '#ffb531', '#ff7a1e', 'horns'), perk: '+25% effetti elementali', bonus: { elemental: 0.25 }, how: 'Sconfiggi 20 boss', ok: (s) => s.bosses >= 20 },
  { id: 'cosmic', name: 'Cosmic Monarch', look: L('#1f3a94', '#b9c8ff', '#0f1b5c', '#a45cff', '#ff9ee0', '#8ff0ff', 'halo'), perk: '+20% danni dei poteri', bonus: { power: 0.2 }, how: 'Raggiungi l’ondata 20 in Endless', ok: (s) => s.endlessWave >= 20 },
  { id: 'apocalypse', name: 'Apocalypse Armor', look: L('#1a1436', '#ffcf4a', '#7a0f3c', '#ff3d5e', '#ffcf4a', '#ff3d5e', 'halo'), perk: '+15% danni e +20 vita', bonus: { damage: 0.15, vitality: 20 }, how: 'Sconfiggi The Eternal Overlord', ok: (s) => s.throneDown },
];

// ── Achievements & daily missions ────────────────────────────────────────
export interface AchDef { id: string; name: string; desc: string; coins: number; goal: number; val: (s: Counters) => number }
const A = (id: string, name: string, desc: string, coins: number, goal: number, val: (s: Counters) => number): AchDef => ({ id, name, desc, coins, goal, val });
export const ACHIEVEMENTS: AchDef[] = [
  A('first', 'Primo sangue di ferro', 'Elimina 50 nemici', 50, 50, (s) => s.kills),
  A('k1000', 'Mietitore reale', 'Elimina 1.000 nemici', 200, 1000, (s) => s.kills),
  A('k10000', 'Flagello dei mondi', 'Elimina 10.000 nemici', 1000, 10000, (s) => s.kills),
  A('boss1', 'Uccisore di titani', 'Sconfiggi un boss', 100, 1, (s) => s.bosses),
  A('boss5', 'Sala dei trofei', 'Sconfiggi 5 boss diversi', 400, 5, (s) => s.bossKinds),
  A('boss10', 'Nessuno in piedi', 'Sconfiggi tutti i 10 boss', 1200, 10, (s) => s.bossKinds),
  A('pow6', 'Mezzo dio', 'Possiedi 6 poteri', 300, 6, (s) => s.powers),
  A('pow12', 'Arsenale divino', 'Possiedi tutti i 12 poteri', 1000, 12, (s) => s.powers),
  A('fus1', 'Alchimista', 'Scopri una fusione', 100, 1, (s) => s.fusions),
  A('fus8', 'Gran fonditore', 'Scopri 8 fusioni', 500, 8, (s) => s.fusions),
  A('fus15', 'Maestro della forgia', 'Scopri tutte le 15 fusioni', 1500, 15, (s) => s.fusions),
  A('w3', 'Conquistatore', 'Completa 3 mondi', 250, 3, (s) => s.worlds),
  A('w10', 'Trono eterno', 'Completa tutti i mondi', 2000, 10, (s) => s.worlds),
  A('combo', 'Inarrestabile', 'Raggiungi una combo di 100', 200, 100, (s) => s.bestCombo),
  A('dodge', 'Intoccabile', 'Schiva 100 volte', 150, 100, (s) => s.dodges),
  A('crit', 'Punto debole', 'Metti a segno 2.000 critici', 300, 2000, (s) => s.crits),
  A('evo', 'Forma perfetta', 'Evolvi un’arma', 200, 1, (s) => s.evolved),
  A('arms', 'Collezionista d’armi', 'Sblocca tutte le 8 armi', 600, 8, (s) => s.weapons),
  A('surv', 'Ultimo in piedi', 'Vinci una Survival', 400, 1, (s) => s.survivalWins),
  A('end15', 'Senza fine', 'Raggiungi l’ondata 15 in Endless', 500, 15, (s) => s.endlessWave),
  A('rush', 'Corsa al massacro', 'Batti 5 boss in una Boss Rush', 500, 5, (s) => s.rushBest),
  A('lvl10', 'Sovrano esperto', 'Raggiungi il livello account 10', 500, 10, (s) => s.level),
];
export type DailyKey = 'kills' | 'bosses' | 'coins' | 'dodges' | 'powersCast' | 'runs' | 'levels' | 'fusionsCast' | 'elites';
export interface DailyDef { key: DailyKey; text: (n: number) => string; goal: number; coins: number }
export const DAILIES: DailyDef[] = [
  { key: 'kills', text: (n) => `Elimina ${n} nemici`, goal: 300, coins: 120 }, { key: 'kills', text: (n) => `Elimina ${n} nemici`, goal: 600, coins: 200 },
  { key: 'bosses', text: (n) => `Sconfiggi ${n} boss`, goal: 2, coins: 180 }, { key: 'coins', text: (n) => `Raccogli ${n} monete in partita`, goal: 150, coins: 120 },
  { key: 'dodges', text: (n) => `Schiva ${n} volte`, goal: 40, coins: 90 }, { key: 'powersCast', text: (n) => `Usa ${n} volte i poteri`, goal: 30, coins: 110 },
  { key: 'runs', text: (n) => `Gioca ${n} partite`, goal: 3, coins: 100 }, { key: 'levels', text: (n) => `Sali di ${n} livelli in partita`, goal: 20, coins: 130 },
  { key: 'fusionsCast', text: (n) => `Attiva ${n} fusioni`, goal: 5, coins: 160 }, { key: 'elites', text: (n) => `Sconfiggi ${n} mini-boss`, goal: 3, coins: 150 },
];
