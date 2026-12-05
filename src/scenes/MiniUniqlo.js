// Easter egg "OPERAZIONE UNIQLO" (05/12, fase 1).
// Dopo il 3° amico battuto un corteo invade viale Lombardia (Level.js); poi qui:
// introduzione (Rinascente -> "A SINISTRA? MAI!" -> incrocio con Aurelio) e gameplay verticale:
// il giocatore muove SOLO Aurelio (trascinando il dito, come nel livello), Antonio lo segue con un po' di ritardo.
//  - Caos vero (bidoni, molotov, transenne, monopattini): Antonio non si scompone, ma se lo colpisce perde un acquisto.
//    Su Aurelio rimbalza e basta: Aurelio fa da scudo.
//  - Manifestanti innocui: non fanno niente, ma vicino a loro sale il LIVELLO CENTRO SOCIALE (la paura di Antonio).
//    Al 100% Antonio va nel panico e lancia in aria un acquisto.
//  - Gli acquisti lanciati atterrano davanti: Aurelio li riprende passandoci sopra; se scivolano sotto, sono persi.
//  - Le gag sono a copione (UNIQLO.script): durante le gag la strada rallenta e non arriva niente.
// Vinto = almeno UNIQLO.winItems acquisti su 5 salvati -> occhiali da sole su Aurelio per il resto della partita.
// Fase 2 (da fare): regia cinematografica dell'introduzione e del finale, audio, rifiniture delle gag e di Lollo.
import { W, H, txt, save } from '../util.js';
import { sfx } from '../sfx.js';
import { PALETTE, SPRITES } from '../data/sprites.js';
import { UNIQLO as U } from '../data/characters.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const fit = (im, px) => im.setScale(px / Math.max(im.width, im.height));   // icona grande al massimo px
const L = U.lines;

// Acquisti di Antonio (in alto nell'HUD)
const ITEMS = [
  { key: 'busta', tex: 'ul_busta' },
  { key: 'profumo', tex: 'ul_profumo' },
  { key: 'occhiali', tex: 'occhiali' },
  { key: 'portafoglio', tex: 'portafoglio' },
  { key: 'costume', tex: 'ul_costume' }
];

// ---------- pixel art (stessa palette e stesso contorno automatico di sprites.js) ----------
const MANIF = [
  '...hhhhhhhh...',
  '..hhhhhhhhhh..',
  '..hssssssssh..',
  '.sskksssskkss.',
  '.ssessssssess.',
  '.sssssSSsssss.',
  '..ssssssssss..',
  '..sssmmmmsss..',
  '...ssssssss...',
  '..TTTTTTTTTT..',
  '.TTTTTTTTTTTT.',
  'TTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTT',
  'sTTTTTTTTTTTTs',
  'sTTTTTTTTTTTTs',
  '..TTTTTTTTTT..',
  '..jjjjjjjjjj..',
  '..jjjj..jjjj..',
  '..jjjj..jjjj..',
  '.nnnnn..nnnnn.'
];
const MANIF_VAR = { ul_manif1: ['v', 'h'], ul_manif2: ['r', 'd'], ul_manif3: ['O', 'L'], ul_manif4: ['B', 'K'] };
const RAGAZZA = [
  '...HHHHHHHH...',
  '..HHHHHHHHHH..',
  '.HHHssssssHHH.',
  '.HHsWesseWsHH.',
  '.HHsssSSsssHH.',
  '.HHssRRRRssHH.',
  '.HHHssssssHHH.',
  '.HHH.ssss.HHH.',
  '.HHOOOOOOOOHH.',
  '..OOOOOOOOOO..',
  '.sOOOOOOOOOOs.',
  '.sOOOOOOOOOOs.',
  '..OOOOOOOOOO..',
  '..jjjjjjjjjj..',
  '..jjjj..jjjj..',
  '..jjjj..jjjj..',
  '.nnnnn..nnnnn.'
];
const RAGAZZA_PERPLESSA = RAGAZZA.map((r, i) => i === 3 ? '.HHWesssseWHH.' : i === 5 ? '.HHsssRRsssHH.' : r);
const PX = {
  ul_ragazza: RAGAZZA,
  ul_ragazza_perplessa: RAGAZZA_PERPLESSA,
  ul_poliziotto: [
    '...JJJJJJJJ...',
    '..JJJJyyJJJJ..',
    '.KKKKKKKKKKKK.',
    '..ssssssssss..',
    '.sskksssskkss.',
    '.ssessssssess.',
    '.sssssSSsssss.',
    '..sssmmmmsss..',
    '...ssssssss...',
    '..BBBBGGBBBB..',
    '.BBBBBBBBBBBB.',
    'BBByBBBBBBBBBB',
    'BBBBBBBBBBBBBB',
    'sBBBBBBBBBBBBs',
    'sKKKKKKKKKKKKs',
    '..JJJJJJJJJJ..',
    '..JJJJ..JJJJ..',
    '..JJJJ..JJJJ..',
    '.KKKKK..KKKKK.'
  ],
  ul_maranza: [
    '..KKKKKKKKK...',
    '.KKKKKKKKKKKK.',
    '..ssssssssss..',
    '.sskksssskkss.',
    '.ssessssssess.',
    '.sssssSSsssss.',
    '..sssmmmmsss..',
    '...ssssssss...',
    '..gggNNNNggg..',
    '.gggggggggggg.',
    'gWggggggggggWg',
    'gWggggggggggWg',
    'sWggggggggggWs',
    's.gggggggggg.s',
    '..gWggggggWg..',
    '..gWgg..ggWg..',
    '..gWgg..ggWg..',
    '.WWWWW..WWWWW.'
  ],
  ul_silvio: [
    '....hhhhhhhh....',
    '...hhhhhhhhhh...',
    '..hsssssssssssh.',
    '..sssssssssssss.',
    '.sskksssssskksss',
    '.sseWssssssWesss',
    '.ssssssSSsssssss',
    '.sssssSSSssssss.',
    '.ssmwwwwwwwwmss.',
    '..ssmmmmmmmmss..',
    '...ssssssssss...',
    '..nnnnwwwwnnnn..',
    '.nnnnnwBBwnnnnn.',
    'nnnnnnnBBnnnnnnn',
    'nnnnnnnBBnnnnnnn',
    'nnnnnnnnnnnnnnnn'
  ],
  ul_bidone: [
    '...xxxxxx...',
    '.xxxxxxxxxx.',
    'xxxxxxxxxxxx',
    '.QqqQqqQqqQ.',
    '.QqqQqqQqqQ.',
    '.QqqQqqQqqQ.',
    '.QqqQqqQqqQ.',
    '.QqqQqqQqqQ.',
    '.QqqQqqQqqQ.',
    '.QqqQqqQqqQ.',
    '.qqqqqqqqqq.',
    '..KK....KK..'
  ],
  ul_molotov: [
    '..yo..',
    '.oyyo.',
    '.oyyo.',
    '..ww..',
    '..vv..',
    '.vvvv.',
    '.vVvv.',
    '.vVvv.',
    '.vvvv.',
    '.vvvv.'
  ],
  ul_monopattino: [
    '...........KKK..',
    '............K...',
    '............K...',
    '............K...',
    '.xxxxxxxxxxxK...',
    'xQQQQQQQQQQQQx..',
    '.KK.......KK....',
    '.KK.......KK....'
  ],
  ul_busta: [
    '...NNNN...',
    '..N....N..',
    '.pppppppp.',
    '.pppppppp.',
    '.pppNNppp.',
    '.pppNNppp.',
    '.pppppppp.',
    '.pppppppp.',
    '.pppppppp.'
  ],
  ul_profumo: [
    '...NN...',
    '...NN...',
    '..NNNN..',
    '.GGGGGG.',
    '.GWGGGG.',
    '.GWGOGG.',
    '.GGOOGG.',
    '.GGGGGG.',
    '.GGGGGG.'
  ],
  ul_costume: [
    'WWWWWWWWWWWW',
    'GyGrGyGrGyGr',
    'rGyGrGyGrGyG',
    'GyGrGyGrGyGr',
    'rGyGrG.GyGrG',
    'GyGrG...yGrG'
  ],
  ul_volantino: [
    'WWWWWW',
    'WxxxxW',
    'WWWWWW',
    'WxxxWW',
    'WWWWWW',
    'WxxWWW'
  ],
  ul_cartello: [
    'WWWWWWWWWWWWWW',
    'WrrrrWWWWrrrrW',
    'WWWWWWWWWWWWWW',
    'WvvvvvvvvvvvvW',
    'WWWWWWWWWWWWWW',
    '......MM......',
    '......MM......',
    '......MM......',
    '......MM......'
  ],
  // occhiali da sole "cool" che Aurelio indossa nel livello dopo la vittoria
  ul_occhiali_aur: [
    'KKKKKKKKKK',
    'KGKK..KGKK'
  ],
  // cuffie di Antonio (stessa misura di antonio_fianchi, si sovrappongono)
  ul_cuffie: [
    '....rrrrrrrrrr....',
    '...r..........r...',
    '...r..........r...',
    '..rr..........rr..',
    '..rr..........rr..',
    '..................',
    '..................', '..................', '..................', '..................', '..................',
    '..................', '..................', '..................', '..................', '..................',
    '..................', '..................', '..................', '..................', '..................'
  ],
  ul_cuffie1: [
    '....rrrrrrrrrr....',
    '...r..........r...',
    '...r..........rr..',
    '..rr...........rr.',
    '..rr..............',
    '..................',
    '..................', '..................', '..................', '..................', '..................',
    '..................', '..................', '..................', '..................', '..................',
    '..................', '..................', '..................', '..................', '..................'
  ],
  ul_nota: [
    '..KK',
    '..KW',
    '..K.',
    'KKK.',
    'KKK.'
  ]
};

