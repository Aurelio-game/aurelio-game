// Mini-gioco di Sergio, FASE 2: IL SAGGIO (ci si arriva solo vincendo "Solo sette")
// Transizione: la sera, nella solita stanza di Aurelio, entra Javier: "AURELIO, IL SAGGIO!".
// Dalla finestra si vede Carlos, l'aquila, vestito elegante.
// Sfida ritmica sul palco: Ludo balla la sua coreografia, Sergio segue la sequenza da solo,
// il giocatore controlla solo Aurelio con 4 pulsanti colorati (un segnale per mossa scende verso la linea).
//   0 SCIMMIONE (nota lunga: Aurelio attraversa il palco e torna)   1 SPINTA (tocco)
//   2 SALTO (tocco: salto della foto + arcobaleno sopra la testa)                                       3 QUADRATO (nota lunga: box step)
import { W, H, txt } from '../util.js';
import { sfx } from '../sfx.js';
import { SAGGIO as C, SOLODIECI } from '../data/characters.js';

const OUT = 0x1a1423;
const SKIN = 0xeab38b;
const HS = 2;                                   // scala delle teste

// --- palco ---
const BACK_GY = 196;                            // piedi di Ludo e Sergio (fila dietro)
const FRONT_GY = 244;                           // piedi di Aurelio (fila davanti: passa davanti agli altri)
const LUDO_X = 135, SERGIO_X = 222;
const A_HOME = 48, A_FAR = 222;                 // Scimmione: da sinistra a destra e ritorno
// --- corsie e pulsanti ---
const HWY_TOP = 258, HIT_Y = 400;
const LANE_W = 66, BTN_W = 62, BTN_Y = 439, BTN_H = 60;
const LANE_X = [0, 1, 2, 3].map(i => 3 + i * LANE_W + BTN_W / 2);
const SPD = (HIT_Y - HWY_TOP) / C.leadMs;       // px al ms
const LANE_COL = [0x8a5a2a, 0x3a82c0, 0x3a8a3a, 0xc0392b];
const LANE_HI = [0xc08a4a, 0x6ab0e8, 0x6cc46c, 0xe86a5a];
const LANE_CSS = ['#e0a868', '#6ab0e8', '#8bd650', '#ff8a7a'];
const BTN_LBL = ['SCIMMIONE', 'SPINTA', 'SALTO', 'QUADRATO'];
const RAINBOW = [0xe23b2e, 0xf08a24, 0xf4d03f, 0x8bd650, 0x3a82c0, 0x8a4ac0];
const KEYS = { LEFT: 0, DOWN: 1, UP: 2, RIGHT: 3, D: 0, F: 1, J: 2, K: 3 };

// --- musica originale (120 BPM, crome da 250 ms): note MIDI, 0 = pausa ---
const MEL = [
  72, 0, 72, 74, 76, 0, 74, 72,   71, 0, 67, 0, 71, 72, 74, 0,
  69, 0, 72, 0, 76, 0, 74, 72,    72, 0, 69, 0, 65, 67, 69, 0,
  76, 0, 76, 77, 79, 0, 77, 76,   74, 0, 71, 0, 74, 76, 77, 0,
  76, 74, 72, 74, 76, 0, 72, 0,   74, 0, 72, 0, 71, 0, 67, 0
];
const BASS = [48, 43, 45, 41, 48, 43, 45, 43];   // una per battuta (C G Am F ...)

const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const clamp01 = k => Math.max(0, Math.min(1, k));
const P = (x, y) => ({ x, y });
const lp = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) });
const rnd = (a, b) => a + Math.random() * (b - a);

// Braccio/gamba a due segmenti: trova il gomito/ginocchio (piega verso "pref")
function ik(a, b, l1, l2, pref) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
  if (d >= l1 + l2) return lp(a, b, l1 / (l1 + l2));
  const ux = dx / d, uy = dy / d, x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const c1 = { x: a.x + ux * x - uy * h, y: a.y + uy * x + ux * h };
  const c2 = { x: a.x + ux * x + uy * h, y: a.y + uy * x - ux * h };
  const s1 = (c1.x - a.x) * pref.x + (c1.y - a.y) * pref.y, s2 = (c2.x - a.x) * pref.x + (c2.y - a.y) * pref.y;
  return s1 >= s2 ? c1 : c2;
}

