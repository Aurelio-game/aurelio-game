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
  { key: 'costume', tex: 'ul_costume' },
  // persi da Antonio scappando dalla Rinascente: sono già per strada, da raccogliere
  { key: 'orologio', tex: 'orologio', road: true },
  { key: 'scarpe', tex: 'scarpe', road: true },
  { key: 'sigaro', tex: 'sigaro', road: true }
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
  // occhiali d'oro (7 acquisti su 8 o più)
  ul_occhiali_oro: [
    'NNNNNNNNNN',
    'NKZN..NKZN'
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
  ul_profumo2: [
    '..NNNN..',
    '...NN...',
    '.NNNNNN.',
    'GGGGGGGG',
    'GWyyyyGG',
    'GWyyyyGG',
    'GGyyyyGG',
    'GGGGGGGG'
  ],
  ul_mano: [
    '..sss..',
    '.sssss.',
    'sssssss',
    'sssssS.',
    '.sss...'
  ],
  ul_polo: [
    '..BBBWWBBB..',
    'BBBBBWWBBBBB',
    'BBBBBBBBBBBB',
    '.BBBBBBBBBB.',
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '..BBBBBBBB..'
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
    this.T = 0; this.playT = 0; this.spd = 1; this.spdTarget = 1; this.pace = 1; this.thieves = []; this.distract = null; this.distractN = 0;
    this.gag = 0; this.ending = false; this.inputOn = true;
    this.targetX = null; this.stun = 0; this.hurtAnt = 0;
    this.meter = 0; this.fearArmed = true; this.panicCd = 0; this.lineCd = 0; this.chantCd = 0; this.portraitKey = '';
    this.held = ITEMS.filter(i => !i.road).map(i => i.key); this.lost = []; this.drops = [];
    this.npcs = []; this.threats = []; this.fires = []; this.props = [];
    this.timers = { bin: 2500, group: 1500, barrier: 3000, molotov: 4000 };
    this.hist = []; this.bubbles = {}; this.hint = null; this.speakers = {};
    this.autoWalk = false; this.shop = null; this.mus = null; this.noteEv = null; this.canSkipNow = false; this.outside = null;
    this.bg = null; this.inside = null; this.closeUp = null; this.introSay = null; this.bgTweens = []; this.amb = 'off'; this.hudObjs = [];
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

  // ================= INTRODUZIONE (regia) =================
  // Ogni inquadratura è un gruppo di oggetti in C; la camera fa zoom e carrellate.
  // Si salta con un tocco dalla seconda volta (uniqloVisto).
  intro() {
    this.introC = this.add.container(0, 0).setDepth(30);
    this.introTimers = []; this.bgTweens = [];
    const at = (ms, fn) => this.introTimers.push(this.time.delayedCall(ms, () => { if (this.phase === 'intro') fn(); }));
    const C = this.introC, cam = this.cameras.main;
    // cambio d'inquadratura: via tutto quello che c'era (animazioni comprese)
    C.removeAll = (destroy) => { const all = [...C.list]; all.forEach(o => { this.tweens.killTweensOf(o); if (o.list) o.list.forEach(ch => this.tweens.killTweensOf(ch)); }); Phaser.GameObjects.Container.prototype.removeAll.call(C, destroy); return C; };
    const cut = () => { C.removeAll(true); this.outside = null; this.bgTweens = []; cam.setZoom(1).centerOn(W / 2, H / 2); };
    C.add(this.add.rectangle(W / 2, H / 2, W, H, 0x000000));
    const card = txt(this, W / 2, H / 2, 'INTANTO, IN DUOMO...', 8, '#bfe3f0').setAlpha(0); C.add(card);
    this.tweens.add({ targets: card, alpha: 1, duration: 400, yoyo: true, hold: 600 });
    if (this.canSkip) this.skipTxt = txt(this, W - 8, H - 12, 'TOCCA PER SALTARE', 7, '#c8b49a', 1).setOrigin(1, 0.5).setDepth(40).setScrollFactor(0);
    this.time.delayedCall(300, () => { this.canSkipNow = true; });
    this.amb = 'muffled'; this.ambCd = 0;   // rumore della manifestazione: off / muffled (attutito) / full

    // --- 1. Dal punto di vista dello scaffale: solo profumi (con le marche) e una mano che li sposta ---
    at(1500, () => {
      cut(); this.amb = 'muffled';
      this.shelfScene(C);
      cam.centerOn(W / 2, 842);   // solo scaffale e flaconi: di Antonio non si vede niente
      this.musicOn();
      const [cartier, chanel, prada] = this.bottles;
      const arm = this.arm;
      // la mano scende dall'alto, sposta il Cartier, poi prende lo Chanel
      this.tweens.chain({ targets: arm, tweens: [
        { x: cartier.x + 6, y: 640, duration: 700, ease: 'Sine.out' },
        { x: cartier.x - 22, duration: 450, ease: 'Sine.inOut', onStart: () => this.tweens.add({ targets: cartier, x: cartier.x - 22, duration: 450, ease: 'Sine.inOut' }) },
        { y: 560, duration: 350 },
        { x: prada.x, y: 640, duration: 500, delay: 250 },
        { angle: 8, duration: 200, yoyo: true, repeat: 1 },
        { x: chanel.x, y: 648, duration: 500, delay: 200 }
      ] });
    });
    // --- 2. Prende lo Chanel: la camera segue il profumo e scopre Antonio (in cuffia, beatissimo) e la vetrina ---
    at(5400, () => {
      const chanel = this.bottles[1], arm = this.arm;
      // il flacone si allontana dalla camera verso il naso di Antonio (rimpicciolisce), la mano esce di scena
      this.tweens.add({ targets: chanel, y: 452, x: W / 2 + 44, scale: 0.42, duration: 1500, ease: 'Sine.inOut' });
      this.tweens.add({ targets: arm, y: '-=260', alpha: 0, duration: 1000, ease: 'Sine.in' });
      cam.pan(W / 2, 400, 1700, 'Sine.easeInOut');
      this.time.delayedCall(1600, () => { if (this.phase === 'intro') this.sparkle(C, 150, 470); });
    });
    // --- 3. Intanto un bidone arriva dritto sulla vetrata ---
    at(9200, () => {
      const wn = this.win;
      const bin = this.add.image(wn.x + wn.w * 0.7, wn.y + wn.h * 0.4, 'ul_bidone').setScale(1).setAlpha(0.95); this.outside?.add(bin);
      this.tweens.add({ targets: bin, scale: 6, angle: 220, x: wn.x + wn.w * 0.45, duration: 500, ease: 'Quad.in', onComplete: () => {
        cam.shake(200, 0.014); sfx.thud(); sfx.noise(0.15, 400, 0.08, 0, 'lowpass');
        const cx = wn.x + wn.w * 0.45, cy = wn.y + wn.h * 0.4;
        const crack = this.add.graphics(); C.addAt(crack, C.getIndex(this.antIntro));
        crack.lineStyle(3, 0xf4f1ea, 0.9);
        [[-60, -50], [70, -40], [-30, 80], [80, 60], [-80, 20], [20, -80]].forEach(([dx, dy]) => crack.lineBetween(cx, cy, cx + dx, cy + dy));
        this.tweens.add({ targets: bin, alpha: 0, y: '+=120', duration: 500 });
        // la musica in cuffia si interrompe: arriva tutto il rumore di fuori
        this.musicOff(); this.amb = 'full'; this.ambCd = 0; sfx.noise(0.5, 1200, 0.07); this.chant(0.06);
        this.tweens.killTweensOf([this.antIntro, this.phones]); this.antIntro.setAngle(0); this.phones.setAngle(0);
      } });
    });
    // Antonio si gira verso il bidone (di spalle)...
    at(10200, () => { this.antIntro.setTexture('antonio_retro'); this.phones.setVisible(false); this.sayAt(this.antIntro.x, 380, '!', 700, '#ff6b5b', 10); });
    // ...si rigira verso la camera: "SGRADEVOLE."
    at(11500, () => {
      this.antIntro.setTexture('antonio_fianchi'); this.phones.setVisible(true).setTexture('ul_cuffie1');
      cam.zoomTo(1.5, 300, 'Quad.easeOut'); cam.pan(W / 2, 440, 300, 'Quad.easeOut');
    });
    at(12000, () => this.sayAt(W / 2, 372, L.sgradevole, 1600, '#ffffff', 8));
    // --- 4. Fuori: Antonio scende le scale della Rinascente (di spalle), il poliziotto di fronte, le strade a destra e a sinistra ---
    at(14000, () => {
      cut(); this.amb = 'full';
      this.exitScene(C);
      this.tweens.add({ targets: [this.antIntro, this.antBag], y: '-=96', scale: '-=0.5', duration: 1500, ease: 'Sine.inOut' });
      for (let i = 0; i < 4; i++) this.time.delayedCall(150 + i * 340, () => this.phase === 'intro' && sfx.thud());
    });
    at(15900, () => {
      this.sayAt(this.cop.x, 206, L.poliziotto, 2100, '#bfe3f0', 7);
      const arr = txt(this, this.cop.x - 40, 262, '<', 14, '#f4d03f'); C.add(arr);   // indica la sua sinistra (per Antonio di spalle è la stessa)
      this.tweens.add({ targets: arr, x: arr.x - 8, duration: 220, yoyo: true, repeat: 4 });
    });
    // tutto si ferma, silenzio: Antonio si gira verso di noi...
    at(18200, () => {
      this.bgTweens.forEach(t => t.pause());
      this.amb = 'off'; this.musicOff();
      this.antIntro.setTexture('antonio_fianchi');
      cam.zoomTo(2.6, 300, 'Quad.easeOut'); cam.pan(this.antIntro.x, this.antIntro.y - 10, 300, 'Quad.easeOut');
    });
    // ...primissimo piano. "A SINISTRA? MAI!"
    at(19200, () => {
      const g = this.add.rectangle(W / 2, H / 2, W * 3, H * 3, 0x1a1423); C.add(g);
      cam.setZoom(1).centerOn(W / 2, H / 2);
      const face = this.add.image(W / 2, H / 2 + 20, 'antonio').setScale(8); C.add(face);
      this.tweens.add({ targets: face, scale: 10, duration: 1600, ease: 'Sine.out' });
      this.closeUp = [g, face];
    });
    at(20000, () => { sfx.tone([196, 185, 147, 98], 0.2, 'sawtooth', 0.07); cam.shake(200, 0.008); this.sayAt(W / 2, 92, L.mai, 1700, '#f4d03f', 12); });
    // ...e svolta deliberatamente a destra, verso il caos
    at(21900, () => {
      this.closeUp.forEach(o => o.destroy());
      this.bgTweens.forEach(t => t.resume()); this.amb = 'full';
      this.sayAt(this.cop.x, 206, '?!', 900, '#ff6b5b', 9);
      this.antIntro.setTexture('antonio_fianchi').setFlipX(false);
      this.tweens.add({ targets: [this.antIntro, this.antBag], x: W + 60, duration: 1500, ease: 'Quad.in' });
      for (let i = 0; i < 4; i++) this.time.delayedCall(i * 330, () => { sfx.thud(); this.tweens.add({ targets: this.antIntro, y: this.antIntro.y - 4, duration: 100, yoyo: true }); });
    });
    // --- 5. L'incrocio: è già la visuale del gioco. Aurelio esce dalla metro, arriva Antonio ---
    at(23700, () => {
      cut(); this.amb = 'full';
      this.buildPlay(true);
      this.introC.setVisible(false);
      this.aurImg.setPosition(this.aur.x, this.aur.y + 34).setAlpha(0);
      this.antImg.setPosition(W + 40, this.ant.y);
      this.tweens.add({ targets: this.aurImg, y: this.aur.y, alpha: 1, duration: 700, ease: 'Quad.out' });
      this.tweens.add({ targets: this.antImg, x: this.ant.x, duration: 800, delay: 600, ease: 'Quad.out' });
    });
    at(25200, () => { this.introSay = txt(this, this.ant.x, this.ant.y - 30, L.incontro, 7, '#ffffff').setOrigin(0.5, 1).setDepth(26); this.tweens.add({ targets: this.introSay, y: this.ant.y - 96, duration: 380, ease: 'Back.out' }); });
    at(28300, () => this.instructions());
  }

  // Rinascente vista dallo scaffale dei profumi. Un'unica scena alta: in basso lo scaffale coi flaconi,
  // sopra Antonio (grande) e dietro di lui la vetrata sulla piazza. La camera parte dallo scaffale e sale.
  shelfScene(C) {
    const g = this.add.graphics(); C.add(g);
    g.fillStyle(0xf2e8d8).fillRect(-40, 0, W + 80, 1000);
    // vetrata alle spalle di Antonio, con le guglie del Duomo e la piazza
    const wn = this.win = { x: 24, y: 196, w: W - 48, h: 270 };
    g.fillStyle(0x1a1423).fillRect(wn.x - 4, wn.y - 4, wn.w + 8, wn.h + 8);
    g.fillStyle(0x8fb4c8).fillRect(wn.x, wn.y, wn.w, wn.h * 0.35);
    g.fillStyle(0xd8cbb4); for (let x = wn.x; x + 34 <= wn.x + wn.w; x += 34) g.fillTriangle(x, wn.y + wn.h * 0.42, x + 17, wn.y + 30 + (x % 3) * 12, x + 34, wn.y + wn.h * 0.42);
    g.fillStyle(0xc4b59c).fillRect(wn.x, wn.y + wn.h * 0.42, wn.w, wn.h * 0.18);
    g.fillStyle(0x6e6a66).fillRect(wn.x, wn.y + wn.h * 0.6, wn.w, wn.h * 0.4);
    const out = this.add.container(0, 0); C.add(out);
    out.setMask(this.make.graphics({}, false).fillRect(wn.x, wn.y, wn.w, wn.h).createGeometryMask());
    this.outside = out; this.outT = 0; this.outBusy = false;
    g.fillStyle(0x1a1423).fillRect(W / 2 - 2, wn.y, 4, wn.h);
    const glass = this.add.graphics(); C.add(glass);
    glass.fillStyle(0xffffff, 0.13).fillRect(wn.x + 10, wn.y, 40, wn.h).fillRect(190, wn.y, 14, wn.h);
    // Antonio in cuffia, grande, beato
    this.antIntro = this.add.image(W / 2, 486, 'antonio_fianchi').setScale(6); C.add(this.antIntro);
    this.phones = this.add.image(W / 2, 486, 'ul_cuffie').setScale(6); C.add(this.phones);
    // il bancone dei profumi davanti ad Antonio: si vede solo da metà busto in su (così non sembra sospeso)
    const bc = this.add.graphics(); C.add(bc);
    bc.fillStyle(0x1a1423).fillRect(-40, 536, W + 80, 92);
    bc.fillStyle(0x6b4a30).fillRect(-40, 540, W + 80, 88);
    bc.fillStyle(0xd9a520).fillRect(-40, 540, W + 80, 4);
    bc.fillStyle(0x5a3c26); for (let x = 0; x < W; x += 54) bc.fillRect(x, 552, 2, 70);
    this.tweens.add({ targets: [this.antIntro, this.phones], angle: { from: -3, to: 3 }, duration: 380, yoyo: true, repeat: -1 });
    // il braccio (manica del cardigan) e la mano: entrano dall'alto, si vede solo la mano
    const arm = this.add.container(W / 2, 440); C.add(arm);
    arm.add(this.add.rectangle(0, -120, 26, 240, 0xc8a682).setStrokeStyle(3, 0x1a1423));
    arm.add(this.add.image(0, 8, 'ul_mano').setScale(5).setAngle(90));
    this.arm = arm;
    // lo scaffale in primo piano con i flaconi (e le marche)
    const shelfY = 820;
    g.fillStyle(0xe8dcc8).fillRect(-40, 600, W + 80, 600);
    const sh = this.add.graphics(); C.add(sh);
    sh.fillStyle(0xa07e5c).fillRect(-40, shelfY, W + 80, 18).fillStyle(0x7a5a3c).fillRect(-40, shelfY + 18, W + 80, 8).fillStyle(0xd8cbb4).fillRect(-40, shelfY + 26, W + 80, 400);
    const mk = (x, glassCol, liq, name, capCol) => {
      const b = this.add.container(x, shelfY);
      const bg = this.add.graphics();
      bg.fillStyle(0x1a1423).fillRect(-34, -94, 68, 94);
      bg.fillStyle(glassCol).fillRect(-31, -91, 62, 88);
      bg.fillStyle(liq).fillRect(-27, -60, 54, 54);
      bg.fillStyle(0xffffff, 0.45).fillRect(-27, -88, 8, 78);
      bg.fillStyle(0x1a1423).fillRect(-14, -118, 28, 26); bg.fillStyle(capCol).fillRect(-11, -115, 22, 22);
      bg.fillStyle(0xf4f1ea).fillRect(-29, -50, 58, 18);
      b.add(bg); b.add(txt(this, 0, -41, name, 7, '#1a1423').setStroke('#f4f1ea', 0));
      C.add(b); return b;
    };
    this.bottles = [
      mk(48, 0xbfe3f0, 0xe8c05a, 'CARTIER', 0xd9a520),
      mk(W / 2, 0xdcdce6, 0xf4e6c8, 'CHANEL', 0x151515),
      mk(W - 48, 0xc0d8e0, 0xc0607a, 'PRADA', 0x2a2a2a)
    ];
    C.bringToTop(arm);
    arm.y = 440;   // la mano parte appena sopra l'inquadratura
    this.noteEv?.remove();
    this.noteEv = this.time.addEvent({ delay: 520, loop: true, callback: () => {
      if (!this.mus || !this.antIntro?.active) return;
      const n = this.add.image(this.antIntro.x + Phaser.Math.Between(-40, 40), 400, 'ul_nota').setScale(2.5); C.add(n);
      this.tweens.add({ targets: n, y: n.y - 60, x: n.x + Phaser.Math.Between(-12, 12), alpha: 0, duration: 1300, onComplete: () => n.destroy() });
    } });
  }

  // Uscita dalla Rinascente: siamo sulla porta. Antonio scende i gradini di spalle; davanti, il poliziotto di fronte a noi;
  // dietro di lui la strada che va a sinistra e a destra (ortogonale), con il corteo che passa.
  exitScene(C) {
    const g = this.add.graphics(); C.add(g);
    g.fillStyle(0xe8dcc8).fillRect(0, 0, W, 170);                                  // palazzi di fronte
    g.fillStyle(0xc4b59c); for (let x = 14; x < W; x += 46) g.fillRect(x, 40, 24, 36).fillRect(x, 100, 24, 36);
    g.fillStyle(0x8a8a96).fillRect(0, 160, W, 12);                                 // marciapiede di fronte
    g.fillStyle(0x5a5a62).fillRect(0, 172, W, 96);                                 // la strada: da sinistra a destra
    g.fillStyle(0x6e6a66); [196, 206, 234, 244].forEach(y => g.fillRect(0, y, W, 2));   // binari del tram
    g.fillStyle(0xf4f1ea); for (let x = 6; x < W; x += 34) g.fillRect(x, 218, 18, 3);
    g.fillStyle(0x9b958c).fillRect(0, 268, W, 70);                                 // marciapiede nostro
    g.fillStyle(0x8c867d); for (let y = 280; y < 338; y += 12) g.fillRect(0, y, W, 1);
    // gradini della Rinascente (in primo piano, scendono verso la strada)
    for (let i = 0; i < 4; i++) { const y = 338 + i * 34; g.fillStyle(i % 2 ? 0xd8cbb4 : 0xe4d8c2).fillRect(0, y, W, 34); g.fillStyle(0xa89c88).fillRect(0, y, W, 3); }
    // la porta da cui guardiamo: stipiti e architrave con il nome
    g.fillStyle(0x1a1423).fillRect(0, 0, 14, H).fillRect(W - 14, 0, 14, H).fillRect(0, 0, W, 16);
    C.add(txt(this, W / 2, 8, 'RINASCENTE', 7, '#f4f1ea'));
    // la manifestazione che passa sulla strada, nei due sensi
    for (let i = 0; i < 7; i++) {
      const dir = i % 2 ? 1 : -1, y = 200 + (i % 3) * 18;
      const p = this.add.image(dir > 0 ? -20 - i * 46 : W + 20 + i * 46, y, pick(['ul_manif1', 'ul_manif2', 'ul_manif3', 'ul_manif4', 'ul_maranza'])).setScale(1.6).setFlipX(dir < 0); C.add(p);
      const fl = i % 2 ? this.add.image(p.x + 12, y - 22, 'ul_bandiera').setScale(1.4) : null; if (fl) C.add(fl);
      this.bgTweens.push(this.tweens.add({ targets: fl ? [p, fl] : p, x: `+=${dir * (W + 260)}`, duration: Phaser.Math.Between(4200, 6200), repeat: -1 }));
    }
    const bin = this.add.image(-30, 186, 'ul_bidone').setScale(1.6); C.add(bin);
    this.bgTweens.push(this.tweens.add({ targets: bin, x: W + 40, angle: 720, duration: 1600, delay: 1200, repeat: -1, repeatDelay: 2600 }));
    // il poliziotto, di fronte a noi, sul nostro marciapiede
    this.cop = this.add.image(W / 2 + 20, 286, 'ul_poliziotto').setScale(3); C.add(this.cop);
    // Antonio in cima ai gradini, di spalle, con le buste
    this.antIntro = this.add.image(W / 2 - 30, 430, 'antonio_retro').setScale(4); C.add(this.antIntro);
    this.antBag = this.add.image(W / 2 - 64, 452, 'ul_busta').setScale(3); C.add(this.antBag);
  }

  sparkle(C, x, y) {
    const s = txt(this, x, y, '+', 8, '#ffffff'); C.add(s);
    this.tweens.add({ targets: s, scale: { from: 0.3, to: 1.4 }, alpha: { from: 1, to: 0 }, angle: 90, duration: 600, onComplete: () => s.destroy() });
    sfx.sparkle?.();
  }

  // rumore della manifestazione durante l'introduzione: attutito (vetrina + cuffie) o pieno
  updateAmbience(dt) {
    if (this.amb === 'off') return;
    this.ambCd -= dt; if (this.ambCd > 0) return;
    if (this.amb === 'muffled') { this.ambCd = 900; sfx.noise(0.5, 260, 0.03, 0, 'lowpass'); }
    else { this.ambCd = 1300; this.chant(0.04); }
  }

  // Fuori dalla vetrina della Rinascente: il caos in loop (si vede solo dentro la vetrina)
  updateOutside(dt) {
    const o = this.outside; if (!o) return;
    this.outT -= dt;
    if (this.outT > 0) return;
    this.outT = this.outBusy ? Phaser.Math.Between(180, 340) : Phaser.Math.Between(400, 700);
    const wn = this.win, k = wn.h / 190;   // scala degli oggetti in base alla vetrata
    const r = Math.random(), dir = Math.random() < 0.5 ? 1 : -1, x0 = dir > 0 ? wn.x - 30 : wn.x + wn.w + 30;
    if (r < 0.55) {   // gente che passa (alcuni con la bandiera)
      const y = wn.y + wn.h * Phaser.Math.FloatBetween(0.62, 0.9);
      const p = this.add.image(x0, y, pick(['ul_manif1', 'ul_manif2', 'ul_manif3', 'ul_manif4', 'ul_maranza'])).setScale(1.6 * k).setFlipX(dir < 0);
      o.add(p);
      const fl = Math.random() < 0.45 ? this.add.image(p.x + 12 * k, y - 20 * k, 'ul_bandiera').setScale(1.4 * k) : null; if (fl) o.add(fl);
      this.tweens.add({ targets: fl ? [p, fl] : p, x: `+=${dir * (wn.w + 80)}`, duration: Phaser.Math.Between(1800, 3600), onComplete: () => { p.destroy(); fl?.destroy(); } });
    } else if (r < 0.75) {   // bidone che vola
      const b = this.add.image(x0, wn.y + wn.h * Phaser.Math.FloatBetween(0.25, 0.6), 'ul_bidone').setScale(1.8 * k); o.add(b);
      this.tweens.add({ targets: b, x: `+=${dir * (wn.w + 80)}`, angle: dir * 720, duration: 1300, onComplete: () => b.destroy() });
    } else {   // lampeggianti blu della polizia
      const l = this.add.rectangle(wn.x + wn.w / 2, wn.y + wn.h / 2, wn.w, wn.h, 0x3a6aff, 0.22); o.add(l);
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
    this.skipTxt?.destroy(); this.skipTxt = null; this.introSay?.destroy(); this.introSay = null;
    this.bgTweens?.forEach(t => t.remove()); this.bgTweens = [];
    this.introC?.destroy(); this.introC = null; this.outside = null; this.amb = 'off';
    const cam = this.cameras.main; cam.zoomEffect.reset(); cam.panEffect.reset(); cam.shakeEffect.reset(); cam.setZoom(1).centerOn(W / 2, H / 2);
    save.set('uniqloVisto', true);
    this.phase = 'rules'; this.canStart = false;
    this.buildPlay();
    this.tweens.killTweensOf([this.aurImg, this.antImg]);
    this.aurImg.setAlpha(1); this.hudObjs.forEach(o => this.tweens.add({ targets: o, alpha: o === this.fingerHint ? 0 : 1, duration: 300 }));
    const g = this.add.container(0, 0).setDepth(40);
    const cy = H / 2, hh = 428;
    g.add(this.add.rectangle(W / 2, cy, W - 20, hh, 0x1a1423, 0.95).setStrokeStyle(3, 0xf4d03f));
    let y = cy - hh / 2 + 20;
    g.add(txt(this, W / 2, y, 'OPERAZIONE UNIQLO', 11, '#f4d03f')); y += 22;
    g.add(txt(this, W / 2, y, 'PORTA ANTONIO DA UNIQLO', 7, '#ffffff')); y += 22;
    g.add(this.add.image(W / 2 - 18, y, 'aurelio').setScale(1.2)); g.add(this.add.image(W / 2 + 14, y + 6, 'antonio_fianchi').setScale(1.2)); y += 30;
    g.add(txt(this, W / 2, y, 'TRASCINA IL DITO:\nANTONIO TI SEGUE', 7, '#bfe3f0')); y += 32;
    [['ul_bidone', 1.6], ['ul_molotov', 2], ['ul_transenna', 0.7]].forEach(([k, s], i) => g.add(this.add.image(W / 2 + (i - 1) * 40, y, k).setScale(s))); y += 24;
    g.add(txt(this, W / 2, y, 'SCHIVA IL CAOS: SE COLPISCE\nTE O LUI, PERDE UN ACQUISTO', 7, '#ff6b5b')); y += 32;
    ITEMS.forEach((it, i) => g.add(fit(this.add.image(W / 2 + (i - 3.5) * 28, y, it.tex), 20))); y += 22;
    g.add(txt(this, W / 2, y, 'PASSACI SOPRA PER RIPRENDERLI,\nPRIMA CHE LI RUBI UN MARANZA!', 7, '#8bd650')); y += 38;
    g.add(this.add.image(W / 2 - 10, y, 'ul_manif1').setScale(1.2)); g.add(this.add.image(W / 2 + 4, y - 10, 'ul_bandiera').setScale(1)); y += 28;
    g.add(txt(this, W / 2, y, 'LONTANO DAI MANIFESTANTI: CON LA\nPAURA GLI CADE TUTTO DI MANO!', 7, '#ff9ecb')); y += 30;
    g.add(txt(this, W / 2, y, 'SE SI FERMA A UNA VETRINA,\nVAI A RIPRENDERLO!', 7, '#bfe3f0')); y += 30;
    g.add(txt(this, W / 2, y, U.tiers[0] + ' ACQUISTI = OCCHIALI DA SOLE\n' + U.tiers[1] + " = D'ORO, " + U.tiers[2] + ' = SORPRESA', 7, '#f4d03f')); y += 28;
    const go = txt(this, W / 2, y, 'TOCCA PER PARTIRE', 8, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.rulesBox = g;
    this.time.delayedCall(600, () => { this.canStart = true; });
  }

  // ================= GAMEPLAY =================
  buildPlay(fromIntro) {
    if (this.bg) return;
    this.bg = this.add.tileSprite(W / 2, H / 2, W, H, 'ul_strada').setDepth(0);
    // l'incrocio: la scala della metro Duomo da cui è uscito Aurelio (scorre via quando si parte)
    const st = this.add.graphics().setDepth(1);
    st.fillStyle(0x1a1423).fillRect(-26, -14, 52, 34);
    st.fillStyle(0x6e6a66); for (let i = 0; i < 4; i++) st.fillRect(-23, -11 + i * 8, 46, 4);
    st.fillStyle(0xd4142a).fillRect(-26, -18, 52, 4);
    const sign = this.add.image(0, 0, 'metro').setScale(2).setDepth(1.1);
    const stairs = { img: st, x: W / 2, y: U.aurY + 22, ground: true, extra: [sign], update: () => sign.setPosition(stairs.x + 44, stairs.y - 34) };
    this.props.push(stairs); stairs.update(); st.setPosition(stairs.x, stairs.y);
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
      return fit(this.add.image(16 + i * 27, 36, it.tex).setDepth(21), 20);
    });
    this.itemX = this.add.graphics().setDepth(22);
    txt(this, 8, 60, 'LIVELLO CENTRO SOCIALE', 7, '#ff9ecb', 0).setOrigin(0, 0.5).setDepth(21);
    this.meterG = this.add.graphics().setDepth(21);
    this.meterTxt = txt(this, 214, 60, '0%', 7, '#ffffff', 0).setOrigin(0, 0.5).setDepth(21);
    this.portrait = this.add.image(W - 22, 38, 'antonio').setScale(2).setDepth(21);
    this.fingerHint = txt(this, W / 2, H - 46, 'TRASCINA QUI\nIL DITO', 8).setDepth(15).setAlpha(0);
    this.drawHud();
    this.hudObjs = this.children.list.filter(o => o.depth >= 20 && o.depth < 23);
    if (fromIntro) this.hudObjs.forEach(o => o.setAlpha(0));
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
    if (this.phase === 'intro') { this.updateAmbience(dt); return; }
    if (this.phase !== 'play' && this.phase !== 'fine') return;
    this.playT += dt;
    this.spd += (this.spdTarget - this.spd) * Math.min(1, dt / 250);
    this.pace += (U.pace[this.lvl()] - this.pace) * Math.min(1, dt / 1500);   // la strada accelera fase dopo fase
    const sc = U.scroll * this.spd * this.pace, gdy = sc * dt / 1000;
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
    this.updateThieves(dt, gdy);
    this.updateDistract(dt, gdy);
    for (const pr of this.props) { if (pr.ground) pr.y += gdy; pr.img.setPosition(pr.x, pr.y); pr.update?.(dt); }
    this.props = this.props.filter(pr => { if (pr.y > H + 60 || pr.dead) { pr.img.destroy(); pr.extra?.forEach(e => e.destroy()); return false; } return true; });
    if (this.phase === 'play') this.updateMeter(dt);
    this.drawFx();
    this.placeBubbles();
    this.drawHud();
  }

  // ---------- comparsa: caos vero e manifestanti innocui ----------
  lvl() { const T = this.T; return T < 4000 ? 0 : T < 20000 ? 1 : T < 40000 ? 2 : 3; }
  spawnLogic(dt) {
    if (this.gag || this.ending) return;
    const T = this.T, lvl = this.lvl();
    const every = { bin: [0, 2400, 1800, 1150], group: [0, 3400, 2900, 2500], barrier: [0, 0, 4600, 3600], molotov: [0, 0, 5600, 3200] };
    for (const k of Object.keys(this.timers)) {
      const e = every[k][lvl]; if (!e) continue;
      if (k === 'molotov' && T < 22000) continue;
      this.timers[k] -= dt * this.spd;
      if (this.timers[k] > 0) continue;
      this.timers[k] = e * Phaser.Math.FloatBetween(0.8, 1.2);
      if (k === 'bin') {   // nell'ultima fase i bidoni arrivano a coppie
        const b = this.spawnBin();
        if (lvl === 3) this.spawnBin(Phaser.Math.Clamp(b.x + (b.x < W / 2 ? 1 : -1) * Phaser.Math.Between(80, 120), 30, W - 30));
      }
      else if (k === 'group') { if (lvl >= 2 && Math.random() < U.squeeze) this.spawnSqueeze(); else this.spawnGroup(); }
      else if (k === 'barrier') this.spawnBarrier();
      else this.spawnMolotov();
    }
  }

  spawnBin(x, scripted) {
    const img = this.add.image(0, 0, 'ul_bidone').setScale(1.8).setDepth(7);
    const b = { type: 'bidone', img, x: x ?? Phaser.Math.Between(40, W - 40), y: -24, vx: scripted ? 0 : Phaser.Math.Between(-25, 25), vy: scripted ? 240 : Phaser.Math.Between(60, 110) * this.pace, spin: Phaser.Math.Between(-300, 300), r: 12, scripted };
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
  // strada stretta: da un lato un gruppo di manifestanti, dall'altro un cantiere di transenne.
  // L'unico passaggio è accanto al gruppo: o rischi la paura o rischi le transenne.
  spawnSqueeze() {
    const left = Math.random() < 0.5;
    this.spawnGroup(left ? Phaser.Math.Between(48, 64) : Phaser.Math.Between(W - 64, W - 48), 3);
    const x0 = left ? W - 30 : 30, dir = left ? -1 : 1;
    for (let i = 0; i < 2; i++) {
      const img = this.add.image(0, 0, 'ul_transenna').setScale(1.3).setDepth(3);
      const hw = img.displayWidth / 2, hh = img.displayHeight / 2;
      this.threats.push({ type: 'transenna', img, x: x0 + dir * i * (hw * 2 - 6), y: -28, vx: 0, vy: 0, ground: true, hw, hh });
    }
  }
  // gruppetto di manifestanti innocui (uno con la bandiera, a volte un cartello)
  spawnGroup(at, size) {
    const cx = at ?? Phaser.Math.Between(50, W - 50), n = size ?? Phaser.Math.Between(2, 3);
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
      const step = U.aurSpeed * Math.max(1, this.pace) * dt / 1000;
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
      else { b.x += b.vx * s; b.y += (b.vy + (b.bounced ? 0 : U.scroll * this.spd * this.pace)) * s; b.img.angle += b.spin * s; if (b.bounced) b.vy += 600 * s; }
      b.img.setPosition(b.x, b.y);
      if (b.y > H + 40 || b.x < -50 || b.x > W + 50) { b.dead = true; continue; }
      if (b.bounced || b.hit || this.phase !== 'play') continue;
      // gag del bidone: gli passa vicinissimo (non colpisce nessuno)
      if (b.scripted === 'miss') { if (!b.saidHa && b.y > this.ant.y - 20) { b.saidHa = true; this.say('antonio', L.hyyyha, 1400); sfx.tone([523, 784, 1047], 0.08, 'triangle', 0.07); } continue; }
      // il caos va schivato: se prende Aurelio o Antonio, Antonio perde un acquisto
      if (this.overlap(b, this.aur, 11, 20)) { this.crash(b, 'aurelio'); continue; }
      if (this.overlap(b, this.ant, 12, 18)) this.crash(b, 'antonio');
    }
    this.threats = this.threats.filter(b => { if (b.dead) { b.img.destroy(); return false; } return true; });
    // molotov: segno per terra, poi fuoco
    for (const f of this.fires) {
      f.y += gdy; f.t += dt;
      if (f.type === 'fire') {
        f.ms -= dt; if (f.ms <= 0) f.dead = true;
        if (this.phase === 'play' && !f.hitA && Math.abs(f.x - this.aur.x) < 20 && Math.abs(f.y - (this.aur.y + 18)) < 14) { f.hitA = true; this.crash(null, 'aurelio', 'SCOTTA!'); }
        if (this.phase === 'play' && !f.hitB && Math.abs(f.x - this.ant.x) < 20 && Math.abs(f.y - (this.ant.y + 18)) < 14) { f.hitB = true; this.crash(null, 'antonio'); }
      }
      if (f.y > H + 30) f.dead = true;
    }
    this.fires = this.fires.filter(f => !f.dead);
  }

  overlap(b, who, hw, hh) {
    if (b.ground) return Math.abs(b.x - who.x) < b.hw + hw && Math.abs(b.y - (who.y + 16)) < b.hh + 8;
    return Math.abs(b.x - who.x) < b.r + hw && Math.abs(b.y - who.y) < b.r + hh;
  }

  // il caos colpisce qualcuno: Aurelio inciampa e Antonio gli finisce addosso, oppure prende Antonio.
  // Antonio non si scompone (battuta calma)... ma gli cade un acquisto.
  crash(b, who, word) {
    if (b) { if (b.ground) { b.hit = true; this.knock(b); } else { const ox = who === 'aurelio' ? this.aur.x : this.ant.x; b.bounced = true; b.vx = (b.x < ox ? -1 : 1) * 220; b.vy = -160; } }
    if (this.hurtAnt > 0) return;   // un colpo alla volta
    this.hurtAnt = 1100; sfx.hit();
    if (who === 'aurelio') {
      this.stun = 450;
      this.floatTxt(this.aur.x, this.aur.y - 40, word || pick(['¡AY!', 'BONK!', 'SBAM!']), '#ffffff');
      this.tweens.add({ targets: this.aurImg, angle: { from: -18, to: 0 }, duration: 450, ease: 'Back.out' });
      this.tweens.add({ targets: this.ant, jump: 8, duration: 90, yoyo: true, onComplete: () => { this.ant.jump = 0; } });   // Antonio gli va addosso
    } else this.floatTxt(this.ant.x, this.ant.y - 40, word || pick(['BONK!', 'SBAM!']), '#ffffff');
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
    if (this.meter < M.rearm) this.fearArmed = true;
    if (this.fearArmed && this.meter >= M.tremble) { this.fearArmed = false; this.tremble(); }
    if (this.meter >= 100 && this.panicCd <= 0) this.panic();
    // cori quando i manifestanti sono in strada
    this.chantCd -= dt;
    if (this.chantCd <= 0 && this.npcs.some(p => p.fear && p.y > 60 && p.y < H)) { this.chantCd = 2200; this.chant(0.025); }
  }

  addMeter(n) { this.meter = Phaser.Math.Clamp(this.meter + n, 0, 100); if (this.meter >= 100 && this.panicCd <= 0) this.time.delayedCall(500, () => this.phase === 'play' && this.panic()); }

  // a metà barra: trema e gli scivola di mano un acquisto
  tremble() {
    if (this.ending) return;
    this.tweens.add({ targets: this.antImg, angle: { from: -6, to: 6 }, duration: 60, yoyo: true, repeat: 5, onComplete: () => this.antImg.setAngle(0) });
    sfx.tone([330, 311, 330, 311], 0.05, 'square', 0.04);
    if (this.lineCd <= 0) { this.lineCd = 3500; this.say('antonio', pick(L.paura), 1700); }
    this.dropItem();
  }

  // al 100%: salto, urlo, due acquisti lanciati in aria, la barra scende
  panic() {
    if (this.panicCd > 0 || this.ending) return;
    this.panicCd = 2500; this.meter = U.meter.panicDrop; this.fearArmed = false;
    sfx.tone([880, 1175, 880, 1175], 0.06, 'square', 0.06);
    this.antImg.setTexture('antonio_ballo1');
    this.tweens.add({ targets: this.ant, jump: 22, duration: 180, yoyo: true, ease: 'Quad.out', onComplete: () => { this.ant.jump = 0; this.antImg.setTexture('antonio_fianchi'); } });
    this.say('antonio', pick(L.paura), 1700); this.lineCd = 3000;
    this.dropItem(); this.time.delayedCall(180, () => this.dropItem());
  }

  // ---------- acquisti ----------
  dropItem(force) {
    if (!this.held.length || this.ending) return null;
    const key = force && this.held.includes(force) ? force : pick(this.held);
    this.held = this.held.filter(k => k !== key);
    const it = ITEMS.find(i => i.key === key);
    const img = fit(this.add.image(this.ant.x, this.ant.y - 20, it.tex).setDepth(8), 26);
    const sx = img.x, sy = img.y;
    const tx = Phaser.Math.Clamp(this.aur.x + Phaser.Math.Between(-80, 80), 36, W - 36), ty = Phaser.Math.Between(130, 175);
    const d = { key, img, x: sx, y: sy, state: 'fly' };
    this.drops.push(d);
    sfx.tone([660, 880, 1100], 0.05, 'triangle', 0.05);
    this.tweens.addCounter({ from: 0, to: 1, duration: 700, onUpdate: tw => {
      const k = tw.getValue();
      d.x = sx + (tx - sx) * k; d.y = sy + (ty - sy) * k - Math.sin(k * Math.PI) * 70;
      img.setAngle(k * 720);
    }, onComplete: () => { if (d.state === 'fly') { d.state = 'ground'; img.setAngle(0); if (!d.safe) this.time.delayedCall(U.thief.delay, () => this.sendThief(d)); } } });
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
    this.floatTxt(d.x, d.y - 10, d.road ? 'TROVATO!' : 'PRESO!', '#8bd650'); this.tweens.killTweensOf(d.img);
    this.tweens.add({ targets: d, x: { getEnd: () => this.ant.x }, y: { getEnd: () => this.ant.y - 10 }, duration: 260, onComplete: () => {
      d.state = 'gone'; d.img.destroy();
      if (!this.held.includes(d.key)) this.held.push(d.key);
    } });
  }

  loseItem(d) {
    d.state = 'lost'; this.lost.push(d.key); sfx.miss(); this.tweens.killTweensOf(d.img);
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
        this.itemX.lineStyle(2, 0xff6b5b).lineBetween(im.x - 8, 28, im.x + 8, 44).lineBetween(im.x + 8, 28, im.x - 8, 44);
      } else if (this.held.includes(it.key)) im.clearTint().setAlpha(1);
      else if (this.drops.some(d => d.key === it.key)) im.clearTint().setAlpha(Math.floor(this.playT / 200) % 2 ? 1 : 0.3);   // per terra: lampeggia
      else im.setTint(0x3a3346).setAlpha(0.6);   // ancora da trovare per strada
    });
  }

  // ---------- fumetti ----------
  say(who, line, ms) {
    this.bubbles[who]?.t.destroy();
    const col = who === 'antonio' ? '#ffffff' : who === 'lollo' ? '#bfe3f0' : who === 'aurelio' ? '#f4d03f' : '#ff9ecb';
    const t = txt(this, 0, 0, line, 7, col).setDepth(26).setOrigin(0.5, 1);
    // partono dal basso (dalla testa di chi parla) e salgono: quelle di Antonio fin sopra la testa di Aurelio
    const b = this.bubbles[who] = { t, rise: 0 };
    this.tweens.add({ targets: b, rise: who === 'antonio' ? 66 : 16, duration: 380, ease: 'Back.out' });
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
      t.setPosition(Phaser.Math.Clamp(x, t.width / 2 + 4, W - t.width / 2 - 4), Phaser.Math.Clamp(y - b.rise, 84 + t.height, H - 4));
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
    if (d) d.safe = true;   // la prima busta (tutorial) non la ruba nessuno
    if (d) this.hint = { d, t: txt(this, d.x, d.y - 30, 'RIPRENDILA!', 7, '#8bd650').setDepth(27) };
  }

  // acquisti persi da Antonio scappando: sono per terra, davanti, e luccicano
  ev_road1() { this.roadItem(); }
  ev_road2() { this.roadItem(); }
  ev_road3() { this.roadItem(); }
  roadItem() {
    const it = ITEMS.find(i => i.road && !this.held.includes(i.key) && !this.lost.includes(i.key) && !this.drops.some(d => d.key === i.key));
    if (!it || this.ending) return;
    const img = fit(this.add.image(0, 0, it.tex).setDepth(3.5), 24);
    const d = { key: it.key, img, x: Phaser.Math.Between(50, W - 50), y: 86, state: 'ground', road: true };
    this.drops.push(d);
    this.tweens.add({ targets: img, scale: img.scale * 1.25, duration: 300, yoyo: true, repeat: -1 });   // luccica
    this.time.delayedCall(U.thief.roadDelay, () => this.sendThief(d));   // anche quelli per strada fanno gola
  }

  // ---------- maranza ladri: un acquisto per terra attira un maranza dal bordo, chi arriva prima se lo prende ----------
  sendThief(d) {
    if (this.ending || this.phase !== 'play' || d.state !== 'ground' || d.thief) return;
    const left = d.x < W / 2, x = left ? -16 : W + 16;
    const img = this.add.image(x, d.y, 'ul_maranza').setScale(1.8).setDepth(4.2).setFlipX(!left);
    const mark = txt(this, x, d.y - 26, '!', 9, '#ff6b5b').setDepth(9);
    // arriva sull'acquisto poco prima che passi sotto Aurelio: chi è già lì lo prende, chi esita se lo vede rubare
    // (avanza insieme alla strada: se la strada rallenta, rallenta anche lui)
    const t = { img, mark, x, y: d.y, x0: x, y0: d.y, y1: Math.max(d.y + 40, this.aur.y - U.thief.margin), d, state: 'run' };
    d.thief = t; this.thieves.push(t);
    sfx.tone([392, 523], 0.05, 'square', 0.04);
  }
  updateThieves(dt, gdy) {
    const s = dt / 1000;
    for (const t of this.thieves) {
      if (t.state !== 'run') t.y += gdy;
      if (t.state === 'run') {
        const d = t.d;
        if (d.state !== 'ground' || this.ending) {   // l'ha ripreso Aurelio (o è finita): se ne va
          t.state = 'away'; t.dir = t.x < W / 2 ? -1 : 1;
          if (d.state === 'back') this.floatTxt(t.x, t.y - 30, 'TSK!', '#c8b49a');
        } else {
          const k = Phaser.Math.Clamp((d.y - t.y0) / (t.y1 - t.y0), 0, 1);
          t.x = t.x0 + (d.x - t.x0) * k; t.y = d.y;
          if (k >= 1) {   // arrivato prima lui: rubato
            d.state = 'stolen'; this.lost.push(d.key); this.tweens.killTweensOf(d.img);
            sfx.miss(); this.floatTxt(d.x, d.y - 12, 'RUBATO!', '#ff6b5b');
            if (this.lineCd <= 0 && !this.bubbles.antonio) { this.lineCd = 2500; this.say('antonio', pick(U.lines.rubato), 1400); }
            t.state = 'away'; t.dir = t.x0 < W / 2 ? -1 : 1; t.loot = d;
          }
        }
      } else {
        t.x += t.dir * 170 * s;
        if (t.loot) { t.loot.x = t.x; t.loot.y = t.y - 18; }
        if (t.x < -40 || t.x > W + 40 || t.y > H + 40) { t.dead = true; if (t.loot) t.loot.state = 'gone'; }
      }
      const bob = Math.abs(Math.sin(this.playT / 70 + t.x)) * 2;
      t.img.setPosition(t.x, t.y - bob).setFlipX(t.state === 'run' ? t.d.x < t.x : t.dir < 0);
      t.mark.setPosition(Phaser.Math.Clamp(t.x, 10, W - 10), t.y - 28).setVisible(t.state === 'run' && Math.floor(this.playT / 180) % 2 === 0);
      if (t.loot && t.loot.img.active) t.loot.img.setPosition(t.loot.x, t.loot.y);
    }
    this.thieves = this.thieves.filter(t => { if (t.dead) { t.img.destroy(); t.mark.destroy(); t.loot?.img.destroy(); return false; } return true; });
  }

  // ---------- Antonio si distrae: si ferma davanti a una vetrina e resta indietro ----------
  ev_distrai1() { this.startDistract(); }
  ev_distrai2() { this.startDistract(); }
  ev_distrai3() { this.startDistract(); }
  startDistract() {
    if (this.ending || this.distract || this.gag) return;
    const left = this.aur.x > W / 2;   // la vetrina è dal lato opposto ad Aurelio: devi attraversare la strada
    const vx = left ? 18 : W - 18, ax = left ? 50 : W - 50;
    const g = this.add.graphics().setDepth(1.5);
    g.fillStyle(0x1a1423).fillRect(-18, -34, 36, 60); g.fillStyle(0xbfe3f0).fillRect(-15, -31, 30, 54);
    [[0xc0392b, -8, -20], [0xf4d03f, 6, -8], [0x2f4b7c, -6, 6]].forEach(([c, x, y]) => g.fillStyle(c).fillRect(x - 5, y - 5, 10, 10));
    g.fillStyle(0xd4142a).fillRect(-18, -40, 36, 7);
    const vet = { img: g, x: vx, y: this.ant.y, ground: true };
    this.props.push(vet);
    this.ant.hold = true;
    this.distract = { t: 0, vet, first: this.distractN++ === 0 };
    this.tweens.add({ targets: this.ant, x: ax, duration: 450, ease: 'Sine.out' });
    this.say('antonio', U.lines.affare, 1600);
    sfx.tone([523, 659, 784], 0.06, 'triangle', 0.05);
    if (this.distract.first) this.distract.hint = txt(this, ax, this.ant.y - 50, 'VAI A PRENDERLO!', 7, '#8bd650').setDepth(27);
  }
  updateDistract(dt, gdy) {
    const D = this.distract; if (!D) return;
    D.t += dt;
    if (!D.back) {
      this.ant.y += gdy;   // lui è fermo, la strada va avanti: resta indietro
      D.hint?.setPosition(Phaser.Math.Clamp(this.ant.x, 60, W - 60), this.ant.y - 50).setAlpha(Math.floor(this.playT / 250) % 2 ? 1 : 0.4);
      if (this.ending) return this.endDistract(true);
      if (D.t > 300 && Math.abs(this.aur.x - this.ant.x) < U.distract.reach) {   // Aurelio va a prenderlo
        this.say('aurelio', U.lines.andiamo, 1200);
        this.endDistract(false);
      } else if (this.ant.y > H - 60 || D.t > U.distract.maxMs) {   // non sei andato: torna da solo, ma intanto ha perso qualcosa
        this.say('antonio', U.lines.aspetta, 1300);
        this.dropItem();
        this.endDistract(false);
      }
    }
  }
  endDistract(now) {
    const D = this.distract; if (!D) return;
    D.back = true; D.hint?.destroy();
    this.tweens.add({ targets: this.ant, y: U.antY, duration: now ? 1 : 600, ease: 'Sine.out', onComplete: () => { this.ant.hold = false; this.distract = null; } });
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
      this.time.delayedCall(300, () => this.dropItem());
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
    this.endDistract(true);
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
      // le porte si chiudono alle loro spalle
      this.tweens.add({ targets: this.doorL, x: -16, duration: 350 }); this.tweens.add({ targets: this.doorR, x: 16, duration: 350 });
      sfx.tone([440, 330], 0.1, 'triangle', 0.06);
    });
    this.time.delayedCall(2400, () => this.insideUniqlo());
  }

  // Dentro Uniqlo: silenzio, riparte il motivetto, Antonio torna tranquillo come se niente fosse.
  // Dalla vetrina si vede ancora Lollo che cerca le AirPods (e passa un ultimo bidone).
  tier() { const n = ITEMS.length - this.lost.length; return n >= U.tiers[2] ? 3 : n >= U.tiers[1] ? 2 : n >= U.tiers[0] ? 1 : 0; }
  insideUniqlo() {
    const tier = this.tier(), win = tier > 0;
    const C = this.add.container(0, 0).setDepth(45); this.inside = C;
    const g = this.add.graphics(); C.add(g);
    g.fillStyle(0xf7f7f4).fillRect(0, 0, W, H);
    g.fillStyle(0x1a1423).fillRect(10, 40, W - 20, 120); g.fillStyle(0x8a8a96).fillRect(14, 44, W - 28, 112);   // vetrina sulla strada
    g.fillStyle(0x9b958c).fillRect(14, 126, W - 28, 30);
    const out = this.add.container(0, 0); C.add(out);
    out.setMask(this.make.graphics({}, false).fillRect(14, 44, W - 28, 112).createGeometryMask());
    g.fillStyle(0xffffff, 0.2).fillRect(30, 44, 30, 112).fillRect(190, 44, 12, 112);
    // scaffali con le polo piegate
    g.fillStyle(0xd8d2c8).fillRect(0, 178, W, 8).fillRect(0, 222, W, 8);
    const cols = [0xc0392b, 0x2f4b7c, 0xf4f1ea, 0x3a8a3a, 0xf4d03f, 0x2a2a2a, 0xc0607a, 0x8bd650];
    for (let i = 0; i < 16; i++) g.fillStyle(cols[i % 8]).fillRect(8 + (i % 8) * 33, i < 8 ? 164 : 208, 24, 14);
    g.fillStyle(0xe8e4dc).fillRect(0, 300, W, H - 300);
    g.fillStyle(0xdad4ca); for (let y = 320; y < H; y += 20) g.fillRect(0, y, W, 1);
    const aur = this.add.image(84, 330, 'aurelio').setScale(3); C.add(aur);
    const ant = this.add.image(180, 334, 'antonio_fianchi').setScale(3); C.add(ant);
    C.setAlpha(0); this.tweens.add({ targets: C, alpha: 1, duration: 350 });
    sfx.noise(0.6, 220, 0.03, 0, 'lowpass');   // fuori, attutito
    this.time.delayedCall(500, () => this.musicOn());
    // Lollo dietro la vetrina, col telefono, che cerca le AirPods
    const lollo = this.add.image(-20, 132, 'ul_lollo').setScale(1.5); out.add(lollo);
    const ph = this.add.image(-8, 128, 'telefono').setScale(1.2); out.add(ph);
    this.tweens.add({ targets: [lollo, ph], x: '+=150', duration: 2600, ease: 'Sine.inOut', yoyo: true, hold: 500 });
    this.time.delayedCall(1300, () => { const q = txt(this, 130, 92, '?', 9, '#bfe3f0'); out.add(q); this.tweens.add({ targets: q, y: 80, alpha: 0, duration: 900 }); });
    this.time.delayedCall(2600, () => { const bin = this.add.image(W + 20, 90, 'ul_bidone').setScale(1.4); out.add(bin); this.tweens.add({ targets: bin, x: -30, angle: -720, duration: 1100 }); });
    // Antonio prende una polo, controlla il prezzo... "Sto da Dio!"
    const polo = this.add.image(212, 171, 'ul_polo').setScale(2); C.add(polo);
    this.time.delayedCall(900, () => this.tweens.add({ targets: polo, x: 160, y: 318, duration: 500, ease: 'Sine.inOut' }));
    this.time.delayedCall(1500, () => { const tag = txt(this, 160, 296, '19,90', 7, '#ffffff'); C.add(tag); this.tweens.add({ targets: tag, y: 288, duration: 200 }); this.tweens.add({ targets: tag, alpha: 0, delay: 1100, duration: 300 }); });
    this.time.delayedCall(2300, () => { const t = txt(this, 180, 262, L.fine, 10, '#f4d03f'); C.add(t); this.tweens.add({ targets: t, y: 236, duration: 380, ease: 'Back.out' }); });
    // se hai vinto: gli occhiali da sole passano ad Aurelio
    if (win) this.time.delayedCall(3600, () => {
      const gl = this.add.image(ant.x, ant.y - 30, tier >= 2 ? 'ul_occhiali_oro' : 'ul_occhiali_aur').setScale(3); C.add(gl);
      this.tweens.add({ targets: gl, x: aur.x, y: aur.y - 12, duration: 550, ease: 'Sine.inOut', onComplete: () => { this.sparkle(C, aur.x + 14, aur.y - 20); sfx.boost(); } });
    });
    // 8 su 8: Antonio abbraccia Aurelio
    if (tier === 3) this.time.delayedCall(4400, () => {
      this.tweens.add({ targets: ant, x: aur.x + 26, duration: 400, ease: 'Sine.out', onComplete: () => {
        this.tweens.add({ targets: [ant, aur], scaleX: 3.3, scaleY: 2.8, duration: 160, yoyo: true, repeat: 2 });
        const t = txt(this, (aur.x + ant.x) / 2, aur.y - 66, L.abbraccio, 9, '#ff9ecb'); C.add(t);
        this.tweens.add({ targets: t, y: t.y - 14, duration: 400, ease: 'Back.out' }); sfx.win();
      } });
    });
    this.time.delayedCall(tier === 3 ? 6600 : win ? 5300 : 4200, () => { this.musicOff(); this.result(); });
  }

  // ================= RIEPILOGO =================
  result() {
    const saved = ITEMS.length - this.lost.length;
    const tier = this.tier(), win = tier > 0;
    this.phase = 'result'; this.canLeave = false; this.win_ = win; this.tier_ = tier;
    const g = this.add.container(0, 0).setDepth(50);
    g.add(this.add.rectangle(W / 2, H / 2, W - 24, 330, 0x1a1423, 0.96).setStrokeStyle(3, win ? 0x3a8a3a : 0xc0392b));
    let y = H / 2 - 146;
    g.add(txt(this, W / 2, y, 'OPERAZIONE UNIQLO', 10, '#f4d03f')); y += 20;
    g.add(txt(this, W / 2, y, tier === 3 ? 'MISSIONE PERFETTA' : win ? 'MISSIONE COMPLETATA' : 'SHOPPING DIMEZZATO', 9, win ? '#8bd650' : '#ff6b5b')); y += 30;
    const rows = [
      ['SHOPPING DI ANTONIO: ' + (win ? 'SALVATO' : 'A META\''), '#ffffff'],
      ['ACQUISTI SALVATI: ' + saved + '/' + ITEMS.length, '#ffffff'],
      ['LIVELLO CENTRO SOCIALE: 0%', '#ffffff'],
      ['SVOLTE A SINISTRA: 0', '#ffffff'],
      ['AIRPODS DI LOLLO: 0', '#ff6b5b']
    ];
    for (const [s, c] of rows) { g.add(txt(this, W / 2, y, s, 7, c)); y += 18; }
    y += 14;
    const head = this.add.image(W / 2, y + 20, 'aurelio_testa').setScale(3); g.add(head);
    if (win) {
      const gl = this.add.image(W / 2, y + 20 + 4, tier >= 2 ? 'ul_occhiali_oro' : 'ul_occhiali_aur').setScale(3); g.add(gl);
      y += 50;
      const msg = tier === 3 ? "OCCHIALI D'ORO\nE ANTONIO TI ABBRACCIA!" : tier === 2 ? "ANTONIO TI REGALA\nGLI OCCHIALI D'ORO!"
        : this.lost.includes('occhiali') ? 'ANTONIO TI COMPRA\nGLI OCCHIALI DA SOLE!' : 'ANTONIO TI REGALA\nI SUOI OCCHIALI DA SOLE!';
      g.add(txt(this, W / 2, y, msg, 7, '#f4d03f')); y += 24;
      if (!this.standalone) g.add(txt(this, W / 2, y, '+' + U.tierPoints[tier - 1] + ' PUNTI', 8, '#8bd650'));
      y += 16;
    } else {
      y += 50;
      g.add(txt(this, W / 2, y, 'NIENTE OCCHIALI DA SOLE', 7, '#c8b49a')); y += 40;
    }
    // il prossimo traguardo, per rigiocarlo meglio
    if (tier < 3) g.add(txt(this, W / 2, y, (tier === 2 ? 'CON 8/8: SORPRESA' : tier === 1 ? "CON " + U.tiers[1] + "/8: OCCHIALI D'ORO" : 'CON ' + U.tiers[0] + '/8: OCCHIALI DA SOLE'), 7, '#bfe3f0'));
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
    this.scene.resume('Level', { mini: 'uniqlo', win: this.win_, tier: this.tier_ });
  }
}