function raster(scene, key, rows) {
  const w = Math.max(...rows.map(r => r.length)) + 2, h = rows.length + 2;
  const px = (x, y) => { const r = rows[y - 1]; return r ? (r[x - 1] || '.') : '.'; };
  const tex = scene.textures.createCanvas(key, w, h), ctx = tex.getContext();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = px(x, y);
    if (c !== '.' && PALETTE[c]) { ctx.fillStyle = PALETTE[c]; ctx.fillRect(x, y, 1, 1); }
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const n = px(x + dx, y + dy); return n !== '.' && PALETTE[n]; })) {
      ctx.fillStyle = '#1a1423'; ctx.fillRect(x, y, 1, 1);
    }
  }
  tex.refresh();
}

// Texture dell'easter egg: le usa anche il livello (corteo e occhiali), si creano una volta sola
export function makeUniqloTex(scene) {
  if (scene.textures.exists('ul_bidone')) return;
  for (const [k, rows] of Object.entries(PX)) raster(scene, k, rows);
  for (const [k, [top, hair]] of Object.entries(MANIF_VAR)) raster(scene, k, MANIF.map(r => r.replace(/T/g, top).replace(/h/g, hair)));
  // Lollo intero (testa di sprites.js + corpo)
  raster(scene, 'ul_lollo', SPRITES.lollo.concat([
    'BBBBBwwwwBBBBB', 'sBBBBwwwwBBBBs', 'sBBBBwwwwBBBBs', '..BBBBBBBBBB..',
    '..jjjjjjjjjj..', '..jjjj..jjjj..', '..jjjj..jjjj..', '.nnnnn..nnnnn.']));
  // Antonio sospettoso (ritratto della barra)
  raster(scene, 'ul_antonio_sospetto', SPRITES.antonio.map((r, i) => i === 4 ? '.ssskksskksss.' : i === 5 ? '.sseesssseess.' : i === 9 ? '.bbbssmmssbbb.' : r));

  // Bandiera palestinese su un'asta (20x34)
  const fl = scene.textures.createCanvas('ul_bandiera', 20, 34), f = fl.getContext();
  f.fillStyle = '#1a1423'; f.fillRect(0, 0, 4, 34); f.fillRect(3, 0, 17, 12);
  f.fillStyle = '#5e3a1c'; f.fillRect(1, 1, 2, 33);
  f.fillStyle = '#151515'; f.fillRect(3, 1, 16, 3);
  f.fillStyle = '#f4f1ea'; f.fillRect(3, 4, 16, 3);
  f.fillStyle = '#2f8a3a'; f.fillRect(3, 7, 16, 4);
  f.fillStyle = '#d4142a'; for (let y = 1; y < 11; y++) { const w = 6 - Math.abs(y - 5.5); f.fillRect(3, y, Math.max(1, Math.round(w)), 1); }
  fl.refresh();

  // Transenna (56x16): barriera metallica
  const tr = scene.textures.createCanvas('ul_transenna', 56, 16), t = tr.getContext();
  t.fillStyle = '#1a1423'; t.fillRect(0, 0, 56, 16);
  t.fillStyle = '#9a948c'; t.fillRect(1, 1, 54, 3); t.fillRect(1, 11, 54, 3);
  for (let x = 1; x < 55; x += 5) t.fillRect(x, 1, 2, 13);
  t.fillStyle = '#c8c4bc'; t.fillRect(1, 1, 54, 1);
  t.fillStyle = '#1a1423'; t.fillRect(3, 14, 6, 2); t.fillRect(47, 14, 6, 2);
  tr.refresh();

  // Centro di Milano (sfondo che scorre): lastricato in pietra, binari del tram, portici ai lati
  const RH = 96, st = scene.textures.createCanvas('ul_strada', W, RH), c = st.getContext();
  c.fillStyle = '#9b958c'; c.fillRect(0, 0, W, RH);
  c.fillStyle = '#8c867d';
  for (let y = 0; y < RH; y += 12) for (let x = (y / 12) % 2 ? 0 : 14; x < W; x += 28) c.fillRect(x, y, 1, 12);
  for (let y = 0; y < RH; y += 12) c.fillRect(0, y, W, 1);
  for (let i = 0; i < 160; i++) { c.fillStyle = Math.random() < 0.5 ? '#a8a298' : '#8f897f'; c.fillRect(Math.floor(Math.random() * W), Math.floor(Math.random() * RH), 2, 1); }
  // binari del tram
  c.fillStyle = '#6e6a66'; [112, 124, 146, 158].forEach(x => c.fillRect(x, 0, 2, RH));
  c.fillStyle = '#c8c4bc'; [112, 124, 146, 158].forEach(x => c.fillRect(x, 0, 1, RH));
  // portici
  c.fillStyle = '#6a5240'; c.fillRect(0, 0, 20, RH); c.fillRect(W - 20, 0, 20, RH);
  c.fillStyle = '#4e3a2c'; c.fillRect(18, 0, 2, RH); c.fillRect(W - 20, 0, 2, RH);
  c.fillStyle = '#d8cbb4'; c.fillRect(2, 30, 12, 14); c.fillRect(W - 14, 78, 12, 14);   // colonne
  c.fillStyle = '#b8ab94'; c.fillRect(2, 42, 12, 2); c.fillRect(W - 14, 90, 12, 2);
  st.refresh();
}

export class MiniUniqlo extends Phaser.Scene {
  constructor() { super('MiniUniqlo'); }

  init(data) { this.standalone = !!data?.standalone; }

  create() {
    makeUniqloTex(this);
    // ---- stato (tutto azzerato a ogni avvio) ----
    this.phase = 'intro'; this.canStart = false; this.canLeave = false; this.win_ = false;
    this.T = 0; this.playT = 0; this.spd = 1; this.spdTarget = 1;
    this.gag = 0; this.ending = false; this.inputOn = true;
    this.targetX = null; this.stun = 0; this.hurtAnt = 0;
    this.meter = 0; this.panicCd = 0; this.lineCd = 0; this.chantCd = 0; this.portraitKey = '';
    this.held = ITEMS.map(i => i.key); this.lost = []; this.drops = [];
    this.npcs = []; this.threats = []; this.fires = []; this.props = [];
    this.timers = { bin: 2500, group: 1500, barrier: 3000, molotov: 4000 };
    this.hist = []; this.bubbles = {}; this.hint = null; this.speakers = {};
    this.autoWalk = false; this.shop = null; this.mus = null; this.noteEv = null; this.canSkipNow = false; this.outside = null;
    this.script = Object.entries(U.script).sort((a, b) => a[1] - b[1]);
    this.scriptIdx = 0;
    this.cameras.main.setZoom(1).centerOn(W / 2, H / 2);

    this.input.on('pointerdown', p => this.down(p));
    this.input.on('pointermove', p => { if (p.isDown && this.phase === 'play' && this.inputOn) this.targetX = p.x; });
    this.input.on('pointerup', () => { this.targetX = null; });
    this.keys = this.input.keyboard?.createCursorKeys();
    const stopMusic = () => this.musicOff();
    this.events.once('shutdown', stopMusic);

    const seen = save.get('uniqloVisto', false);
    this.canSkip = seen;
    this.intro();
  }