// ================= POSE (vista di fronte) =================
// mani: rispetto al centro delle spalle; piedi: x rispetto al personaggio, y = altezza da terra
const pose = (o = {}) => ({ dx: 0, dy: 0, hL: P(-11, 24), hR: P(11, 24), fL: P(-6, 0), fR: P(6, 0), big: 0, ...o });
const POSE = {
  neutral: () => pose(),
  groove: ph => { const b = (1 - Math.cos(ph * Math.PI * 2)) / 2; return pose({ dy: b * 2, hL: P(-12, 22 - b * 2), hR: P(12, 22 - b * 2) }); },
  // scimmione: accucciato, gambe larghe, braccia penzoloni che dondolano
  monkey: ph => { const s = Math.sin(ph * Math.PI * 2), b = Math.abs(s);
    return pose({ dy: 9 + b * 2, hL: P(-12 + s * 6, 27 + b * 2), hR: P(12 + s * 6, 27 - b * 2), fL: P(-13, b * 3 * (s > 0)), fR: P(13, b * 3 * (s < 0)) }); },
  // spinta: le due braccia spinte in avanti (verso il pubblico), mani aperte; niente arcobaleno
  push: k => { const e = ease(clamp01(k / 0.25));
    return pose({ dy: 2 * e, hL: lp(P(-11, 24), P(-17, 8), e), hR: lp(P(11, 24), P(17, 8), e), fL: P(-9, 0), fR: P(8, 0), big: e }); },
  // salto della foto: breve salto, al culmine braccia aperte in alto e gambe divaricate
  jump: k => { const air = Math.sin(clamp01(k) * Math.PI), star = clamp01((air - 0.25) / 0.55);
    const crouch = (k < 0.12 || k > 0.88) ? 5 : 0, up = air * 26;
    return pose({ dy: -up + crouch, hL: lp(P(-11, 20), P(-27, -26), star), hR: lp(P(11, 20), P(27, -30), star),
      fL: P(lerp(-6, -30, star), up + 24 * star), fR: P(lerp(6, 13, star), up + 3 * star) }); },
  // quadrato (box step): 4 passi che disegnano un quadrato a terra. y negativa = piede in avanti (verso il pubblico)
  box: ph => {
    const p = clamp01(ph) * 4, i = Math.min(3, Math.floor(p)), f = ease(p - i);
    const a = BOX[i], b = BOX[i + 1], lift = Math.sin(f * Math.PI) * 5, moveL = a.L.x !== b.L.x || a.L.y !== b.L.y;
    const L = lp(a.L, b.L, f), R = lp(a.R, b.R, f);
    if (moveL) L.y += lift; else R.y += lift;
    const sw = Math.sin(clamp01(ph) * Math.PI * 4);
    return pose({ dx: (L.x + R.x) / 4, dy: 2, hL: P(-14, 12 + sw * 3), hR: P(14, 12 - sw * 3), fL: L, fR: R }); },
  tada: () => pose({ hL: P(-20, -26), hR: P(20, -26), fL: P(-9, 0), fR: P(9, 0) }),
  stumble: k => { const s = Math.sin(k * Math.PI * 6);
    return pose({ dx: s * 2, dy: 4, hL: P(-20, -6 + s * 6), hR: P(20, -6 - s * 6), fL: P(-9, 0), fR: P(4, 2) }); },
  // pose della coreografia di Ludo (una per battuta)
  clap:    () => pose({ hL: P(-3, 4), hR: P(3, 4) }),
  hipL:    () => pose({ dx: -3, hL: P(-14, 21), hR: P(14, 21), fL: P(-8, 0), fR: P(5, 0) }),
  pointUp: () => pose({ hL: P(-14, 21), hR: P(16, -26), fL: P(-7, 0), fR: P(8, 0) }),
  hipR:    () => pose({ dx: 3, hL: P(-14, 21), hR: P(14, 21), fL: P(-5, 0), fR: P(8, 0) }),
  wave:    () => pose({ hL: P(-17, -22), hR: P(17, -18), fL: P(-7, 0), fR: P(7, 0) }),
  tee:     () => pose({ hL: P(-25, 2), hR: P(25, 2), fL: P(-11, 0), fR: P(11, 0) }),
  vogue:   () => pose({ hL: P(-4, -22), hR: P(16, 10), fL: P(-4, 0), fR: P(9, 0) }),
};
// i 4 angoli del quadrato: destro incrocia davanti, sinistro dietro a sinistra, destro dietro a destra, sinistro torna
const BOX = [
  { L: P(-6, 0), R: P(6, 0) }, { L: P(-6, 0), R: P(-3, -6) }, { L: P(-12, 5), R: P(-3, -6) },
  { L: P(-12, 5), R: P(10, 5) }, { L: P(-6, 0), R: P(6, 0) }
];
const LUDO_SEQ = ['clap', 'hipL', 'pointUp', 'hipR', 'wave', 'tee', 'vogue', 'tada'];
function lerpPose(a, b, k) {
  const o = {};
  for (const key of Object.keys(a)) o[key] = typeof a[key] === 'number' ? lerp(a[key], b[key], k) : lp(a[key], b[key], k);
  return o;
}

export class MiniSaggio extends Phaser.Scene {
  constructor() { super('MiniSaggio'); }

  init(data) { this.standalone = !!data?.standalone; this.skipRoom = !!data?.skipRoom; }

  create() {
    // ---------- stato: tutto azzerato a ogni avvio ----------
    this.phase = 'room'; this.canGo = false; this.win_ = false;
    this.t = 0; this.playT = 0; this.frameReal = performance.now();
    this.points = 0; this.maxPoints = 0; this.combo = 0; this.bestCombo = 0;
    this.counts = { perfect: 0, good: 0, miss: 0 };
    this.held = [null, null, null, null];
    this.ptrLane = new Map();
    this.ax = A_HOME; this.aMove = null; this.aReturn = null; this.aStumble = 0; this.rainbowMs = 0;
    this.lFace = null; this.lFaceMs = 0; this.sShake = 0; this.endPose = null; this.sqFade = 0;
    this.mStep = 0; this.musicOn = false; this.counted = -1;
    // sequenza fissa -> note con i tempi in ms (dall'inizio della partita)
    const B = C.beatMs;
    this.notes = C.sequenza.map(([beat, lane, len], i) => {
      const t = (C.countIn + beat) * B, hold = !!len;
      this.maxPoints += hold ? 200 : 100;
      return { i, lane, t, hold, dur: hold ? len * B : 0, end: t + (hold ? len * B : 0), judged: false, done: false, holding: false, img: null };
    });
    this.lastEnd = Math.max(...this.notes.map(n => n.end));
    this.songEnd = (C.countIn + 64) * B;

    this.makeTex();
    this.drawStage();
    this.drawHighway();
    this.drawHud();

    // personaggi (corpo disegnato, testa in pixel art)
    this.gL = this.add.graphics().setDepth(4);
    this.ludoHead = this.add.image(0, 0, 'ludo').setScale(HS).setCrop(0, 0, 16, 15).setOrigin(0.5, 15 / 29).setDepth(4.5);
    this.gS = this.add.graphics().setDepth(4);
    this.sHead = this.add.image(0, 0, 'sergio_testa').setScale(HS).setOrigin(0.5, 1).setDepth(4.5);
    this.gA = this.add.graphics().setDepth(8);
    this.aHead = this.add.image(0, 0, 'aurelio_testa').setScale(HS).setOrigin(0.5, 1).setDepth(9);
    this.gR = this.add.graphics().setDepth(8.5);  // arcobaleno: sopra la testa di Aurelio, tra le mani alzate
    this.gQ = this.add.graphics().setDepth(7);    // quadrato disegnato a terra
    this.gN = this.add.graphics().setDepth(12);   // scie delle note lunghe
    this.bubbles = {};

    // ---------- input: 4 pulsanti (multi-touch), frecce o D F J K su PC ----------
    this.input.on('pointerdown', p => this.down(p));
    this.input.on('pointerup', p => this.up(p));
    this.input.on('pointerupoutside', p => this.up(p));
    this.input.keyboard?.on('keydown', e => {
      if (e.repeat) return;
      const lane = KEYS[(e.key || '').replace('Arrow', '').toUpperCase()];
      if (this.phase !== 'play') { if (e.key === ' ' || lane !== undefined) this.down(null); return; }
      if (lane !== undefined) this.pressLane(lane, 'k' + lane, this.inputT());
    });
    this.input.keyboard?.on('keyup', e => {
      const lane = KEYS[(e.key || '').replace('Arrow', '').toUpperCase()];
      if (lane !== undefined) this.releaseId('k' + lane, this.inputT());
    });
    const releaseAll = () => { for (const id of [...this.held]) if (id !== null) this.releaseId(id, this.playT); this.ptrLane.clear(); };
    const canvas = this.game.canvas;
    const noMenu = e => e.preventDefault();
    this.game.events.on('blur', releaseAll);
    this.game.events.on('hidden', releaseAll);
    canvas.addEventListener('touchcancel', releaseAll);
    canvas.addEventListener('pointercancel', releaseAll);
    canvas.addEventListener('contextmenu', noMenu);
    this.events.once('shutdown', () => {
      this.game.events.off('blur', releaseAll); this.game.events.off('hidden', releaseAll);
      canvas.removeEventListener('touchcancel', releaseAll);
      canvas.removeEventListener('pointercancel', releaseAll);
      canvas.removeEventListener('contextmenu', noMenu);
      this.roomEv?.remove();
    });

    this.render();
    if (this.skipRoom) this.intro(); else this.room();
  }