  // ================= INTRODUZIONE (versione base: la regia vera arriva nella fase 2) =================
  intro() {
    this.introC = this.add.container(0, 0).setDepth(30);
    this.introTimers = [];
    const at = (ms, fn) => this.introTimers.push(this.time.delayedCall(ms, () => { if (this.phase === 'intro') fn(); }));
    const C = this.introC;
    // cambio d'inquadratura: via tutto quello che c'era (animazioni comprese)
    C.removeAll = (destroy) => { const all = [...C.list]; all.forEach(o => { this.tweens.killTweensOf(o); if (o.list) o.list.forEach(ch => this.tweens.killTweensOf(ch)); }); Phaser.GameObjects.Container.prototype.removeAll.call(C, destroy); return C; };
    const black = this.add.rectangle(W / 2, H / 2, W, H, 0x000000); C.add(black);
    C.add(txt(this, W / 2, H / 2, 'INTANTO, IN DUOMO...', 8, '#bfe3f0'));
    if (this.canSkip) this.skipTxt = txt(this, W - 8, H - 12, 'TOCCA PER SALTARE', 7, '#c8b49a', 1).setOrigin(1, 0.5).setDepth(40);
    this.time.delayedCall(300, () => { this.canSkipNow = true; });

    // Scena 1-2: dentro la Rinascente, Antonio sceglie i profumi in cuffia; fuori dalla vetrina il caos
    at(1700, () => {
      C.removeAll(true);
      const g = this.add.graphics(); C.add(g);
      g.fillStyle(0xe8dcc8).fillRect(0, 0, W, H);                       // parete chiara
      g.fillStyle(0x1a1423).fillRect(14, 40, W - 28, 196);              // vetrina
      g.fillStyle(0x4a4a55).fillRect(18, 44, W - 36, 188);              // fuori: la strada
      g.fillStyle(0x3a3a44).fillRect(18, 200, W - 36, 32);
      const out = this.add.container(0, 0); C.add(out);
      const mask = this.make.graphics({}, false).fillRect(18, 44, W - 36, 188);
      out.setMask(mask.createGeometryMask());
      this.outside = out; this.outT = 0;
      g.fillStyle(0xf4f1ea, 0.18).fillRect(18, 44, 60, 188).fillRect(150, 44, 20, 188);   // riflessi sul vetro
      g.fillStyle(0x1a1423).fillRect(W / 2 - 1, 40, 2, 196);
      g.fillStyle(0xc8a682).fillRect(0, 330, W, 30); g.fillStyle(0xa07e5c).fillRect(0, 356, W, 4);   // bancone
      g.fillStyle(0xd8cbb4).fillRect(0, 360, W, H - 360);
      this.antIntro = this.add.image(W / 2 + 30, 300, 'antonio_fianchi').setScale(3); C.add(this.antIntro);
      this.phones = this.add.image(this.antIntro.x, this.antIntro.y, 'ul_cuffie').setScale(3); C.add(this.phones);
      // profumi in primo piano (visti quasi dal punto di vista di un flacone)
      [[30, 418, 5], [92, 430, 4], [W - 40, 420, 5], [W - 98, 436, 3.5]].forEach(([x, y, s]) => C.add(this.add.image(x, y, 'ul_profumo').setScale(s)));
      this.tweens.add({ targets: [this.antIntro, this.phones], angle: { from: -4, to: 4 }, duration: 380, yoyo: true, repeat: -1 });
      this.phonesOn = true;
      this.musicOn();
      this.noteEv = this.time.addEvent({ delay: 520, loop: true, callback: () => {
        if (!this.phonesOn) return;
        const n = this.add.image(this.antIntro.x + Phaser.Math.Between(-20, 20), this.antIntro.y - 50, 'ul_nota').setScale(2); C.add(n);
        this.tweens.add({ targets: n, y: n.y - 50, x: n.x + Phaser.Math.Between(-16, 16), alpha: 0, duration: 1300, onComplete: () => n.destroy() });
      } });
    });
    // Scena 3: si toglie una cuffia, arriva tutto il rumore di fuori
    at(6300, () => {
      this.phonesOn = false; this.musicOff(); this.noisy = true;
      this.tweens.killTweensOf([this.antIntro, this.phones]); this.antIntro.setAngle(0); this.phones.setAngle(0).setTexture('ul_cuffie1');
      sfx.noise(0.6, 900, 0.08); this.chant(0.05);
      this.sayAt(this.antIntro.x, this.antIntro.y - 64, '!', 900, '#ff6b5b');
    });
    at(7300, () => this.sayAt(this.antIntro.x, this.antIntro.y - 64, L.sgradevole, 1500));
    // Fuori: il poliziotto gli indica la sinistra
    at(9000, () => {
      C.removeAll(true); this.outside = null; this.noteEv?.remove();
      this.streetBg(C);
      const cop = this.add.image(196, 300, 'ul_poliziotto').setScale(3); C.add(cop);
      this.antIntro = this.add.image(70, 304, 'antonio_fianchi').setScale(3); C.add(this.antIntro);
      C.add(this.add.image(46, 330, 'ul_busta').setScale(2.4));
      this.sayAt(cop.x, cop.y - 56, L.poliziotto, 1900);
      const arr = txt(this, cop.x - 46, cop.y - 6, '<', 14, '#f4d03f'); C.add(arr);
      this.tweens.add({ targets: arr, x: arr.x - 8, duration: 250, yoyo: true, repeat: 6 });
      this.chant(0.04);
    });
    // Pausa drammatica e primissimo piano
    at(11400, () => {
      C.removeAll(true);
      C.add(this.add.rectangle(W / 2, H / 2, W, H, 0x1a1423));
      const face = this.add.image(W / 2, H / 2 - 10, 'antonio').setScale(1); C.add(face);
      this.tweens.add({ targets: face, scale: 9, duration: 600, ease: 'Quad.out' });
    });
    at(12300, () => { sfx.tone([196, 185, 147], 0.22, 'sawtooth', 0.06); this.sayAt(W / 2, 96, L.mai, 1700, '#f4d03f', 12); });
    // Antonio va a destra, verso il caos
    at(14200, () => {
      C.removeAll(true); this.streetBg(C);
      this.antIntro = this.add.image(120, 304, 'antonio_fianchi').setScale(3); C.add(this.antIntro);
      this.tweens.add({ targets: this.antIntro, x: W + 50, duration: 1200, ease: 'Quad.in' });
      C.add(txt(this, 60, 250, '>', 14, '#ff6b5b'));
      sfx.noise(0.4, 700, 0.07);
    });
    // Scena 4: l'incrocio. Aurelio esce dalla metro Duomo
    at(15700, () => {
      C.removeAll(true); this.streetBg(C, true);
      C.add(this.add.image(50, 236, 'metro').setScale(2.5));
      const aur = this.add.image(78, 360, 'aurelio').setScale(3); C.add(aur);
      this.tweens.add({ targets: aur, y: 296, duration: 700, ease: 'Quad.out' });
      this.antIntro = this.add.image(W + 40, 304, 'antonio_fianchi').setScale(3); C.add(this.antIntro);
      this.tweens.add({ targets: this.antIntro, x: 190, duration: 700, delay: 300, ease: 'Quad.out' });
      this.chant(0.05);
    });
    at(16900, () => this.sayAt(190, 238, L.incontro, 2800));
    at(19900, () => this.instructions());
  }

  streetBg(C, cross) {
    const g = this.add.graphics(); C.add(g);
    g.fillStyle(0xd8cbb4).fillRect(0, 0, W, 210);                          // palazzi
    g.fillStyle(0xc4b59c); for (let x = 10; x < W; x += 44) g.fillRect(x, 30, 26, 40).fillRect(x, 100, 26, 40);
    g.fillStyle(0x9b958c).fillRect(0, 210, W, H - 210);                     // lastricato
    g.fillStyle(0x8c867d); for (let y = 222; y < H; y += 14) g.fillRect(0, y, W, 1);
    if (cross) { g.fillStyle(0xf4f1ea); for (let x = 20; x < W; x += 24) g.fillRect(x, 400, 14, 30); }
    // caos sullo sfondo: bandiere e gente che corre
    for (let i = 0; i < 4; i++) {
      const p = this.add.image(Phaser.Math.Between(20, W - 20), 214, pick(['ul_manif1', 'ul_manif2', 'ul_manif3', 'ul_manif4'])).setScale(1.4); C.add(p);
      const flag = i % 2 ? this.add.image(p.x + 10, p.y - 18, 'ul_bandiera').setScale(1.2) : null; if (flag) C.add(flag);
      const dir = i % 2 ? 1 : -1;
      this.tweens.add({ targets: flag ? [p, flag] : p, x: `+=${dir * 300}`, duration: Phaser.Math.Between(3500, 6000) });
    }
  }

  // Fuori dalla vetrina della Rinascente: il caos in loop (si vede solo dentro la vetrina)
  updateOutside(dt) {
    const o = this.outside; if (!o) return;
    this.outT -= dt;
    if (this.outT > 0) return;
    this.outT = Phaser.Math.Between(260, 520);
    const r = Math.random(), dir = Math.random() < 0.5 ? 1 : -1, x0 = dir > 0 ? -20 : W + 20;
    if (r < 0.55) {   // gente che passa (alcuni con la bandiera)
      const p = this.add.image(x0, Phaser.Math.Between(150, 220), pick(['ul_manif1', 'ul_manif2', 'ul_manif3', 'ul_manif4', 'ul_maranza'])).setScale(1.6).setFlipX(dir < 0);
      o.add(p);
      const fl = Math.random() < 0.45 ? this.add.image(p.x + 12, p.y - 20, 'ul_bandiera').setScale(1.4) : null; if (fl) o.add(fl);
      this.tweens.add({ targets: fl ? [p, fl] : p, x: `+=${dir * (W + 60)}`, duration: Phaser.Math.Between(1800, 3600), onComplete: () => { p.destroy(); fl?.destroy(); } });
    } else if (r < 0.75) {   // bidone che vola
      const b = this.add.image(x0, Phaser.Math.Between(80, 160), 'ul_bidone').setScale(1.8); o.add(b);
      this.tweens.add({ targets: b, x: `+=${dir * (W + 60)}`, angle: dir * 720, duration: 1300, onComplete: () => b.destroy() });
    } else {   // lampeggianti blu della polizia
      const l = this.add.rectangle(Phaser.Math.Between(40, W - 40), 70, W - 36, 120, 0x3a6aff, 0.25); o.add(l);
      this.tweens.add({ targets: l, alpha: 0, duration: 260, yoyo: true, repeat: 1, onComplete: () => l.destroy() });
    }
  }

  // ---------- musica in cuffia (motivetto latino ORIGINALE, provvisorio: fase 2) ----------
  musicOn() {
    if (this.mus) return;
    const MEL = [64, 0, 67, 69, 67, 64, 62, 0, 60, 62, 64, 0, 62, 60, 57, 0];
    let i = 0;
    this.mus = this.time.addEvent({ delay: 190, loop: true, callback: () => {
      const n = MEL[i++ % MEL.length];
      if (n) sfx.noteAt(n, sfx.now() || 0, 0.16, 'triangle', 0.05);
      if (i % 4 === 1) sfx.noteAt(45 + (Math.floor(i / 8) % 2 ? 5 : 0), sfx.now() || 0, 0.18, 'square', 0.025);
    } });
  }
  musicOff() { this.mus?.remove(); this.mus = null; }

  // cori del corteo (provvisori): tre "OH" con un po' di rumore
  chant(vol = 0.04) {
    sfx.tone([233, 233, 262], 0.16, 'square', vol * 0.6);
    sfx.noise(0.5, 500, vol);
  }

  sayAt(x, y, s, ms, col = '#ffffff', size = 8) {
    const t = txt(this, Phaser.Math.Clamp(x, 60, W - 60), y, s, size, col).setDepth(35);
    this.introC?.add(t);
    this.time.delayedCall(ms, () => t.destroy());
    return t;
  }