  // ================= TEXTURE (segnali e icone, pixel art) =================
  makeTex() {
    if (this.textures.exists('sg_note0')) return;
    const ICON = [
      ['..........XX', 'X.........X.', 'XX.......XX.', '.XXX...XXXX.', '.XXXXXXXXXX.', '..XXXXXXXX..', '....XXXX....'],   // banana (scimmione)
      ['.X.X.X...', '.X.X.X.X.', '.X.X.X.X.', '.XXXXXXX.', 'XXXXXXXX.', 'XXXXXXXX.', '.XXXXXXX.', '.XXXXXX..', '..XXXXX..', '..XXXXX..'],   // mano aperta (spinta)
      ['X....XX....X', '.X...XX...X.', '..X......X..', '...XXXXXX...', '....XXXX....', '....XXXX....', 'XXXXX..XX...', '.........X..', '........X...'],   // sagoma del salto (come la foto)
      ['XXXXXXXXX', 'X.......X', 'X.......X', 'X.......X', 'X.......X', 'X.......X', 'X.......X', 'X.......X', 'XXXXXXXXX'] // quadrato
    ];
    const hex = c => '#' + c.toString(16).padStart(6, '0');
    const icon = (c, lane, cx, cy, s) => {
      if (lane === -1) {
        const cols = ['#e23b2e', '#f4d03f', '#6ab0e8'];
        cols.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = s; c.beginPath(); c.arc(cx, cy + 2 * s, (4.5 - i * 1.2) * s, Math.PI, Math.PI * 2); c.stroke(); });
        return;
      }
      const rows = ICON[lane], w = rows[0].length, h = rows.length, ox = Math.round(cx - w * s / 2), oy = Math.round(cy - h * s / 2);
      c.fillStyle = lane === 0 ? '#f4d03f' : '#ffffff';
      rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') c.fillRect(ox + x * s, oy + y * s, s, s); }));
    };
    for (let lane = 0; lane < 4; lane++) {
      for (const hold of [false, true]) {
        const key = 'sg_note' + lane + (hold ? 'h' : ''), S = 32;
        const tx = this.textures.createCanvas(key, S, S), c = tx.getContext();
        const disc = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(S / 2, S / 2, r, 0, Math.PI * 2); c.fill(); };
        disc(15, '#1a1423');
        if (hold) { disc(14, '#ffffff'); disc(12, '#1a1423'); }
        disc(hold ? 11 : 14, hex(LANE_COL[lane]));
        icon(c, lane, S / 2, S / 2, 2);
        tx.refresh();
      }
      const key = 'sg_icon' + lane, S = 30;
      const tx = this.textures.createCanvas(key, S, S), c = tx.getContext();
      icon(c, lane, S / 2, S / 2, 3);
      tx.refresh();
    }
  }

  // ================= PALCO =================
  drawStage() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x2a1f3a).fillRect(0, 0, W, 190);                               // fondale
    for (let x = 0; x < W; x += 18) g.fillStyle(0x30243f).fillRect(x, 24, 9, 166);
    // luci dall'alto
    g.fillStyle(0xfff3c0, 0.07).fillTriangle(LUDO_X - 8, 24, LUDO_X + 8, 24, LUDO_X + 46, 214).fillTriangle(LUDO_X - 8, 24, LUDO_X - 46, 214, LUDO_X + 46, 214);
    g.fillStyle(0xfff3c0, 0.06).fillTriangle(20, 24, 30, 24, A_HOME + 40, 250).fillTriangle(20, 24, A_HOME - 30, 250, A_HOME + 40, 250);
    g.fillStyle(0xfff3c0, 0.06).fillTriangle(244, 24, 254, 24, SERGIO_X + 36, 214).fillTriangle(244, 24, SERGIO_X - 36, 214, SERGIO_X + 36, 214);
    // pavimento in legno
    g.fillStyle(0x9a6a3a).fillRect(0, 186, W, 66);
    for (let y = 192; y < 250; y += 9) g.fillStyle(0x86582e).fillRect(0, y, W, 1);
    for (let i = 0; i < 14; i++) g.fillStyle(0x86582e).fillRect((i * 47) % W, 192 + (i % 6) * 9, 1, 9);
    g.fillStyle(0xfff3c0, 0.12).fillEllipse(LUDO_X, BACK_GY + 2, 70, 12).fillEllipse(SERGIO_X, BACK_GY + 2, 60, 10);
    g.fillStyle(OUT).fillRect(0, 250, W, 3); g.fillStyle(0x5e3a1c).fillRect(0, 253, W, 4);   // bordo del palco
    // sipario ai lati e mantovana in alto
    for (const [x0, dir] of [[0, 1], [W - 26, -1]]) {
      g.fillStyle(0x8a1a2a).fillRect(x0, 24, 26, 166);
      for (let i = 0; i < 4; i++) g.fillStyle(0xa02a3a).fillRect(x0 + 3 + i * 6, 24, 2, 166);
      g.fillStyle(0xd9a520).fillRect(dir > 0 ? x0 + 22 : x0 + 1, 120, 3, 6);   // laccio dorato
    }
    g.fillStyle(0xa02a3a).fillRect(0, 24, W, 14);
    for (let x = 0; x < W; x += 18) g.fillStyle(0xa02a3a).fillCircle(x + 9, 38, 9);
    g.fillStyle(0xd9a520).fillRect(0, 24, W, 2);
    const banner = this.add.graphics().setDepth(1);
    banner.fillStyle(OUT).fillRect(70, 60, 130, 18); banner.fillStyle(0xf4f1ea).fillRect(71, 61, 128, 16);
    txt(this, W / 2, 69, 'SAGGIO DI DANZA', 6, '#8a1a2a').setDepth(2).setStroke('#f4f1ea', 0);
  }

  drawHighway() {
    const g = this.add.graphics().setDepth(10);
    g.fillStyle(0x15101c).fillRect(0, 257, W, H - 257);
    for (let i = 0; i < 4; i++) {
      g.fillStyle(0x221a2c).fillRect(LANE_X[i] - BTN_W / 2, HWY_TOP, BTN_W, HIT_Y - HWY_TOP + 8);
      g.fillStyle(LANE_COL[i], 0.18).fillRect(LANE_X[i] - 1, HWY_TOP, 2, HIT_Y - HWY_TOP);
    }
    // linea del tempo con i bersagli
    g.fillStyle(0xffffff, 0.85).fillRect(0, HIT_Y - 1, W, 2);
    for (let i = 0; i < 4; i++) g.lineStyle(2, LANE_HI[i], 0.9).strokeCircle(LANE_X[i], HIT_Y, 15);
    // pulsanti
    this.btns = []; this.btnLbl = []; this.btnName = [];
    for (let i = 0; i < 4; i++) {
      const b = this.add.rectangle(LANE_X[i], BTN_Y, BTN_W, BTN_H, LANE_COL[i]).setStrokeStyle(3, OUT).setDepth(11);
      this.add.image(LANE_X[i], BTN_Y - 2, 'sg_icon' + i).setScale(1.2).setDepth(13);
      this.btnName.push(txt(this, LANE_X[i], BTN_Y + 21, '', 6, '#ffffff').setDepth(13));   // pulsanti solo con icona: i nomi sono nella spiegazione
      this.btns.push(b);
      this.btnLbl.push(txt(this, LANE_X[i], BTN_Y + 20, '', 7, '#ffffff').setDepth(14));
    }
  }

  drawHud() {
    this.add.rectangle(W / 2, 12, W, 24, OUT, 0.9).setDepth(20);
    txt(this, 52, 12, 'IL SAGGIO', 7, '#f4d03f').setDepth(21);
    txt(this, 128, 12, 'APPLAUSI', 6, '#ff9ecb').setStroke('#1a1423', 2).setDepth(21);
    this.add.rectangle(208, 12, 104, 10, OUT).setStrokeStyle(1, 0x6e6a76).setDepth(21);
    this.applBar = this.add.rectangle(157, 12, 0, 6, 0xf4d03f).setOrigin(0, 0.5).setDepth(22);
    this.add.rectangle(157 + 102 * C.winAt, 12, 2, 10, 0xffffff).setDepth(23);   // minimo per vincere
    this.comboTxt = txt(this, W / 2, HWY_TOP + 14, '', 7, '#ffffff').setDepth(15);
  }

  refreshHud() {
    this.applBar.width = 102 * clamp01(this.points / this.maxPoints);
    this.applBar.fillColor = this.points / this.maxPoints >= C.winAt ? 0x8bd650 : 0xf4d03f;
    this.comboTxt.setText(this.combo >= 3 ? 'SERIE x' + this.combo : '');
  }

  // ================= TRANSIZIONE: LA STANZA DI AURELIO =================
  room() {
    this.phase = 'room'; this.canGo = false;
    const c = this.add.container(0, 0).setDepth(60);
    const g = this.add.graphics();
    g.fillStyle(0x2a2234).fillRect(0, 0, W, H);
    g.fillStyle(0x4a3f5a).fillRect(0, 0, W, 250);                                  // parete
    g.fillStyle(OUT).fillRect(168, 60, 76, 70);                                    // finestra (cielo della sera)
    g.fillStyle(0xf6a35c).fillRect(171, 63, 70, 64); g.fillStyle(0xd9705c).fillRect(171, 103, 70, 24);
    g.fillStyle(0xffd27a).fillCircle(186, 127, 12);
    c.add(g);
    const carlos = this.add.image(212, 96, 'carlos_elegante').setScale(2);          // Carlos, elegantissimo
    c.add(carlos);
    const fr = this.add.graphics();
    fr.fillStyle(OUT).fillRect(204, 63, 3, 64).fillRect(171, 93, 70, 3);           // telaio della finestra (davanti a Carlos)
    fr.fillStyle(0x6a5a7a).fillRect(164, 128, 84, 5);                              // davanzale
    fr.fillStyle(0xffe9a8, 0.10).fillTriangle(171, 127, 241, 127, 120, 330);
    fr.fillStyle(0x6a4a3a).fillRect(0, 250, W, H - 250);                           // pavimento
    fr.fillStyle(OUT).fillRect(28, 236, 220, 70); fr.fillStyle(0x9a6a3a).fillRect(30, 238, 216, 66);  // letto
    fr.fillStyle(0xf4f1ea).fillRect(36, 228, 60, 26);                              // cuscino
    fr.fillStyle(OUT).fillRect(70, 244, 172, 40); fr.fillStyle(0x3d5a8a).fillRect(72, 246, 168, 36);  // coperta
    fr.fillStyle(0x2c4166); for (let x = 80; x < 240; x += 16) fr.fillRect(x, 246, 2, 36);
    c.add(fr);
    // le ali di Carlos sbattono e lui ondeggia davanti alla finestra
    this.tweens.add({ targets: carlos, scaleY: 1.6, duration: 160, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: carlos, y: 90, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const head = this.add.image(68, 236, 'aurelio_testa').setScale(2.5).setAngle(-90); c.add(head);
    c.add(txt(this, W / 2, 40, 'LA SERA...', 9, '#f4d03f'));
    const z = txt(this, 112, 200, '...', 9, '#ffffff'); c.add(z);
    const jav = this.add.image(W + 40, 180, 'javier').setScale(4); c.add(jav);
    this.roomBox = c;
    this.time.delayedCall(600, () => {
      if (this.phase !== 'room') return;
      this.tweens.add({ targets: jav, x: 120, duration: 380, ease: 'Back.out', onComplete: () => {
        if (this.phase !== 'room') return;
        sfx.friend();
        this.cameras.main.shake(160, 0.006);
        z.setText('!').setColor('#f4d03f');
        this.tweens.add({ targets: head, y: 226, duration: 120, yoyo: true });
        c.add(txt(this, W / 2, 330, '"' + C.javierLine + '"', 8, '#ffffff'));
        const go = txt(this, W / 2, 420, 'TOCCA PER CONTINUARE', 7, '#f08a24'); c.add(go);
        this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
        this.canGo = true;
        this.time.delayedCall(3000, () => { if (this.phase === 'room') this.intro(); });   // intermezzo breve
      } });
    });
  }

  // ================= SPIEGAZIONE =================
  intro() {
    this.phase = 'intro'; this.canGo = false;
    this.roomBox?.destroy(); this.roomBox = null;
    const g = this.add.container(0, 0).setDepth(60);
    g.add(this.add.rectangle(W / 2, H / 2, W - 24, 360, OUT, 0.96).setStrokeStyle(3, 0xf4d03f));
    g.add(txt(this, W / 2, 80, 'IL SAGGIO', 13, '#f4d03f'));
    g.add(txt(this, W / 2, 104, 'BALLA CON LUDO E SERGIO', 7, '#ffffff').setStroke('#1a1423', 2));
    g.add(txt(this, W / 2, 130, 'PREMI QUANDO IL SEGNALE\nARRIVA ALLA LINEA', 7, '#bfe3f0').setStroke('#1a1423', 2));
    const how = ['TIENI PREMUTO', 'TOCCA', 'TOCCA', 'TIENI PREMUTO'];
    C.mosse.forEach((m, i) => {
      const y = 170 + i * 42;
      g.add(this.add.image(46, y, 'sg_note' + i + (i === 0 || i === 3 ? 'h' : '')).setScale(1));
      g.add(txt(this, 68, y - 7, m.replace('\n', ' '), 8, LANE_CSS[i], 0).setStroke('#1a1423', 2).setOrigin(0, 0.5));
      g.add(txt(this, 68, y + 9, how[i], 7, i === 0 || i === 3 ? '#f4d03f' : '#ffffff', 0).setStroke('#1a1423', 2).setOrigin(0, 0.5));
    });
    g.add(txt(this, W / 2, 334, 'NOTE LUNGHE: TIENI FINO\nALLA FINE DELLA SCIA', 7, '#f4d03f').setStroke('#1a1423', 2));
    g.add(txt(this, W / 2, 358, 'SERVE ALMENO IL ' + Math.round(C.winAt * 100) + '% DI APPLAUSI', 7, '#ff9ecb').setStroke('#1a1423', 2));
    const go = txt(this, W / 2, 384, 'TOCCA PER PARTIRE', 7, '#f08a24'); g.add(go);
    this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.introBox = g;
    this.time.delayedCall(600, () => { this.canGo = true; });
  }

  startGame() {
    sfx.unlock(); sfx.pick();
    this.introBox.destroy();
    this.phase = 'play'; this.playT = 0; this.mStep = 0; this.musicOn = true;
    this.frameReal = performance.now();
  }

  // ================= INPUT =================
  inputT() { return this.playT + Math.min(50, performance.now() - this.frameReal); }

  down(p) {
    sfx.unlock();
    if (this.phase === 'room') { if (this.canGo) this.intro(); return; }
    if (this.phase === 'intro') { if (this.canGo) this.startGame(); return; }
    if (this.phase === 'result') { if (this.canGo) this.leave(); return; }
    if (this.phase !== 'play' || !p || p.y < HWY_TOP) return;
    const lane = Phaser.Math.Clamp(Math.floor((p.x - 3) / LANE_W), 0, 3);
    this.ptrLane.set(p.id, lane);
    this.pressLane(lane, 'p' + p.id, this.inputT());
  }

  up(p) {
    if (!p) return;
    this.ptrLane.delete(p.id);
    this.releaseId('p' + p.id, this.inputT());
  }

  pressLane(lane, id, t) {
    if (this.phase !== 'play' || this.held[lane] !== null) return;
    this.held[lane] = id;
    this.btns[lane].setFillStyle(LANE_HI[lane]).setScale(1.04);
    let best = null;
    for (const n of this.notes) {
      if (n.lane !== lane || n.judged) continue;
      const d = Math.abs(t - n.t);
      if (d <= C.goodMs && (!best || d < Math.abs(t - best.t))) best = n;
    }
    if (!best) {
      // tocco a vuoto: se non c'è nessun segnale vicino è una "stonatura"
      const near = this.notes.some(n => n.lane === lane && !n.judged && Math.abs(t - n.t) < 320);
      if (!near) {
        this.points = Math.max(0, this.points - C.emptyPenalty); this.combo = 0;
        this.float(LANE_X[lane], HIT_Y - 26, '?', '#c8b49a');
        this.refreshHud();
      }
      return;
    }
    const n = best, perfect = Math.abs(t - n.t) <= C.perfectMs;
    n.judged = true; n.grade = perfect ? 'perfect' : 'good';
    this.counts[n.grade]++;
    this.points += perfect ? 100 : 60;
    this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.float(LANE_X[lane], HIT_Y - 26, perfect ? 'PERFETTO!' : 'BENE', perfect ? '#f4d03f' : '#8bd650');
    this.aReturn = null; this.aStumble = 0;
    if (n.hold) {
      n.holding = true; n.holdId = id;
      this.aMove = { lane, t0: n.t, dur: n.dur, note: n };
    } else {
      n.done = true; n.img?.destroy(); n.img = null;
      this.aMove = { lane, t0: t, dur: 520 };
      if (lane === 2) { this.rainbowMs = 650; sfx.whoosh(); sfx.sparkle(); }   // arcobaleno = salto della foto + arcobaleno
    }
    this.refreshHud();
  }

  releaseId(id, t) {
    const lane = this.held.indexOf(id);
    if (lane < 0) return;
    this.held[lane] = null;
    this.btns[lane].setFillStyle(LANE_COL[lane]).setScale(1);
    this.btnLbl[lane].setText(''); this.btnName[lane].setVisible(true);
    const n = this.notes.find(x => x.holding && x.holdId === id);
    if (!n) return;
    n.holding = false; n.done = true; n.img?.destroy(); n.img = null;
    if (t >= n.end - C.releaseTolMs) { this.holdOk(n); return; }
    // mollato troppo presto: punti in proporzione a quanto ha tenuto
    const frac = clamp01((t - n.t) / n.dur);
    this.points += Math.round(100 * frac); this.combo = 0;
    this.float(LANE_X[lane], HIT_Y - 26, 'MOLLATO!', '#ff6b5b');
    if (n.lane === 0) this.aReturn = { from: this.ax, t0: this.t };
    this.aMove = null;
    this.refreshHud();
  }

  holdOk(n) {
    this.points += 100;
    this.float(LANE_X[n.lane], HIT_Y - 26, 'OK!', '#f4d03f');
    this.btnLbl[n.lane].setText(''); this.btnName[n.lane].setVisible(true);
    if (this.aMove?.note === n) this.aMove = null;
    this.ax = A_HOME;
    this.refreshHud();
  }

  // ================= CICLO =================
  update(time, delta) {
    const dt = Math.min(delta, 50);
    this.t += dt; this.frameReal = performance.now();
    if (this.lFaceMs > 0) { this.lFaceMs -= dt; if (this.lFaceMs <= 0) this.lFace = null; }
    if (this.aStumble > 0) this.aStumble = Math.max(0, this.aStumble - dt);
    if (this.rainbowMs > 0) this.rainbowMs = Math.max(0, this.rainbowMs - dt);
    if (this.sShake > 0) this.sShake = Math.max(0, this.sShake - dt);
    if (this.phase === 'play') {
      this.playT += dt;
      this.bot?.(this);
      this.updateNotes();
      this.music();
      this.countIn();
      if (this.notes.every(n => n.done) && this.playT > this.lastEnd + 900) this.finish();
    }
    this.render();
  }

  updateNotes() {
    const t = this.playT;
    for (const n of this.notes) {
      if (n.done) continue;
      if (n.holding) {
        const left = n.end - t;
        this.btnName[n.lane].setVisible(false);
        this.btnLbl[n.lane].setText(left < 380 ? (Math.floor(t / 90) % 2 ? 'MOLLA!' : '') : 'TIENI!').setColor(left < 380 ? '#ffffff' : '#f4d03f');
        if (t >= n.end) { n.holding = false; n.done = true; n.img?.destroy(); n.img = null; this.holdOk(n); }
        continue;
      }
      if (!n.judged && t > n.t + C.goodMs) {
        n.judged = true; n.done = true; n.grade = 'miss'; this.counts.miss++;
        n.img?.destroy(); n.img = null;
        this.combo = 0;
        this.float(LANE_X[n.lane], HIT_Y - 26, 'MANCATO', '#ff6b5b');
        this.aMove = null; this.aStumble = 450; this.aReturn = this.ax !== A_HOME ? { from: this.ax, t0: this.t } : null;
        this.lFace = 'ludo_sx'; this.lFaceMs = 650;     // Ludo guarda male Aurelio
        sfx.miss();
        this.refreshHud();
      }
    }
  }

  // Ludo conta "5, 6, 7, 8!" prima della prima nota
  countIn() {
    const b = Math.floor(this.playT / C.beatMs);
    if (b < C.countIn && b !== this.counted) {
      this.counted = b;
      this.say('ludo', C.conto[b], C.beatMs - 60);
    }
  }

  // Musica programmata sull'orologio della partita (resta a tempo con i segnali)
  music() {
    const step = C.beatMs / 2, now = sfx.now();
    while (this.musicOn && this.mStep * step < this.playT + 120) {
      const s = this.mStep++, at = s * step;
      if (at > this.songEnd) { this.musicOn = false; break; }
      if (now === null || at < this.playT - 30) continue;
      const when = now + Math.max(0, at - this.playT) / 1000;
      const beat = s % 2 === 0;
      if (s < C.countIn * 2) {                                   // conto: solo bacchette
        if (beat) sfx.noteAt(96, when, 0.04, 'square', 0.03);
        continue;
      }
      const m = s - C.countIn * 2, i = m % MEL.length, bar = Math.floor(i / 8);
      if (MEL[i]) sfx.noteAt(MEL[i], when, step / 1000 * 0.85, 'square', 0.028);
      if (beat) {
        sfx.kickAt(when, 0.11);
        sfx.noteAt(BASS[bar], when, step / 1000 * 0.9, 'triangle', 0.09);
        if (i % 4 === 2) sfx.noiseAt(when, 0.08, 1500, 0.05);  // battito di mani sui tempi deboli
      } else {
        sfx.noiseAt(when, 0.03, 7000, 0.02);                    // charleston
        sfx.noteAt(BASS[bar] + 12, when, step / 1000 * 0.5, 'triangle', 0.04);
      }
    }
  }

  // ================= DISEGNO =================
  render() {
    const t = this.playT, beat = t / C.beatMs, playing = this.phase === 'play';
    // --- Ludo: la sua coreografia, una posa per battuta ---
    let lpz;
    if (this.endPose) lpz = this.endPose.ludo;
    else if (!playing) lpz = POSE.groove((this.t / 1000) % 1);
    else if (beat < C.countIn) lpz = Math.floor(beat * 2) % 2 ? POSE.neutral() : POSE.clap();
    else {
      const b = Math.floor(beat - C.countIn), f = beat - C.countIn - b;
      const prev = POSE[LUDO_SEQ[(b + 7) % 8]](), cur = POSE[LUDO_SEQ[b % 8]]();
      lpz = lerpPose(prev, cur, ease(clamp01(f / 0.35)));
      lpz.dy += Math.sin(f * Math.PI) * -1.5;
    }
    this.drawPuppet(this.gL, this.ludoHead, LUDO_X, BACK_GY, lpz, { shirt: 0x2a2a30, legs: 0x6e6a66, shin: 0x6e6a66, shoe: 0xf4f1ea, hair: 0x3b2417 });
    this.ludoHead.setTexture(this.lFace || (this.endPose?.ludoFace) || 'ludo').setCrop(0, 0, 16, 15);

    // --- Sergio: segue la sequenza da solo (le mosse sul posto) ---
    const spz = this.endPose ? this.endPose.sergio : (playing ? this.autoPose(t) : POSE.groove((this.t / 1000 + 0.5) % 1));
    this.drawPuppet(this.gS, this.sHead, SERGIO_X, BACK_GY, spz, { shirt: 0x2a2a30, legs: 0x4a4a55, shin: SKIN, shoe: 0xf4f1ea });
    if (this.sShake > 0) this.sHead.setFlipX(Math.floor(this.sShake / 90) % 2 === 0); else this.sHead.setFlipX(false);

    // --- Aurelio: lo muove il giocatore ---
    const apz = this.aurelioPose(t);
    this.drawPuppet(this.gA, this.aHead, this.ax, FRONT_GY, apz, { shirt: 0xf4f1ea, sleeves: true, legs: 0x3d5a8a, shin: 0x3d5a8a, shoe: 0x222222 });
    this.gR.clear();
    if (this.rainbowMs > 0) this.drawRainbow(apz);
    if (this.aMove?.lane !== 3 && this.sqFade > 0) { this.sqFade = Math.max(0, this.sqFade - 0.04); this.gQ.setAlpha(this.sqFade); if (!this.sqFade) this.gQ.clear(); }
    else if (this.aMove?.lane === 3) this.gQ.setAlpha(1);

    this.drawNotes();
    for (const [who, b] of Object.entries(this.bubbles)) this.placeBubble(who, b);
  }

  // la mossa che Sergio sta facendo in questo momento
  autoPose(t) {
    for (const n of this.notes) {
      const len = n.hold ? n.dur : 520;
      if (t < n.t - 40 || t > n.t + len) continue;
      const k = (t - n.t) / len;
      if (n.lane === 0) return POSE.monkey(Math.max(0, t - n.t) / C.beatMs / 2);
      if (n.lane === 1) return POSE.push(clamp01(k));
      if (n.lane === 2) return POSE.jump(clamp01(k));
      return POSE.box(clamp01(k));
    }
    return POSE.groove(((t / C.beatMs) % 1 + 1) % 1);
  }

  aurelioPose(t) {
    if (this.endPose) { this.ax = lerp(this.ax, A_HOME, 0.2); return this.endPose.aurelio; }
    if (this.aStumble > 0) {
      if (this.aReturn) this.stepReturn();
      return POSE.stumble(1 - this.aStumble / 450);
    }
    const m = this.aMove;
    if (m) {
      const k = (t - m.t0) / m.dur;
      if (m.lane === 0) {
        // Scimmione: andata e ritorno nella durata della nota lunga
        const p = clamp01(k), tri = p < 0.5 ? p * 2 : 2 - p * 2;
        this.ax = lerp(A_HOME, A_FAR, ease(tri));
        return POSE.monkey(Math.max(0, t - m.t0) / C.beatMs / 2);
      }
      if (m.lane === 3) { this.drawSquare(clamp01(k)); return POSE.box(clamp01(k)); }
      if (k <= 1) return m.lane === 1 ? POSE.push(k) : POSE.jump(k);
      this.aMove = null;
    }
    if (this.aReturn) { this.stepReturn(); return POSE.groove(((this.t / 300) % 1)); }
    return this.phase === 'play' ? POSE.groove(((t / C.beatMs) % 1 + 1) % 1) : POSE.groove((this.t / 1000 + 0.25) % 1);
  }

  // Quadrato: gli spigoli si disegnano a terra sotto Aurelio, uno per passo, poi sfumano
  drawSquare(k) {
    const g = this.gQ; g.clear();
    const x = A_HOME, y = FRONT_GY - 1, w = 16, h = 4;
    const pts = [P(x - w, y - h), P(x + w, y - h), P(x + w, y + h), P(x - w, y + h), P(x - w, y - h)];
    const n = k * 4;
    g.lineStyle(3, 0xffffff, 0.9);
    for (let i = 0; i < 4 && i < n; i++) { const e = lp(pts[i], pts[i + 1], Math.min(1, n - i)); g.lineBetween(pts[i].x, pts[i].y, e.x, e.y); }
    this.sqFade = 1;
  }

  stepReturn() {
    const r = this.aReturn, k = clamp01((this.t - r.t0) / 380);
    this.ax = lerp(r.from, A_HOME, ease(k));
    if (k >= 1) this.aReturn = null;
  }

  drawPuppet(g, head, x, gy, pz, look) {
    g.clear();
    const hip = P(x + pz.dx, gy - 34 + pz.dy), sh = P(hip.x, hip.y - 26);
    const shL = P(sh.x - 9, sh.y), shR = P(sh.x + 9, sh.y), hpL = P(hip.x - 5, hip.y), hpR = P(hip.x + 5, hip.y);
    const hL = P(sh.x + pz.hL.x, sh.y + pz.hL.y), hR = P(sh.x + pz.hR.x, sh.y + pz.hR.y);
    const fL = P(x + pz.dx + pz.fL.x, gy - pz.fL.y), fR = P(x + pz.dx + pz.fR.x, gy - pz.fR.y);
    const eL = ik(shL, hL, 13, 13, P(-1, 0.4)), eR = ik(shR, hR, 13, 13, P(1, 0.4));
    const kL = ik(hpL, fL, 17, 17, P(-1, -0.3)), kR = ik(hpR, fR, 17, 17, P(1, -0.3));
    // ombra
    const air = Math.max(pz.fL.y, pz.fR.y);
    g.fillStyle(OUT, 0.35).fillEllipse(x + pz.dx, gy + 2, Math.max(18, 40 - air), 6);
    if (look.hair) {      // capelli lunghi di Ludo, dietro le spalle
      g.fillStyle(OUT).fillRoundedRect(sh.x - 16, sh.y - 14, 32, 26, 6);
      g.fillStyle(look.hair).fillRoundedRect(sh.x - 15, sh.y - 13, 30, 24, 5);
    }
    const list = [
      [hpL, kL, 7, look.legs], [kL, fL, 6, look.shin], [hpR, kR, 7, look.legs], [kR, fR, 6, look.shin],
      [P(sh.x, sh.y + 3), P(hip.x, hip.y - 1), 16, look.shirt],
      [shL, eL, 6, SKIN], [eL, hL, 5, SKIN], [shR, eR, 6, SKIN], [eR, hR, 5, SKIN]
    ];
    if (look.sleeves) list.push([shL, lp(shL, eL, 0.45), 7, look.shirt], [shR, lp(shR, eR, 0.45), 7, look.shirt]);
    this.limbs(g, list);
    // scarpe e mani (mani più grandi quando spinge verso il pubblico)
    for (const f of [fL, fR]) { g.fillStyle(OUT).fillEllipse(f.x, f.y, 11, 6); g.fillStyle(look.shoe).fillEllipse(f.x, f.y, 9, 4); }
    const hr = 3 + pz.big * 2.2;
    for (const h of [hL, hR]) { g.fillStyle(OUT).fillCircle(h.x, h.y, hr + 1.3); g.fillStyle(SKIN).fillCircle(h.x, h.y, hr); }
    head.setPosition(sh.x, sh.y + 3);
  }

  // arcobaleno tra le braccia di Aurelio (spinta riuscita)
  drawRainbow(pz) {
    const g = this.gR, hip = P(this.ax + pz.dx, FRONT_GY - 34 + pz.dy), sh = P(hip.x, hip.y - 26);
    const hL = P(sh.x + pz.hL.x, sh.y + pz.hL.y), hR = P(sh.x + pz.hR.x, sh.y + pz.hR.y);
    const cx = (hL.x + hR.x) / 2, cy = (hL.y + hR.y) / 2, R = Math.abs(hR.x - hL.x) / 2;
    const a = Math.min(1, this.rainbowMs / 200);
    RAINBOW.forEach((col, i) => {
      const r = R + 2 - i * 3;
      if (r <= 1) return;
      const pts = [];
      for (let k = 0; k <= 16; k++) { const an = Math.PI + Math.PI * k / 16; pts.push(P(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.9)); }
      g.lineStyle(3, col, a).strokePoints(pts);
    });
    if (Math.random() < 0.3) {
      const s = this.add.image(cx + rnd(-R, R), cy - rnd(0, R), 'spark').setTint(RAINBOW[Math.floor(rnd(0, 6))]).setDepth(10);
      this.tweens.add({ targets: s, y: s.y - 10, alpha: 0, duration: 350, onComplete: () => s.destroy() });
    }
  }

  // segnali che scendono verso la linea
  drawNotes() {
    const g = this.gN; g.clear();
    if (this.phase !== 'play' && this.phase !== 'end') return;
    const t = this.playT;
    for (const n of this.notes) {
      if (n.done) continue;
      const y = n.holding ? HIT_Y : HIT_Y - (n.t - t) * SPD;
      if (y < HWY_TOP + 2) continue;
      const x = LANE_X[n.lane];
      if (n.hold) {
        const yEnd = HIT_Y - (n.end - t) * SPD, top = Math.max(HWY_TOP, yEnd);
        if (top < y) {
          g.fillStyle(OUT).fillRect(x - 8, top, 16, y - top);
          g.fillStyle(n.holding ? LANE_HI[n.lane] : LANE_COL[n.lane], 0.9).fillRect(x - 6, top, 12, y - top);
        }
        if (yEnd >= HWY_TOP) {   // fine della nota: qui si lascia il pulsante
          g.fillStyle(OUT).fillRect(x - 17, yEnd - 4, 34, 8);
          g.fillStyle(0xffffff).fillRect(x - 16, yEnd - 3, 32, 6);
        }
      }
      if (!n.img) n.img = this.add.image(x, y, 'sg_note' + n.lane + (n.hold ? 'h' : '')).setDepth(13);
      n.img.setPosition(x, y).setAlpha(clamp01((y - HWY_TOP) / 20)).setScale(n.holding ? 1.12 + Math.sin(this.t / 60) * 0.05 : 1);
    }
  }

  // segmenti spessi con contorno scuro (stesso stile di Solo sette)
  limbs(g, list) {
    for (const [a, b, w] of list) {
      g.lineStyle(w + 3, OUT).lineBetween(a.x, a.y, b.x, b.y);
      g.fillStyle(OUT).fillCircle(a.x, a.y, (w + 3) / 2).fillCircle(b.x, b.y, (w + 3) / 2);
    }
    for (const [a, b, w, c] of list) {
      g.lineStyle(w, c).lineBetween(a.x, a.y, b.x, b.y);
      g.fillStyle(c).fillCircle(a.x, a.y, w / 2).fillCircle(b.x, b.y, w / 2);
    }
  }

  // ================= DIALOGHI E SCRITTE =================
  say(who, line, ms) {
    this.bubbles[who]?.destroy();
    const col = { sergio: '#ffffff', ludo: '#ff9ecb', aurelio: '#f4d03f' }[who] || '#ffffff';
    const t = txt(this, 0, 0, line, 8, col).setDepth(26).setOrigin(0.5, 1);
    this.bubbles[who] = t;
    this.placeBubble(who, t);
    this.time.delayedCall(ms, () => { if (this.bubbles[who] === t) { t.destroy(); delete this.bubbles[who]; } });
  }

  placeBubble(who, t) {
    const x = who === 'ludo' ? LUDO_X : who === 'sergio' ? SERGIO_X - 20 : this.ax + 20;
    const y = who === 'aurelio' ? FRONT_GY - 100 : BACK_GY - 102;
    t.setPosition(Phaser.Math.Clamp(x, t.width / 2 + 4, W - t.width / 2 - 4), Math.max(30 + t.height, y));
  }

  float(x, y, s, col) {
    const f = txt(this, x, y, s, 7, col).setStroke('#1a1423', 2).setDepth(16);
    this.tweens.add({ targets: f, y: y - 18, alpha: 0, delay: 250, duration: 380, onComplete: () => f.destroy() });
  }

  // ================= FINALE =================
  finish() {
    this.phase = 'end'; this.musicOn = false;
    for (const id of [...this.held]) if (id !== null) this.releaseId(id, this.playT);
    for (const n of this.notes) { n.img?.destroy(); n.img = null; }
    this.comboTxt.setText('');
    const acc = this.points / this.maxPoints;
    this.acc = acc; this.win_ = acc >= C.winAt;
    if (this.win_) {
      sfx.win();
      this.endPose = { ludo: POSE.tada(), sergio: POSE.tada(), aurelio: POSE.tada(), ludoFace: 'ludo_occhiolino' };
      for (let i = 0; i < 14; i++) sfx.noise(0.05, rnd(2000, 4000), 0.04, 0.3 + i * rnd(0.06, 0.11));   // applausi
      for (let i = 0; i < 40; i++) {    // coriandoli
        const c = this.add.rectangle(rnd(10, W - 10), rnd(-80, 20), 3, 4, RAINBOW[i % 6]).setDepth(14);
        this.tweens.add({ targets: c, y: rnd(150, 250), angle: rnd(-200, 200), duration: rnd(900, 1600), onComplete: () => c.destroy() });
      }
    } else {
      sfx.over();
      this.endPose = { ludo: POSE.hipL(), sergio: POSE.neutral(), aurelio: POSE.stumble(0.5), ludoFace: 'ludo_triste' };
      this.sShake = 700;
    }
    this.time.delayedCall(2300, () => this.result());
  }

  result() {
    this.phase = 'result'; this.canGo = false;
    for (const b of Object.values(this.bubbles)) b.destroy();
    this.bubbles = {};
    const win = this.win_, ov = this.acc >= C.ovationAt;
    const g = this.add.container(0, 0).setDepth(70);
    g.add(this.add.rectangle(W / 2, H / 2, W - 24, 290, OUT, 0.95).setStrokeStyle(3, win ? 0x3a8a3a : 0xc0392b));
    g.add(txt(this, W / 2, H / 2 - 114, win ? (ov ? 'STANDING\nOVATION!' : 'APPLAUSI!') : 'FISCHI...', 13, win ? '#f4d03f' : '#ff6b5b'));
    g.add(txt(this, W / 2, H / 2 - 74, 'APPLAUSI ' + Math.round(this.acc * 100) + '%', 10, '#ffffff'));
    g.add(txt(this, W / 2, H / 2 - 34, 'PERFETTE  ' + this.counts.perfect + '\nBENE  ' + this.counts.good + '\nMANCATE  ' + this.counts.miss, 8, '#bfe3f0').setStroke('#1a1423', 2));
    g.add(this.add.image(W / 2, H / 2 - 4, win ? 'ludo_occhiolino' : 'ludo_triste').setScale(2.5).setCrop(0, 0, 16, 15).setOrigin(0.5, 0));
    if (win) { if (!this.standalone) g.add(txt(this, W / 2, H / 2 + 62, '+' + SOLODIECI.reward.points + ' PUNTI', 10, '#f4d03f')); }
    else g.add(txt(this, W / 2, H / 2 + 64, this.standalone ? 'LUDO NON È CONTENTA' : 'NEL LIVELLO: DOMS\n(NON PUOI MANGIARE)', 8, '#c8b49a').setStroke('#1a1423', 2));
    const go = txt(this, W / 2, H / 2 + 112, 'TOCCA PER CONTINUARE', 8, '#f08a24'); g.add(go);
    this.tweens.add({ targets: go, alpha: 0.3, duration: 450, yoyo: true, repeat: -1 });
    g.setAlpha(0).setY(30);
    this.tweens.add({ targets: g, alpha: 1, y: 0, duration: 250, ease: 'Back.out' });
    this.time.delayedCall(900, () => { this.canGo = true; });
  }

  leave() {
    if (this.phase === 'left') return;
    this.phase = 'left';
    if (this.standalone) { this.scene.start('Menu'); return; }
    this.scene.stop();
    this.scene.resume('Level', { mini: 'sergio', win: this.win_ });
  }
}