  // ---------- spiegazione ----------
  instructions() {
    this.introTimers.forEach(t => t.remove()); this.noteEv?.remove(); this.musicOff();
    this.skipTxt?.destroy(); this.skipTxt = null;
    this.introC?.destroy(); this.introC = null; this.outside = null;
    save.set('uniqloVisto', true);
    this.phase = 'rules'; this.canStart = false;
    this.buildPlay();
    const g = this.add.container(0, 0).setDepth(40);
    const cy = H / 2 - 4, hh = 380;
    g.add(this.add.rectangle(W / 2, cy, W - 20, hh, 0x1a1423, 0.95).setStrokeStyle(3, 0xf4d03f));
    let y = cy - hh / 2 + 20;
    g.add(txt(this, W / 2, y, 'OPERAZIONE UNIQLO', 11, '#f4d03f')); y += 22;
    g.add(txt(this, W / 2, y, 'PORTA ANTONIO DA UNIQLO', 7, '#ffffff')); y += 26;
    g.add(this.add.image(W / 2 - 18, y, 'aurelio').setScale(1.2)); g.add(this.add.image(W / 2 + 14, y + 6, 'antonio_fianchi').setScale(1.2)); y += 30;
    g.add(txt(this, W / 2, y, 'TRASCINA IL DITO:\nANTONIO TI SEGUE', 7, '#bfe3f0')); y += 32;
    [['ul_bidone', 1.6], ['ul_molotov', 2], ['ul_transenna', 0.7]].forEach(([k, s], i) => g.add(this.add.image(W / 2 + (i - 1) * 40, y, k).setScale(s))); y += 24;
    g.add(txt(this, W / 2, y, 'FAI DA SCUDO CONTRO IL CAOS', 7, '#ff6b5b')); y += 26;
    ITEMS.forEach((it, i) => g.add(fit(this.add.image(W / 2 + (i - 2) * 34, y, it.tex), 24))); y += 24;
    g.add(txt(this, W / 2, y, 'RIPRENDI I SUOI ACQUISTI\nQUANDO LI LANCIA', 7, '#8bd650')); y += 44;
    g.add(this.add.image(W / 2 - 10, y, 'ul_manif1').setScale(1.2)); g.add(this.add.image(W / 2 + 4, y - 10, 'ul_bandiera').setScale(1)); y += 28;
    g.add(txt(this, W / 2, y, 'TIENILO LONTANO DAI MANIFESTANTI:\nLIVELLO CENTRO SOCIALE!', 7, '#ff9ecb')); y += 32;
    g.add(txt(this, W / 2, y, 'SALVA ALMENO ' + U.winItems + ' ACQUISTI SU 5', 7, '#f4d03f')); y += 26;
    const go = txt(this, W / 2, y, 'TOCCA PER PARTIRE', 8, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.rulesBox = g;
    this.time.delayedCall(600, () => { this.canStart = true; });
  }

  // ================= GAMEPLAY =================
  buildPlay() {
    this.bg = this.add.tileSprite(W / 2, H / 2, W, H, 'ul_strada').setDepth(0);
    this.fxG = this.add.graphics().setDepth(2);
    this.aur = { x: W / 2, y: U.aurY };
    this.ant = { x: W / 2, y: U.antY, jump: 0 };
    this.antImg = this.add.image(this.ant.x, this.ant.y, 'antonio_fianchi').setScale(2).setDepth(5);
    this.aurImg = this.add.image(this.aur.x, this.aur.y, 'aurelio').setScale(2).setDepth(5.5);
    this.topG = this.add.graphics().setDepth(9);   // luce celeste, effetti sopra i personaggi

    // HUD
    this.add.rectangle(W / 2, 12, W, 24, 0x1a1423, 0.85).setDepth(20);
    txt(this, W / 2, 12, 'OPERAZIONE UNIQLO', 8, '#f4d03f').setDepth(21);
    this.add.rectangle(W / 2, 48, W, 48, 0x1a1423, 0.6).setDepth(20);
    this.itemIcons = ITEMS.map((it, i) => {
      return fit(this.add.image(20 + i * 30, 36, it.tex).setDepth(21), 22);
    });
    this.itemX = this.add.graphics().setDepth(22);
    txt(this, 8, 60, 'LIVELLO CENTRO SOCIALE', 7, '#ff9ecb', 0).setOrigin(0, 0.5).setDepth(21);
    this.meterG = this.add.graphics().setDepth(21);
    this.meterTxt = txt(this, 214, 60, '0%', 7, '#ffffff', 0).setOrigin(0, 0.5).setDepth(21);
    this.portrait = this.add.image(W - 22, 38, 'antonio').setScale(2).setDepth(21);
    this.fingerHint = txt(this, W / 2, H - 46, 'TRASCINA QUI\nIL DITO', 8).setDepth(15).setAlpha(0);
    this.drawHud();
  }

  startGame() {
    sfx.unlock(); sfx.pick();
    this.rulesBox.destroy();
    this.phase = 'play'; this.playT = 0;
    this.fingerHint.setAlpha(1);
    this.tweens.add({ targets: this.fingerHint, alpha: 0, delay: 2200, duration: 500 });
  }

  down(p) {
    if (this.phase === 'intro') { if (this.canSkip && this.canSkipNow) this.instructions(); return; }
    if (this.phase === 'rules') { if (this.canStart) this.startGame(); return; }
    if (this.phase === 'result') { if (this.canLeave) this.leave(); return; }
    if (this.phase === 'play' && this.inputOn) this.targetX = p.x;
  }

  update(time, dt) {
    dt = Math.min(dt, 50);
    if (this.phase === 'intro') { this.updateOutside(dt); return; }
    if (this.phase !== 'play' && this.phase !== 'fine') return;
    this.playT += dt;
    this.spd += (this.spdTarget - this.spd) * Math.min(1, dt / 250);
    const sc = U.scroll * this.spd, gdy = sc * dt / 1000;
    this.bg.tilePositionY -= gdy;
    if (this.phase === 'play') {
      this.T += dt * this.spd;
      while (this.scriptIdx < this.script.length && this.T >= this.script[this.scriptIdx][1]) this['ev_' + this.script[this.scriptIdx++][0]]();
      this.spawnLogic(dt);
    }
    this.moveAurelio(dt);
    this.moveAntonio(dt);
    this.updateNpcs(dt, gdy);
    this.updateThreats(dt, gdy);
    this.updateDrops(dt, gdy);
    for (const pr of this.props) { if (pr.ground) pr.y += gdy; pr.img.setPosition(pr.x, pr.y); pr.update?.(dt); }
    this.props = this.props.filter(pr => { if (pr.y > H + 60 || pr.dead) { pr.img.destroy(); pr.extra?.forEach(e => e.destroy()); return false; } return true; });
    if (this.phase === 'play') this.updateMeter(dt);
    this.drawFx();
    this.placeBubbles();
    this.drawHud();
  }

  // ---------- comparsa: caos vero e manifestanti innocui ----------
  spawnLogic(dt) {
    if (this.gag || this.ending) return;
    const T = this.T, lvl = T < 4000 ? 0 : T < 20000 ? 1 : T < 46000 ? 2 : 3;
    const every = { bin: [0, 2600, 2100, 1300], group: [0, 3800, 3300, 2900], barrier: [0, 0, 5200, 4200], molotov: [0, 0, 6200, 3600] };
    for (const k of Object.keys(this.timers)) {
      const e = every[k][lvl]; if (!e) continue;
      if (k === 'molotov' && T < 22000) continue;
      this.timers[k] -= dt * this.spd;
      if (this.timers[k] > 0) continue;
      this.timers[k] = e * Phaser.Math.FloatBetween(0.8, 1.2);
      if (k === 'bin') this.spawnBin();
      else if (k === 'group') this.spawnGroup();
      else if (k === 'barrier') this.spawnBarrier();
      else this.spawnMolotov();
    }
  }

  spawnBin(x, scripted) {
    const img = this.add.image(0, 0, 'ul_bidone').setScale(1.8).setDepth(7);
    const b = { type: 'bidone', img, x: x ?? Phaser.Math.Between(40, W - 40), y: -24, vx: scripted ? 0 : Phaser.Math.Between(-25, 25), vy: scripted ? 240 : Phaser.Math.Between(60, 110), spin: Phaser.Math.Between(-300, 300), r: 12, scripted };
    this.threats.push(b); return b;
  }
  spawnBarrier() {
    const mono = Math.random() < 0.35;
    const img = this.add.image(0, 0, mono ? 'ul_monopattino' : 'ul_transenna').setScale(mono ? 1.8 : 1.3).setDepth(3);
    const hw = img.displayWidth / 2, hh = img.displayHeight / 2;
    this.threats.push({ type: mono ? 'mono' : 'transenna', img, x: Phaser.Math.Between(30 + hw, W - 30 - hw), y: -20, vx: 0, vy: 0, ground: true, hw, hh });
  }
  // un maranza dal bordo lancia una molotov: il punto d'arrivo è segnato per terra in anticipo
  spawnMolotov() {
    const left = Math.random() < 0.5, mx = left ? 12 : W - 12, my = Phaser.Math.Between(100, 150);
    const m = this.add.image(mx, my, 'ul_maranza').setScale(1.8).setDepth(4).setFlipX(!left);
    const pr = { img: m, x: mx, y: my, ground: true }; this.props.push(pr);
    const tx = Phaser.Math.Between(50, W - 50);
    const mark = { type: 'mark', x: tx, y: my + 30, ground: true, t: 0 };
    this.fires.push(mark);
    this.time.delayedCall(700, () => {
      if (this.ending) { mark.dead = true; return; }
      const bottle = this.add.image(pr.x, pr.y - 10, 'ul_molotov').setScale(1.8).setDepth(8);
      const sx = pr.x, sy = pr.y - 10;
      this.tweens.addCounter({ from: 0, to: 1, duration: 650, onUpdate: tw => {
        const k = tw.getValue();
        bottle.setPosition(sx + (mark.x - sx) * k, sy + (mark.y - sy) * k - Math.sin(k * Math.PI) * 60).setAngle(k * 540);
      }, onComplete: () => {
        bottle.destroy();
        if (mark.dead) return;
        mark.type = 'fire'; mark.t = 0; mark.ms = 2600;
        sfx.noise(0.3, 1200, 0.06);
      } });
      this.tweens.add({ targets: pr, x: left ? -30 : W + 30, delay: 300, duration: 700, onComplete: () => { pr.dead = true; } });
    });
  }
  // gruppetto di manifestanti innocui (uno con la bandiera, a volte un cartello)
  spawnGroup() {
    const cx = Phaser.Math.Between(50, W - 50), n = Phaser.Math.Between(2, 3);
    for (let i = 0; i < n; i++) {
      const x = Phaser.Math.Clamp(cx + (i - (n - 1) / 2) * 26 + Phaser.Math.Between(-4, 4), 24, W - 24);
      this.addNpc(pick(['ul_manif1', 'ul_manif2', 'ul_manif3', 'ul_manif4']), x, -30 - Phaser.Math.Between(0, 16), { flag: i === 0, sign: i === 1 && Math.random() < 0.5, vx: 0 });
    }
  }
  addNpc(tex, x, y, o = {}) {
    const img = this.add.image(x, y, tex).setScale(2).setDepth(4.5);
    const npc = { img, tex, x, y, vx: o.vx || 0, vy: o.vy || 0, ground: o.ground !== false, fear: o.fear !== false, seed: Math.random() * 1000 };
    if (o.flag) npc.flag = this.add.image(x, y, 'ul_bandiera').setScale(1.6).setDepth(4.6);
    if (o.sign) npc.sign = this.add.image(x, y, 'ul_cartello').setScale(1.6).setDepth(4.6);
    this.npcs.push(npc); return npc;
  }

  // ---------- movimento ----------
  moveAurelio(dt) {
    const a = this.aur;
    if (this.stun > 0) this.stun -= dt;
    else if (this.inputOn) {
      const step = U.aurSpeed * dt / 1000;
      if (this.keys?.left.isDown) a.x -= step;
      else if (this.keys?.right.isDown) a.x += step;
      else if (this.targetX !== null) { const dx = this.targetX - a.x; a.x += Math.sign(dx) * Math.min(Math.abs(dx), step); }
    }
    a.x = Phaser.Math.Clamp(a.x, 28, W - 28);
    const walking = this.spd > 0.05 || this.autoWalk;
    this.aurImg.setPosition(a.x, a.y - (walking ? Math.abs(Math.sin(this.playT / 140)) * 2 : 0));
    this.aurImg.setAlpha(this.stun > 0 ? (Math.floor(this.stun / 70) % 2 ? 0.5 : 1) : 1);
    // storico per il ritardo di Antonio
    this.hist.push([this.playT, a.x]);
    while (this.hist.length > 2 && this.hist[1][0] < this.playT - U.followDelayMs) this.hist.shift();
  }

  moveAntonio(dt) {
    const n = this.ant;
    if (!n.hold) {
      const tx = this.hist.length ? this.hist[0][1] : this.aur.x;
      const step = U.antSpeed * dt / 1000, dx = tx - n.x;
      n.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
    }
    if (this.hurtAnt > 0) this.hurtAnt -= dt;
    if (this.panicCd > 0) this.panicCd -= dt;
    if (this.lineCd > 0) this.lineCd -= dt;
    const bob = (this.spd > 0.05 || this.autoWalk) ? Math.abs(Math.sin(this.playT / 150 + 1)) * 2 : 0;
    this.antImg.setPosition(n.x, n.y - bob - n.jump);
    this.antImg.setAlpha(this.hurtAnt > 0 && !this.ending ? (Math.floor(this.hurtAnt / 80) % 2 ? 0.6 : 1) : 1);
  }

  updateNpcs(dt, gdy) {
    const s = dt / 1000;
    for (const p of this.npcs) {
      p.x += p.vx * s; p.y += p.vy * s + (p.ground ? gdy : 0);
      const bob = Math.abs(Math.sin(this.playT / 160 + p.seed)) * 2;
      p.img.setPosition(p.x, p.y - bob);
      if (p.vx) p.img.setFlipX(p.vx < 0);
      p.flag?.setPosition(p.x + 12, p.y - 26 - bob).setAngle(Math.sin(this.playT / 220 + p.seed) * 8);
      p.sign?.setPosition(p.x - 6, p.y - 30 - bob);
      if (p.y > H + 50 || p.x < -60 || p.x > W + 60) p.dead = true;
    }
    this.npcs = this.npcs.filter(p => { if (p.dead) { p.img.destroy(); p.flag?.destroy(); p.sign?.destroy(); return false; } return true; });
  }

  // ---------- caos vero: collisioni ----------
  updateThreats(dt, gdy) {
    const s = dt / 1000;
    for (const b of this.threats) {
      if (b.ground) b.y += gdy;
      else { b.x += b.vx * s; b.y += (b.vy + (b.bounced ? 0 : U.scroll * this.spd)) * s; b.img.angle += b.spin * s; if (b.bounced) b.vy += 600 * s; }
      b.img.setPosition(b.x, b.y);
      if (b.y > H + 40 || b.x < -50 || b.x > W + 50) { b.dead = true; continue; }
      if (b.bounced || b.hit || this.phase !== 'play') continue;
      // gag del bidone: gli passa vicinissimo (non colpisce nessuno)
      if (b.scripted === 'miss') { if (!b.saidHa && b.y > this.ant.y - 20) { b.saidHa = true; this.say('antonio', L.hyyyha, 1400); sfx.tone([523, 784, 1047], 0.08, 'triangle', 0.07); } continue; }
      // Aurelio fa da scudo: il caos rimbalza su di lui
      if (this.overlap(b, this.aur, 11, 20)) { this.hitAurelio(b); continue; }
      if (this.overlap(b, this.ant, 12, 18)) this.hitAntonio(b);
    }
    this.threats = this.threats.filter(b => { if (b.dead) { b.img.destroy(); return false; } return true; });
    // molotov: segno per terra, poi fuoco
    for (const f of this.fires) {
      f.y += gdy; f.t += dt;
      if (f.type === 'fire') {
        f.ms -= dt; if (f.ms <= 0) f.dead = true;
        if (this.phase === 'play' && !f.hitA && Math.abs(f.x - this.aur.x) < 22 && Math.abs(f.y - (this.aur.y + 18)) < 16) { f.hitA = true; this.stun = 300; this.floatTxt(this.aur.x, this.aur.y - 40, 'SCOTTA!', '#f08a24'); sfx.hit(); }
        if (this.phase === 'play' && !f.hitB && Math.abs(f.x - this.ant.x) < 22 && Math.abs(f.y - (this.ant.y + 18)) < 16) { f.hitB = true; this.hitAntonio(null); }
      }
      if (f.y > H + 30) f.dead = true;
    }
    this.fires = this.fires.filter(f => !f.dead);
  }

  overlap(b, who, hw, hh) {
    if (b.ground) return Math.abs(b.x - who.x) < b.hw + hw && Math.abs(b.y - (who.y + 16)) < b.hh + 8;
    return Math.abs(b.x - who.x) < b.r + hw && Math.abs(b.y - who.y) < b.r + hh;
  }

  hitAurelio(b) {
    sfx.smash(); this.stun = 320;
    this.floatTxt(b.x, b.y, pick(['SBAM!', '¡AY!', 'BONK!']), '#ffffff');
    if (b.ground) { b.hit = true; this.knock(b); return; }
    b.bounced = true; b.vx = (b.x < this.aur.x ? -1 : 1) * 220; b.vy = -160;
  }

  // il caos vero colpisce Antonio: lui non si scompone... ma perde un acquisto
  hitAntonio(b) {
    if (this.hurtAnt > 0) return;
    this.hurtAnt = 1200; sfx.hit();
    if (b) { if (b.ground) { b.hit = true; this.knock(b); } else { b.bounced = true; b.vx = (b.x < this.ant.x ? -1 : 1) * 220; b.vy = -160; } }
    this.say('antonio', pick(L.calmo), 1500);
    this.dropItem();
  }

  knock(b) { this.tweens.add({ targets: b.img, angle: (Math.random() < 0.5 ? -1 : 1) * 70, alpha: 0.5, duration: 250 }); }

  // ---------- livello centro sociale ----------
  updateMeter(dt) {
    const M = U.meter, s = dt / 1000;
    let near = 0;
    for (const p of this.npcs) {
      if (!p.fear) continue;
      const d = Phaser.Math.Distance.Between(p.x, p.y, this.ant.x, this.ant.y);
      if (d < M.near) near = Math.max(near, 1 - d / M.near);
    }
    if (near > 0) this.meter += M.rate * (0.5 + near) * s;
    else this.meter -= M.decay * s;
    this.meter = Phaser.Math.Clamp(this.meter, 0, 100);
    if (near > 0 && this.meter > 45 && this.lineCd <= 0) { this.lineCd = 4500; this.say('antonio', pick(L.paura), 1700); }
    if (this.meter >= 100 && this.panicCd <= 0) this.panic();
    // cori quando i manifestanti sono in strada
    this.chantCd -= dt;
    if (this.chantCd <= 0 && this.npcs.some(p => p.fear && p.y > 60 && p.y < H)) { this.chantCd = 2200; this.chant(0.025); }
  }

  addMeter(n) { this.meter = Phaser.Math.Clamp(this.meter + n, 0, 100); if (this.meter >= 100 && this.panicCd <= 0) this.time.delayedCall(500, () => this.phase === 'play' && this.panic()); }

  // al 100%: salto, urlo, acquisto lanciato in aria, la barra scende a metà
  panic() {
    if (this.panicCd > 0 || this.ending) return;
    this.panicCd = 2500; this.meter = U.meter.panicDrop;
    sfx.tone([880, 1175, 880, 1175], 0.06, 'square', 0.06);
    this.antImg.setTexture('antonio_ballo1');
    this.tweens.add({ targets: this.ant, jump: 22, duration: 180, yoyo: true, ease: 'Quad.out', onComplete: () => { this.ant.jump = 0; this.antImg.setTexture('antonio_fianchi'); } });
    this.say('antonio', pick(L.paura), 1700); this.lineCd = 3000;
    this.dropItem();
  }

  // ---------- acquisti ----------
  dropItem(force) {
    if (!this.held.length || this.ending) return null;
    const key = force && this.held.includes(force) ? force : pick(this.held);
    this.held = this.held.filter(k => k !== key);
    const it = ITEMS.find(i => i.key === key);
    const img = fit(this.add.image(this.ant.x, this.ant.y - 20, it.tex).setDepth(8), 26);
    const sx = img.x, sy = img.y;
    const tx = Phaser.Math.Clamp(this.aur.x + Phaser.Math.Between(-80, 80), 36, W - 36), ty = Phaser.Math.Between(150, 185);
    const d = { key, img, x: sx, y: sy, state: 'fly' };
    this.drops.push(d);
    sfx.tone([660, 880, 1100], 0.05, 'triangle', 0.05);
    this.tweens.addCounter({ from: 0, to: 1, duration: 700, onUpdate: tw => {
      const k = tw.getValue();
      d.x = sx + (tx - sx) * k; d.y = sy + (ty - sy) * k - Math.sin(k * Math.PI) * 70;
      img.setAngle(k * 720);
    }, onComplete: () => { if (d.state === 'fly') { d.state = 'ground'; img.setAngle(0); } } });
    return d;
  }

  updateDrops(dt, gdy) {
    for (const d of this.drops) {
      if (d.state === 'ground') {
        d.y += gdy;
        if (Math.abs(d.x - this.aur.x) < 22 && Math.abs(d.y - this.aur.y) < 30) this.recover(d);
        else if (d.y > this.aur.y + 32) this.loseItem(d);
      }
      if (d.state !== 'gone') d.img.setPosition(d.x, d.y);
    }
    this.drops = this.drops.filter(d => d.state !== 'gone');
    // freccia del tutorial sopra la busta
    if (this.hint) {
      const d = this.hint.d;
      if (d.state === 'ground' || d.state === 'fly') this.hint.t.setPosition(Phaser.Math.Clamp(d.x, 70, W - 70), d.y - 30).setAlpha(Math.floor(this.playT / 250) % 2 ? 1 : 0.4);
      else { this.hint.t.destroy(); this.hint = null; }
    }
  }

  recover(d) {
    d.state = 'back'; sfx.coin();
    this.floatTxt(d.x, d.y - 10, 'PRESO!', '#8bd650');
    this.tweens.add({ targets: d, x: { getEnd: () => this.ant.x }, y: { getEnd: () => this.ant.y - 10 }, duration: 260, onComplete: () => {
      d.state = 'gone'; d.img.destroy();
      if (!this.held.includes(d.key)) this.held.push(d.key);
    } });
  }

  loseItem(d) {
    d.state = 'lost'; this.lost.push(d.key); sfx.miss();
    this.floatTxt(d.x, d.y - 10, 'PERSO!', '#ff6b5b');
    this.tweens.add({ targets: d.img, alpha: 0, y: d.y + 30, duration: 500, onComplete: () => { d.state = 'gone'; d.img.destroy(); } });
  }

  // ---------- disegni ----------
  drawFx() {
    const g = this.fxG; g.clear();
    for (const f of this.fires) {
      if (f.type === 'mark') {   // dove cadrà la molotov
        const a = 0.5 + Math.sin(f.t / 80) * 0.3;
        g.lineStyle(2, 0xff6b5b, a).strokeCircle(f.x, f.y, 16);
        g.fillStyle(0xff6b5b, a).fillRect(f.x - 1, f.y - 8, 3, 10).fillRect(f.x - 1, f.y + 4, 3, 3);
      } else {
        const k = Math.min(1, f.t / 150) * Math.min(1, f.ms / 400);
        for (let i = 0; i < 7; i++) {
          const ang = i / 7 * Math.PI * 2 + f.t / 300, rr = 10 + Math.sin(f.t / 60 + i) * 3;
          g.fillStyle(i % 2 ? 0xf08a24 : 0xe23b2e, 0.9 * k).fillCircle(f.x + Math.cos(ang) * 8, f.y + Math.sin(ang) * 5, rr * 0.55);
        }
        g.fillStyle(0xf4d03f, 0.9 * k).fillCircle(f.x, f.y - 2, 6 + Math.sin(f.t / 50) * 2);
      }
    }
    // ombre dei bidoni in volo: si vede dove passeranno
    for (const b of this.threats) if (!b.ground && !b.bounced) g.fillStyle(0x1a1423, 0.25).fillEllipse(b.x, b.y + 16, 18, 6);
  }

  drawHud() {
    const g = this.meterG; g.clear();
    const x0 = 8, y0 = 68, w = 200, k = this.meter / 100;
    g.fillStyle(0x1a1423).fillRect(x0 - 1, y0 - 1, w + 2, 8);
    g.fillStyle(0x3a3346).fillRect(x0, y0, w, 6);
    const col = k < 0.35 ? 0x8bd650 : k < 0.7 ? 0xf4d03f : 0xe23b2e;
    g.fillStyle(col).fillRect(x0, y0, Math.round(w * k), 6);
    this.meterTxt.setText(Math.round(this.meter) + '%').setPosition(x0 + w + 6, 70);
    const pk = k < 0.35 ? 'antonio' : k < 0.7 ? 'ul_antonio_sospetto' : 'antonio_lupo';
    if (pk !== this.portraitKey) { this.portraitKey = pk; this.portrait.setTexture(pk); }
    this.portrait.setAngle(k >= 0.7 ? Math.sin(this.playT / 40) * 6 : 0);
    // acquisti: pieni = li ha Antonio, lampeggianti = per terra, scuri con la X = persi
    this.itemX.clear();
    ITEMS.forEach((it, i) => {
      const im = this.itemIcons[i];
      if (this.lost.includes(it.key)) {
        im.setTint(0x3a3346).setAlpha(0.7);
        this.itemX.lineStyle(2, 0xff6b5b).lineBetween(im.x - 9, 27, im.x + 9, 45).lineBetween(im.x + 9, 27, im.x - 9, 45);
      } else if (this.held.includes(it.key)) im.clearTint().setAlpha(1);
      else im.clearTint().setAlpha(Math.floor(this.playT / 200) % 2 ? 1 : 0.3);
    });
  }

  // ---------- fumetti ----------
  say(who, line, ms) {
    this.bubbles[who]?.t.destroy();
    const col = who === 'antonio' ? '#ffffff' : who === 'lollo' ? '#bfe3f0' : who === 'aurelio' ? '#f4d03f' : '#ff9ecb';
    const t = txt(this, 0, 0, line, 7, col).setDepth(26).setOrigin(0.5, 1);
    const b = this.bubbles[who] = { t };
    this.time.delayedCall(ms, () => { if (this.bubbles[who] === b) { t.destroy(); delete this.bubbles[who]; } });
    this.placeBubbles();
  }
  placeBubbles() {
    for (const [who, b] of Object.entries(this.bubbles)) {
      let x, y;
      if (who === 'antonio') { x = this.ant.x; y = this.antImg.y - 26; }
      else if (who === 'aurelio') { x = this.aur.x; y = this.aurImg.y - 30; }
      else { const o = this.speakers?.[who]; if (!o) continue; x = o.x; y = o.y - 26; }
      const t = b.t;
      t.setPosition(Phaser.Math.Clamp(x, t.width / 2 + 4, W - t.width / 2 - 4), Phaser.Math.Clamp(y, 84 + t.height, H - 4));
    }
  }
  floatTxt(x, y, s, col) {
    const t = txt(this, Phaser.Math.Clamp(x, 50, W - 50), y, s, 7, col).setDepth(27);
    this.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 300, duration: 600, onComplete: () => t.destroy() });
  }

  gagOn(slow = 0.3) { this.gag++; this.spdTarget = slow; }
  gagOff() { this.gag = Math.max(0, this.gag - 1); if (!this.gag && !this.ending) this.spdTarget = 1; }

  // ================= COPIONE =================
  // 1) tutorial: Antonio perde la prima busta da solo
  ev_tutorial() {
    this.say('antonio', 'UPS!', 1000);
    const d = this.dropItem('busta');
    if (d) this.hint = { d, t: txt(this, d.x, d.y - 30, 'RIPRENDILA!', 7, '#8bd650').setDepth(27) };
  }

  // Lollo e le AirPods, prima apparizione: chiede a un poliziotto impegnato
  ev_lollo1() {
    this.gagOn(0.65);
    this.speakers = this.speakers || {};
    const right = this.ant.x < W / 2;
    const lx = right ? W - 56 : 56, cx = right ? W - 22 : 22;
    const lollo = this.add.image(lx, -30, 'ul_lollo').setScale(2).setDepth(4.4).setFlipX(right);
    const cop = this.add.image(cx, -34, 'ul_poliziotto').setScale(2).setDepth(4.4).setFlipX(!right);
    const pl = { img: lollo, x: lx, y: -30, ground: true }, pc = { img: cop, x: cx, y: -34, ground: true };
    this.props.push(pl, pc); this.speakers.lollo = pl; this.speakers.cop = pc;
    this.time.delayedCall(1500, () => this.say('lollo', L.lollo1, 2400));
    this.time.delayedCall(3200, () => { this.say('cop', L.cop, 1500); this.tweens.add({ targets: cop, scaleX: { from: 2, to: -2 }, duration: 120, yoyo: true, repeat: 2 }); });
    this.time.delayedCall(4300, () => this.gagOff());
  }

  // Gag A: la ragazza con la bandiera si avvicina tranquilla, Antonio reagisce in modo sproporzionato
  ev_ragazza() {
    this.gagOn(0.3);
    const fromLeft = this.ant.x > W / 2, sx = fromLeft ? -20 : W + 20;
    const g = this.addNpc('ul_ragazza', sx, this.ant.y, { flag: true, ground: false, fear: false });
    this.speakers = this.speakers || {}; this.speakers.ragazza = g;
    const dir = fromLeft ? 1 : -1;
    g.vx = dir * 70;
    const check = this.time.addEvent({ delay: 30, loop: true, callback: () => {
      g.y = this.ant.y;
      if (Math.abs(g.x - this.ant.x) > 34) { g.vx = Math.sign(this.ant.x - g.x) * 70; return; }
      check.remove();
      g.vx = 0;
      this.ant.hold = true;
      sfx.tone([1200, 1200], 0.08, 'square', 0.07);
      this.antImg.setTexture('antonio_ballo1');
      this.tweens.add({ targets: this.ant, jump: 18, duration: 160, yoyo: true, onComplete: () => { this.ant.jump = 0; this.antImg.setTexture('antonio_fianchi'); } });
      this.say('antonio', L.ragazza, 1600);
      this.addMeter(U.meter.ragazza);
      // la ragazza resta impietrita, perplessa
      this.time.delayedCall(500, () => { g.img.setTexture('ul_ragazza_perplessa'); this.say('ragazza', '?', 1700); });
      this.time.delayedCall(1900, () => { if (this.meter < 100) this.dropItem(); this.ant.hold = false; });
      this.time.delayedCall(2600, () => { g.vx = -dir * 60; g.img.setTexture('ul_ragazza'); this.gagOff(); });
    } });
  }

  // Gag B: qualcuno gli sfiora la spalla
  ev_tocco() {
    this.gagOn(0.4);
    const side = this.ant.x < W / 2 ? 1 : -1;
    const r = this.addNpc('ul_manif2', this.ant.x + side * 24, 60, { ground: false, fear: false });
    r.vy = 260;
    const check = this.time.addEvent({ delay: 30, loop: true, callback: () => {
      r.x += (this.ant.x + side * 22 - r.x) * 0.2;
      if (r.y < this.ant.y - 10) return;
      check.remove();
      sfx.tone([392, 370, 349, 330], 0.12, 'sawtooth', 0.06);
      this.spdTarget = 0.05;
      this.cameras.main.zoomTo(1.35, 220); this.cameras.main.pan(Phaser.Math.Clamp(this.ant.x, 101, W - 101), Phaser.Math.Clamp(this.ant.y - 20, 178, H - 178), 220);   // senza uscire dallo schermo
      this.ant.hold = true;
      this.say('antonio', L.tocco, 1500);
      this.addMeter(U.meter.tocco);
      this.time.delayedCall(1400, () => { this.cameras.main.zoomTo(1, 260); this.cameras.main.pan(W / 2, H / 2, 260); });
      this.time.delayedCall(1700, () => { this.say('antonio', L.disinfettante, 1600); this.ant.hold = false; this.spdTarget = 0.4; });
      this.time.delayedCall(2800, () => this.gagOff());
    } });
  }

  // Lollo, seconda apparizione: chiede ai manifestanti, imprecazioni coperte da un BEEP lunghissimo
  ev_lollo2() {
    this.gagOn(0.55);
    this.speakers = this.speakers || {};
    const right = this.ant.x < W / 2, lx = right ? W - 50 : 50;
    const lollo = this.add.image(lx, -30, 'ul_lollo').setScale(2).setDepth(4.4);
    const pl = { img: lollo, x: lx, y: -30, ground: true }; this.props.push(pl); this.speakers.lollo = pl;
    const people = [-22, 22].map((dx, i) => this.addNpc(i ? 'ul_manif3' : 'ul_manif4', Phaser.Math.Clamp(lx + dx, 20, W - 20), -56, { fear: false }));
    this.time.delayedCall(1400, () => this.say('lollo', L.lollo2, 1300));
    this.time.delayedCall(2700, () => {
      this.say('lollo', 'BEEEEEEEEEEEEP', 2300);
      sfx.tone([1000], 2.2, 'sine', 0.045);
      const sh = this.time.addEvent({ delay: 60, repeat: 30, callback: () => lollo.setAngle(Math.sin(this.playT / 30) * 6) });
      this.time.delayedCall(2300, () => { sh.remove(); lollo.setAngle(0); });
    });
    this.time.delayedCall(3600, () => people.forEach((p, i) => { this.floatTxt(p.x, p.y - 40, i ? '?!' : '!!', '#ff6b5b'); p.vx = (p.x < lx ? -1 : 1) * 30; }));
    this.time.delayedCall(5000, () => this.gagOff());
  }

  // Gag C: il manifesto di Silvio. Antonio si rilassa, luce celeste
  ev_silvio() {
    this.gagOn(0.35);
    const left = this.ant.x > W / 2, px = left ? 40 : W - 40;
    const frame = this.add.rectangle(px, -60, 46, 62, 0xf4f1ea).setStrokeStyle(3, 0x2f4b7c).setDepth(3);
    const face = this.add.image(px, -66, 'ul_silvio').setScale(2).setDepth(3.1);
    const name = txt(this, px, -36, 'SILVIO', 7, '#2f4b7c').setDepth(3.2);
    const pr = { img: frame, x: px, y: -60, ground: true, extra: [face, name], update: () => { face.setPosition(pr.x, pr.y - 6); name.setPosition(pr.x, pr.y + 22); } };
    this.props.push(pr);
    const wait = this.time.addEvent({ delay: 30, loop: true, callback: () => {
      if (pr.y < this.ant.y - 120) return;
      wait.remove();
      this.spdTarget = 0.12;
      sfx.tone([523, 659, 784, 1047, 1319], 0.18, 'triangle', 0.06);
      const beam = this.add.rectangle(pr.x, 0, 60, H * 2, 0xfff8e0, 0).setDepth(8.5).setBlendMode(Phaser.BlendModes.ADD);
      const beam2 = this.add.rectangle(this.ant.x, 0, 50, H * 2, 0xfff8e0, 0).setDepth(8.5).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: [beam, beam2], fillAlpha: 0.35, duration: 400, yoyo: true, hold: 1400, onComplete: () => { beam.destroy(); beam2.destroy(); } });
      this.say('antonio', L.silvio, 1800);
      this.tweens.addCounter({ from: this.meter, to: Math.max(0, this.meter + U.meter.silvio), duration: 1200, onUpdate: tw => { this.meter = tw.getValue(); } });
      this.time.delayedCall(2400, () => this.gagOff());
    } });
  }

  // Gag D: un bidone gli passa vicinissimo. "HYYY HA!"
  ev_bidone() {
    this.gagOn(0.5);
    const side = this.ant.x < W / 2 ? 1 : -1;
    const b = this.spawnBin(Phaser.Math.Clamp(this.ant.x + side * 34, 24, W - 24), 'miss');
    b.spin = 900;
    this.time.delayedCall(2600, () => this.gagOff());
  }

  // Lollo, terza apparizione: attraversa in direzione opposta con l'app per ritrovare il telefono
  ev_lollo3() {
    this.speakers = this.speakers || {};
    const lx = this.aur.x < W / 2 ? W - 60 : 60;
    const lollo = this.add.image(lx, -30, 'ul_lollo').setScale(2).setDepth(4.4);
    const ph = this.add.image(lx, -30, 'telefono').setScale(1.6).setDepth(4.5);
    const pl = { img: lollo, x: lx, y: -30, vy: 70, extra: [ph], update: dt => { pl.y += pl.vy * dt / 1000; ph.setPosition(pl.x + 14, pl.y - 2).setAngle(Math.sin(this.playT / 90) * 10); } };
    pl.ground = true; this.props.push(pl); this.speakers.lollo = pl;
    this.time.delayedCall(1300, () => this.say('lollo', L.lollo3, 2400));
  }

  // ================= ARRIVO DA UNIQLO =================
  ev_fine() {
    this.ending = true; this.spdTarget = 1;
    for (const b of this.threats) this.tweens.add({ targets: b.img, alpha: 0, duration: 300, onComplete: () => { b.dead = true; } });
    for (const f of this.fires) f.dead = true;
    for (const p of this.npcs) if (p.fear) p.vx = (p.x < W / 2 ? -1 : 1) * 80;
    // gli acquisti ancora per terra: Antonio se li raccatta
    for (const d of this.drops) if (d.state === 'ground' || d.state === 'fly') { d.state = 'ground'; this.recover(d); }
    const shop = this.add.container(W / 2, -150).setDepth(1);
    const g = this.add.graphics(); shop.add(g);
    g.fillStyle(0xe8e4dc).fillRect(-W / 2, -90, W, 180);
    g.fillStyle(0x1a1423).fillRect(-W / 2, 40, W, 4);
    g.fillStyle(0x1a1423).fillRect(-112, -40, 70, 76).fillRect(42, -40, 70, 76);       // vetrine
    g.fillStyle(0xbfe3f0).fillRect(-109, -37, 64, 70).fillRect(45, -37, 64, 70);
    [[-96, 0xc0392b], [-74, 0x2f4b7c], [-56, 0xf4f1ea], [60, 0x3a8a3a], [80, 0xf4d03f], [98, 0x2a2a2a]].forEach(([x, c]) => g.fillStyle(c).fillRect(x - 6, -20, 12, 18));
    g.fillStyle(0x1a1423).fillRect(-34, -44, 68, 84); g.fillStyle(0xfff8e0).fillRect(-31, -41, 62, 81);   // ingresso
    g.fillStyle(0xf4f1ea).fillRect(-70, -80, 140, 26).lineStyle(2, 0x1a1423).strokeRect(-70, -80, 140, 26);
    shop.add(txt(this, 0, -67, 'UNIQLO', 11, '#d4142a'));
    this.doorL = this.add.rectangle(-46, 0, 30, 81, 0x9ad0e8, 0.85).setStrokeStyle(2, 0x1a1423); this.doorR = this.add.rectangle(46, 0, 30, 81, 0x9ad0e8, 0.85).setStrokeStyle(2, 0x1a1423);
    shop.add([this.doorL, this.doorR]);
    this.shop = shop;
    this.phase = 'fine';
    const arrive = this.time.addEvent({ delay: 30, loop: true, callback: () => {
      shop.y += U.scroll * this.spd * 0.03;
      if (shop.y < 170) return;
      arrive.remove();
      this.spdTarget = 0; this.inputOn = false; this.targetX = null;
      this.time.delayedCall(400, () => this.enterShop());
    } });
  }

  enterShop() {
    this.autoWalk = true;
    this.tweens.add({ targets: this.aur, x: W / 2, duration: 500 });
    this.tweens.add({ targets: this.aur, y: this.shop.y + 30, delay: 450, duration: 900, ease: 'Sine.in' });
    this.tweens.add({ targets: this.ant, y: this.shop.y + 34, delay: 700, duration: 1100, ease: 'Sine.in' });
    this.time.delayedCall(1700, () => {
      this.aurImg.setVisible(false); this.antImg.setVisible(false);
      Object.values(this.bubbles).forEach(b => b.t.destroy()); this.bubbles = {};
      this.tweens.add({ targets: this.doorL, x: -16, duration: 350 }); this.tweens.add({ targets: this.doorR, x: 16, duration: 350 });
      sfx.tone([440, 330], 0.1, 'triangle', 0.06);
    });
    this.time.delayedCall(2300, () => { this.musicOn(); this.sayAt(W / 2, this.shop.y - 110, L.fine, 1800, '#f4d03f', 9); });
    this.time.delayedCall(4300, () => { this.musicOff(); this.result(); });
  }

  // ================= RIEPILOGO =================
  result() {
    const saved = ITEMS.length - this.lost.length;
    const win = saved >= U.winItems;
    this.phase = 'result'; this.canLeave = false; this.win_ = win;
    const g = this.add.container(0, 0).setDepth(50);
    g.add(this.add.rectangle(W / 2, H / 2, W - 24, 330, 0x1a1423, 0.96).setStrokeStyle(3, win ? 0x3a8a3a : 0xc0392b));
    let y = H / 2 - 146;
    g.add(txt(this, W / 2, y, 'OPERAZIONE UNIQLO', 10, '#f4d03f')); y += 20;
    g.add(txt(this, W / 2, y, win ? 'MISSIONE COMPLETATA' : 'SHOPPING DIMEZZATO', 9, win ? '#8bd650' : '#ff6b5b')); y += 30;
    const rows = [
      ['SHOPPING DI ANTONIO: ' + (win ? 'SALVATO' : 'A META\''), '#ffffff'],
      ['ACQUISTI SALVATI: ' + saved + '/5', '#ffffff'],
      ['LIVELLO CENTRO SOCIALE: 0%', '#ffffff'],
      ['SVOLTE A SINISTRA: 0', '#ffffff'],
      ['AIRPODS DI LOLLO: 0', '#ff6b5b']
    ];
    for (const [s, c] of rows) { g.add(txt(this, W / 2, y, s, 7, c)); y += 18; }
    y += 14;
    const head = this.add.image(W / 2, y + 20, 'aurelio_testa').setScale(3); g.add(head);
    if (win) {
      const gl = this.add.image(W / 2, y + 20 + 4, 'ul_occhiali_aur').setScale(3); g.add(gl);
      y += 56;
      g.add(txt(this, W / 2, y, this.lost.includes('occhiali') ? 'ANTONIO TI COMPRA\nGLI OCCHIALI DA SOLE!' : 'ANTONIO TI REGALA\nI SUOI OCCHIALI DA SOLE!', 7, '#f4d03f')); y += 26;
      if (!this.standalone) g.add(txt(this, W / 2, y, '+' + U.points + ' PUNTI', 8, '#8bd650'));
    } else {
      y += 56;
      g.add(txt(this, W / 2, y, 'NIENTE OCCHIALI DA SOLE', 7, '#c8b49a'));
    }
    const go = txt(this, W / 2, H / 2 + 150, 'TOCCA PER CONTINUARE', 7, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.3, duration: 450, yoyo: true, repeat: -1 });
    g.setAlpha(0).setY(30);
    this.tweens.add({ targets: g, alpha: 1, y: 0, duration: 250, ease: 'Back.out' });
    sfx[win ? 'win' : 'over']();
    this.time.delayedCall(900, () => { this.canLeave = true; });
  }

  leave() {
    this.phase = 'left';
    this.musicOff();
    if (this.standalone) { this.scene.start('Menu'); return; }
    this.scene.stop();
    this.scene.resume('Level', { mini: 'uniqlo', win: this.win_ });
  }
}
