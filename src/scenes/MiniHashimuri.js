// Mini-gioco di Carlos: L'ASSEDIO DELL'HASHIMURI
// Aurelio prepara l'Hashimuri (vodka, gin, Lemon Soda, Sprite e zucchero a palate) nel pentolone.
// Francesco e Antonio (i Barbari) provano a berlo, Sergio prova a metterci la vodka alla menta:
// basta toccarli per fermarli. A cocktail pronto Carlos lo porta via a Vittoria.
// Modalità: nel livello (3 errori = perso), link di prova (standalone) ed EPILOGO (prima del Finale, non si perde mai).
import { W, H, txt } from '../util.js';
import { sfx } from '../sfx.js';
import { HASHIMURI as C } from '../data/characters.js';

// ---- disposizione della scena ----
const POT = { x: 152, l: 110, r: 194, top: 244, bot: 316 };   // pentolone di vetro sul tavolo
const TABLE_TOP = 318;
const AUR = { x: 76, feet: 334, sc: 3 };                         // Aurelio dietro il tavolo
const FLOOR_FEET = 394;                                          // piedi dei Barbari (in primo piano)
const BAR_TOP = 404, SLOT_W = W / 5;                             // fascia ingredienti (zona del dito)
const DOOR_X = 238, SERGIO_FEET = 304, SERGIO_SC = 2.4;          // Sergio entra dalla porta, dietro al tavolo
const SERGIO_STOP = 212;

// Ingredienti, in ordine (si versa sempre il prossimo che manca)
const INGR = [
  { key: 'vodka', name: 'VODKA', col: 0xeef6fa },
  { key: 'gin', name: 'GIN', col: 0xcdeee2 },
  { key: 'lemon', name: 'LEMON', col: 0xfff07a },
  { key: 'sprite', name: 'SPRITE', col: 0xc8f5a0 },
  { key: 'zucchero', name: 'ZUCCHERO', col: 0xffffff, sugar: true }
];

// Barbari: posizione di casa, dove arrivano al tavolo, punto del bordo del pentolone dove bevono
const BARB = {
  francesco: { home: 30, near: 92, rim: { x: 120, y: 250 }, dir: 1, head: 'francesco', lupo: 'francesco_lupo',
    shirt: 0xf4f1ea, belt: 0x5a5a66, pants: 0x3d5a8a, eyes: [[4, 6], [11, 6]], mouth: [7.5, 13] },
  antonio:   { home: 240, near: 212, rim: { x: 184, y: 250 }, dir: -1, head: 'antonio', lupo: 'antonio_lupo',
    shirt: 0xc8b49a, belt: 0xf4f1ea, pants: 0x3d5a8a, eyes: [[4, 6], [11, 6]], mouth: [7.5, 12] }
};
const HEAD_SC = 3;
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const clamp01 = k => Math.max(0, Math.min(1, k));
const mixCol = (a, b, k) => {
  const ca = Phaser.Display.Color.ValueToColor(a), cb = Phaser.Display.Color.ValueToColor(b);
  return Phaser.Display.Color.GetColor(lerp(ca.r, cb.r, k), lerp(ca.g, cb.g, k), lerp(ca.b, cb.b, k));
};

// Texture disegnate in codice (bottiglie, zucchero, pentolone): servono anche al livello, per il pentolone che cade
export function makeHashimuriTex(scene) {
  if (scene.textures.exists('hb_pot')) return;
  const mk = (key, w, h, draw) => {
    const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
    draw((x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); }); t.refresh();
  };
  const O = '#1a1423';
  // bottiglia: collo stretto, corpo, etichetta
  const bottle = (key, glass, glass2, label, labelTxt) => mk(key, 10, 20, r => {
    r(3, 0, 4, 1, O); r(3, 1, 4, 6, O); r(4, 1, 2, 5, glass2); r(4, 0, 2, 1, '#c0392b');   // tappo e collo
    r(1, 6, 8, 1, O); r(0, 7, 10, 13, O); r(1, 7, 8, 12, glass); r(1, 7, 1, 12, glass2);
    r(1, 11, 8, 5, label); if (labelTxt) r(3, 13, 4, 1, labelTxt);
    r(7, 8, 1, 3, '#ffffff');
  });
  bottle('hb_vodka', '#e6f2f6', '#bcd6de', '#f4f1ea', '#c0392b');
  bottle('hb_gin', '#9fd6c0', '#6fb39a', '#f4f1ea', '#2f4b7c');
  bottle('hb_lemon', '#f4e04a', '#d9b82a', '#3a8a3a', '#f4f1ea');
  bottle('hb_sprite', '#6fcf6a', '#3f9a3a', '#2f4b7c', '#f4d03f');
  bottle('hb_menta', '#3fe08a', '#22a860', '#f4f1ea', '#22a860');
  // sacchetto di zucchero
  mk('hb_zucchero', 14, 18, r => {
    r(2, 0, 10, 2, O); r(3, 1, 8, 1, '#c8b49a');
    r(1, 2, 12, 16, O); r(2, 3, 10, 14, '#f4f1ea'); r(2, 3, 2, 14, '#dcdce6');
    r(4, 7, 6, 5, '#2f8ac0'); r(5, 8, 4, 3, '#ffffff');
  });
  // mano che indica (suggerimento "tocca")
  mk('hb_mano', 11, 14, r => {
    r(3, 0, 4, 9, O); r(4, 1, 2, 8, '#eab38b');                       // indice
    r(0, 6, 11, 8, O); r(1, 7, 9, 6, '#eab38b'); r(1, 12, 9, 1, '#c98c66');
    r(6, 7, 1, 3, O); r(8, 7, 1, 3, O);
  });
  // pentolone (icona per il livello e per la spiegazione): vetro con l'Hashimuri dentro
  mk('hb_pot', 30, 26, r => {
    r(2, 3, 26, 23, O); r(0, 8, 3, 5, O); r(27, 8, 3, 5, O); r(1, 9, 1, 3, '#dff4ff'); r(28, 9, 1, 3, '#dff4ff');
    r(3, 4, 24, 21, '#bfe3f0'); r(3, 10, 24, 15, '#f2ec8a'); r(3, 10, 24, 2, '#fff8c0');
    r(5, 20, 20, 4, '#ffffff'); r(9, 6, 12, 4, '#ffffff'); r(12, 3, 6, 3, '#ffffff');    // montagna di zucchero
    r(5, 12, 1, 9, '#ffffff'); r(2, 2, 26, 2, '#dff4ff');
    r(20, 14, 2, 2, '#ffffff'); r(16, 17, 1, 1, '#ffffff'); r(8, 15, 1, 1, '#ffffff');      // bollicine
  });
}

export class MiniHashimuri extends Phaser.Scene {
  constructor() { super('MiniHashimuri'); }

  init(data) {
    this.standalone = !!data?.standalone;
    this.epilogo = !!data?.epilogo;
  }

  create() {
    makeHashimuriTex(this);
    // ---- stato (tutto azzerato a ogni avvio) ----
    this.phase = 'intro'; this.canStart = false; this.canLeave = false; this.win_ = false;
    this.t = 0; this.playT = 0;
    this.fill = INGR.map(() => 0);        // litri versati (0-1) / zucchero (tocchi / obiettivo)
    this.sugarTaps = 0; this.sugarTarget = C.sugarTaps; this.extraSugar = 0;
    this.mint = 0;                        // quanto è verde (vodka alla menta)
    this.holding = false; this.holdId = null; this.pourMs = 0;
    this.errori = 0; this.lastErr = null; this.caught = 0; this.respinti = 0;
    this.evIdx = 0; this.evs = {}; this.nextEvAt = C.firstAt; this.rush = false;   // evs: attacchi in corso (anche più di uno insieme)
    this.lineIdx = { francesco: 0, antonio: 0, sergio: 0, respinto: 0 };
    this.hinted = { barbari: false, sergio: false }; this.hint = null; this.assaggi = 0;
    this.drops = []; this.bubblesFx = []; this.sugarFx = [];
    this.bubbles = {};
    this.desire = 0.15;
    this.carlos = { a: -Math.PI / 2, x: W / 2, y: 110, flapT: 0, up: true, dive: null, nextDive: C.carlosEvery, override: null, carry: false };
    this.barb = {};
    for (const k of Object.keys(BARB)) this.barb[k] = { x: BARB[k].home, neck: 0, rim: 0, spin: 0, ang: 0, state: 'idle', spurtT: 0, nextSpurt: 2500 + Math.random() * 2000, sad: false, offY: 0 };
    this.serg = { x: W + 30, state: 'off', t: 0, bottle: 0, look: 1 };
    this.aurLine = null;
    // stato del finale (va azzerato: la scena viene riusata a ogni giro)
    this.potGone = false; this.potOff = null; this.drainK = undefined; this.finSt = null; this.finSergio = false; this.vittoImg = null; this.pouring = false;

    this.drawRoom();
    // personaggi
    this.aurelio = this.add.image(AUR.x, AUR.feet, 'aurelio_serio').setOrigin(0.5, 1).setScale(AUR.sc).setDepth(3);
    this.sergioG = this.add.graphics().setDepth(2.5);
    this.sergioHead = this.add.image(0, 0, 'sergio_furbo').setOrigin(0.5, 1).setScale(SERGIO_SC).setDepth(2.6).setVisible(false);
    this.minta = this.add.image(0, 0, 'hb_menta').setScale(2).setDepth(2.7).setVisible(false);
    this.potG = this.add.graphics().setDepth(4);
    this.drawTable();
    this.armG = this.add.graphics().setDepth(4.6);
    this.pourBottle = this.add.image(0, 0, 'hb_vodka').setScale(2).setDepth(4.7).setVisible(false);
    this.sack = this.add.image(POT.x + 6, POT.top - 30, 'hb_zucchero').setScale(2).setDepth(4.7).setVisible(false);
    this.bodyG = {}; this.heads = {};
    for (const k of Object.keys(BARB)) {
      this.bodyG[k] = this.add.graphics().setDepth(7);
      this.heads[k] = this.add.image(0, 0, BARB[k].head).setOrigin(0.5, 1).setScale(HEAD_SC).setDepth(7.5);
    }
    this.carlosImg = this.add.image(W / 2, 110, 'carlos').setScale(2.2).setDepth(9);
    this.fxG = this.add.graphics().setDepth(10);

    // HUD
    this.add.rectangle(W / 2, 12, W, 24, 0x1a1423, 0.8).setDepth(20);
    txt(this, W / 2, 12, "L'ASSEDIO DELL'HASHIMURI", 7, '#f4d03f').setDepth(21);
    this.errG = this.add.graphics().setDepth(21);
    if (!this.epilogo) {
      this.add.rectangle(W / 2, 33, 118, 16, 0x1a1423, 0.75).setDepth(20);
      txt(this, W / 2 - 22, 33, 'ERRORI', 7, '#c8b49a').setDepth(21);
      this.drawErrori();
    }
    this.buildBar();

    // ---- input ----
    this.input.on('pointerdown', p => this.down(p));
    this.input.on('pointerup', p => this.up(p));
    this.input.on('pointerupoutside', p => this.up(p));
    const onBlur = () => this.up();
    this.game.events.on('blur', onBlur);
    this.game.events.on('hidden', onBlur);
    const onCancel = () => this.up();
    window.addEventListener('touchcancel', onCancel);
    this.events.once('shutdown', () => {
      this.game.events.off('blur', onBlur); this.game.events.off('hidden', onBlur);
      window.removeEventListener('touchcancel', onCancel);
    });

    this.intro();
  }

  // ================= STANZA =================
  drawRoom() {
    const g = this.add.graphics().setDepth(0);
    // parete (sera, casa di Aurelio)
    g.fillStyle(0x3a2a44).fillRect(0, 24, W, 270);
    g.fillStyle(0x34263e); for (let x = 0; x < W; x += 18) g.fillRect(x, 24, 9, 270);
    g.fillStyle(0x2a1f33).fillRect(0, 280, W, 14);                       // battiscopa
    // finestra con la luna
    g.fillStyle(0x1a1423).fillRect(18, 62, 70, 84); g.fillStyle(0x1c2a4a).fillRect(22, 66, 62, 76);
    g.fillStyle(0xf4f1ea).fillCircle(66, 86, 9); g.fillStyle(0x1c2a4a).fillCircle(70, 83, 8);
    g.fillStyle(0xdcdce6); [[30, 76], [44, 120], [74, 128], [36, 100]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    g.fillStyle(0x1a1423).fillRect(52, 66, 2, 76).fillRect(22, 102, 62, 2);
    // porta (da qui entra Sergio)
    g.fillStyle(0x1a1423).fillRect(DOOR_X - 24, 168, 48, 126); g.fillStyle(0x5e3a1c).fillRect(DOOR_X - 21, 171, 42, 123);
    g.fillStyle(0x4a2c14).fillRect(DOOR_X - 17, 176, 34, 50).fillRect(DOOR_X - 17, 234, 34, 54);
    g.fillStyle(0xd9a520).fillCircle(DOOR_X - 14, 236, 2);
    // poster "HASHIMURI"
    g.fillStyle(0x1a1423).fillRect(108, 62, 92, 50); g.fillStyle(0x7a1236).fillRect(110, 64, 88, 46);
    txt(this, 154, 80, 'HASHIMURI', 8, '#f4d03f').setDepth(0.5);
    txt(this, 154, 96, 'BAR', 7, '#ff9ecb').setDepth(0.5);
    // pavimento
    g.fillStyle(0x6a4a32).fillRect(0, 294, W, BAR_TOP - 294);
    g.fillStyle(0x5c3e28); for (let y = 300; y < BAR_TOP; y += 14) g.fillRect(0, y, W, 1);
    for (let y = 294, r = 0; y < BAR_TOP; y += 14, r++) for (let x = (r % 2) * 30; x < W; x += 60) g.fillRect(x, y, 1, 14);
    // lucine colorate (ghirlanda)
    this.lights = [];
    for (let i = 0; i < 14; i++) {
      const x = 8 + i * 19, y = 36 + Math.sin(i / 13 * Math.PI) * 14;
      this.lights.push(this.add.circle(x, y, 2.5, [0xf4d03f, 0xff9ecb, 0x8bd650, 0xbfe3f0][i % 4]).setDepth(0.6));
    }
    const wire = this.add.graphics().setDepth(0.55); wire.lineStyle(1, 0x1a1423);
    wire.beginPath(); this.lights.forEach((l, i) => i ? wire.lineTo(l.x, l.y - 2) : wire.moveTo(l.x, l.y - 2)); wire.strokePath();
  }

  drawTable() {
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(0x1a1423).fillRect(58, TABLE_TOP - 2, 186, 12);
    g.fillStyle(0x8a5a36).fillRect(60, TABLE_TOP, 182, 8); g.fillStyle(0xa8724a).fillRect(60, TABLE_TOP, 182, 2);
    g.fillStyle(0x1a1423).fillRect(66, TABLE_TOP + 8, 170, 42);
    g.fillStyle(0x6e4628).fillRect(68, TABLE_TOP + 8, 166, 40);
    g.fillStyle(0x5e3a1c); for (let x = 76; x < 230; x += 22) g.fillRect(x, TABLE_TOP + 10, 1, 36);
    g.fillStyle(0x1a1423).fillRect(70, TABLE_TOP + 48, 8, 26).fillRect(222, TABLE_TOP + 48, 8, 26);
    g.fillStyle(0x5e3a1c).fillRect(72, TABLE_TOP + 48, 4, 24).fillRect(224, TABLE_TOP + 48, 4, 24);
  }

  // ================= FASCIA INGREDIENTI =================
  buildBar() {
    this.add.rectangle(W / 2, (BAR_TOP + H) / 2, W, H - BAR_TOP, 0x1a1423, 0.92).setDepth(15);
    this.slotG = this.add.graphics().setDepth(16);
    this.slotAct = []; this.slotIcons = [];
    INGR.forEach((ing, i) => {
      const cx = SLOT_W * i + SLOT_W / 2;
      this.slotIcons.push(this.add.image(cx, 438, 'hb_' + ing.key).setScale(2).setDepth(17));
      txt(this, cx, 466, ing.name, 7, '#ffffff').setDepth(17);
      this.slotAct.push(txt(this, cx, 412, ing.sugar ? 'TOCCA' : 'TIENI', 7, '#f4d03f').setDepth(17).setVisible(false));
    });
  }

  current() { return this.fill.findIndex(f => f < 1); }   // -1 = tutto pronto

  drawBar() {
    const g = this.slotG; g.clear();
    const cur = this.current(), locked = this.locked();
    INGR.forEach((ing, i) => {
      const x = SLOT_W * i, f = this.fill[i];
      g.fillStyle(0x2a2333).fillRect(x + 2, BAR_TOP + 2, SLOT_W - 4, H - BAR_TOP - 6);
      if (f > 0) g.fillStyle(ing.sugar ? 0xdcdce6 : ing.col, 0.45).fillRect(x + 2, H - 4 - (H - BAR_TOP - 6) * f, SLOT_W - 4, (H - BAR_TOP - 6) * f);
      const isCur = i === cur && this.phase === 'play';
      if (isCur && !locked) {
        const pulse = 0.6 + Math.sin(this.t / 140) * 0.4;
        g.lineStyle(2, 0xf4d03f, pulse).strokeRect(x + 2, BAR_TOP + 2, SLOT_W - 4, H - BAR_TOP - 6);
      }
      if (f >= 1) {   // fatto: spunta verde
        g.lineStyle(3, 0x8bd650).lineBetween(x + SLOT_W - 18, BAR_TOP + 12, x + SLOT_W - 13, BAR_TOP + 17).lineBetween(x + SLOT_W - 13, BAR_TOP + 17, x + SLOT_W - 5, BAR_TOP + 6);
      }
      this.slotAct[i].setVisible(isCur && !locked && Math.floor(this.t / 400) % 2 === 0);
      this.slotIcons[i].setAlpha(locked && this.phase === 'play' ? 0.35 : (f >= 1 ? 0.6 : 1));
      if (locked && this.phase === 'play') g.fillStyle(0x1a1423, 0.5).fillRect(x + 2, BAR_TOP + 2, SLOT_W - 4, H - BAR_TOP - 6);
    });
  }

  // le bottiglie si spengono mentre qualcuno sta attaccando il pentolone: c'è da fare una cosa sola alla volta
  // dal 03/12 sera le bottiglie non si spengono più: con una mano si versa, con l'altra si cacciano gli attacchi
  locked() { return false; }

  // ================= INTRO =================
  intro() {
    const g = this.add.container(0, 0).setDepth(40);
    const cy = H / 2 - 4, hh = this.epilogo ? 344 : 362;
    g.add(this.add.rectangle(W / 2, cy, W - 20, hh, 0x1a1423, 0.95).setStrokeStyle(3, 0xf4d03f));
    let y = cy - hh / 2 + 18;
    if (this.epilogo) { g.add(txt(this, W / 2, y, 'PRIMA DEL GRAN FINALE...', 7, '#bfe3f0')); y += 18; }
    g.add(this.add.image(W / 2 - 30, y + 26, 'carlos_lupo').setScale(2.2));
    g.add(this.add.image(W / 2 + 46, y + 30, 'hb_pot').setScale(1.6));
    y += 62;
    g.add(txt(this, W / 2, y, 'CARLOS', 13, '#f4d03f')); y += 20;
    g.add(txt(this, W / 2, y, '"' + C.lines.carlos.replace('\n', ' ') + '"', 7, '#ffffff').setWordWrapWidth(W - 40)); y += 26;
    const row = (key, label, col, sc = 2) => {
      g.add(this.add.image(42, y, key).setScale(sc));
      g.add(txt(this, 64, y, label, 7, col, 0).setOrigin(0, 0.5));
      y += 30;
    };
    row('hb_vodka', 'TIENI PREMUTO\nSULLA BOTTIGLIA', '#ffffff');
    row('hb_zucchero', 'ZUCCHERO: TOCCA\nTANTE VOLTE', '#ffffff');
    // chi tocca il pentolone va toccato
    g.add(this.add.image(30, y, 'francesco').setScale(1.4)); g.add(this.add.image(52, y, 'antonio').setScale(1.4));
    g.add(txt(this, 70, y, 'TOCCALI SE SI\nAVVICINANO!', 7, '#8bd650', 0).setOrigin(0, 0.5)); y += 30;
    g.add(this.add.image(42, y, 'hb_menta').setScale(1.6));
    const x = this.add.graphics(); x.lineStyle(3, 0xff6b5b).lineBetween(32, y - 12, 52, y + 12).lineBetween(52, y - 12, 32, y + 12); g.add(x);
    g.add(this.add.image(78, y, 'sergio').setScale(1.4));
    g.add(txt(this, 94, y, 'NIENTE VODKA\nALLA MENTA!', 7, '#ff6b5b', 0).setOrigin(0, 0.5)); y += 28;
    g.add(txt(this, W / 2, y, "USA DUE DITA: UNO VERSA,\nL'ALTRO CACCIA!", 7, '#f4d03f')); y += 26;
    if (!this.epilogo) { g.add(txt(this, W / 2, y, '3 ERRORI = PERSO', 7, '#ff9ecb')); y += 18; }
    const go = txt(this, W / 2, y + 4, 'TOCCA PER PARTIRE', 8, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.introBox = g;
    this.time.delayedCall(600, () => { this.canStart = true; });
  }

  startGame() {
    sfx.unlock(); sfx.pick();
    this.introBox.destroy();
    this.phase = 'play'; this.t = 0;
    this.time.delayedCall(500, () => { if (this.phase === 'play') { this.say('carlos', C.lines.carlos, 2200); this.cry(); } });
  }

  // ================= INPUT =================
  down(p) {
    if (this.phase === 'intro') { if (this.canStart) this.startGame(); return; }
    if (this.phase === 'result') { if (this.canLeave) this.leave(); return; }
    if (this.phase !== 'play') return;
    // prima i personaggi che attaccano (area di tocco molto più grande dello sprite): vince il più vicino al dito
    let best = null, bd = Infinity;
    for (const e of Object.values(this.evs)) {
      if (e.done) continue;
      const d = this.hitEvent(e, p.x, p.y);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) { this.repel(best); return; }
    if (p.y < BAR_TOP) return;
    const i = Math.floor(p.x / SLOT_W), cur = this.current();
    if (i !== cur) {   // bottiglia sbagliata: piccolo scossone sul prossimo ingrediente
      if (cur >= 0) this.tweens.add({ targets: this.slotIcons[cur], angle: { from: -15, to: 15 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => this.slotIcons[cur].setAngle(0) });
      return;
    }
    if (INGR[i].sugar) this.sugarTap();
    else { this.holding = true; this.holdId = p.id; }   // si versa finché resta giù QUESTO dito
  }

  // si smette di versare solo quando si alza il dito che teneva la bottiglia (l'altro può toccare gli attacchi)
  up(p) { if (!p || p.id === this.holdId) { this.holding = false; this.holdId = null; } }

  // distanza del tocco da chi attacca (Infinity = mancato)
  hitEvent(e, x, y) {
    if (e.who === 'sergio') {
      if (!['sneak', 'reveal'].includes(e.st)) return Infinity;
      const cy = SERGIO_FEET - 46;
      return Math.abs(x - this.serg.x) < 36 && y > SERGIO_FEET - 98 && y < SERGIO_FEET + 6 ? Math.hypot(x - this.serg.x, y - cy) : Infinity;
    }
    if (!['windup', 'approach', 'stretch'].includes(e.st)) return Infinity;
    const b = this.barb[e.who];
    const hx = this.heads[e.who].x, hy = this.heads[e.who].y - 24;
    const dh = Math.hypot(x - hx, y - hy);
    if (dh < 34) return dh * 0.8;   // la testa (anche col collo allungato) ha la precedenza
    const inBody = Math.abs(x - b.x) < 40 && y > FLOOR_FEET - 100 && y < BAR_TOP;
    return inBody ? Math.hypot(x - b.x, y - (FLOOR_FEET - 50)) : Infinity;
  }

  activeCount() { return Object.values(this.evs).filter(e => !e.done).length; }

  // ================= INGREDIENTI =================
  updatePour(dt) {
    const cur = this.current();
    const pouring = this.holding && !this.locked() && cur >= 0 && !INGR[cur].sugar;
    this.pouring = pouring;
    if (!pouring) return;
    this.fill[cur] = Math.min(1, this.fill[cur] + dt / C.pourMs);
    this.mint = Math.max(0, this.mint - dt / 2600);
    this.pourMs -= dt;
    if (this.pourMs <= 0) { this.pourMs = 240; sfx.sip(); }
    if (Math.random() < dt / 90) this.bubblesFx.push({ x: lerp(POT.l + 8, POT.r - 8, Math.random()), y: POT.bot - 4, v: 20 + Math.random() * 30 });
    if (this.fill[cur] >= 1) {
      this.holding = false;   // bottiglia finita: si passa alla prossima (va ripremuto)
      this.floatTxt(POT.x, POT.top - 14, INGR[cur].name + ' OK!', '#8bd650');
      sfx.coin();
      if (this.current() === 4) this.say('aurelio', 'Y AHORA...\nAZÚCAR.', 1400);
    }
  }

  sugarTap() {
    this.sugarTaps++;
    this.fill[4] = Math.min(1, this.sugarTaps / this.sugarTarget);
    if (this.mint > 0) this.mint = Math.max(0, this.mint - 1 / C.mintSugar);
    sfx.tone([1500 + Math.random() * 500, 900], 0.03, 'square', 0.03);
    this.tweens.killTweensOf(this.sack);
    this.sack.setAngle(150);
    this.tweens.add({ targets: this.sack, angle: 120, duration: 90, yoyo: true });
    for (let i = 0; i < 6; i++) this.sugarFx.push({ x: POT.x - 4 + (Math.random() - 0.5) * 14, y: POT.top - 18, vx: (Math.random() - 0.5) * 40, vy: 40 + Math.random() * 60 });
    if (this.fill[4] >= 1) { this.floatTxt(POT.x, POT.top - 14, 'ZUCCHERO OK!', '#8bd650'); sfx.coin(); }
    else if (this.sugarTaps % 5 === 0) this.floatTxt(POT.x + 34, POT.top - 6, ['DI PIÙ!', 'ANCORA!', 'MÁS!'][Math.floor(this.sugarTaps / 5) % 3], '#ffffff');
  }

  progress() { return (this.fill[0] + this.fill[1] + this.fill[2] + this.fill[3] + this.fill[4]) / 5; }

  // ================= EVENTI A COPIONE =================
  updateEvents(dt) {
    const allDone = this.current() < 0;
    if (allDone && this.evIdx < C.events.length && !this.rush) {
      this.rush = true; this.nextEvAt = Math.min(this.nextEvAt, this.t + 600);
      this.floatTxt(W / 2, 200, 'ULTIMO ASSALTO!', '#ff6b5b');
    }
    // Gli attacchi partono a intervalli fissi (dall'inizio del precedente) e si possono sovrapporre,
    // al massimo C.maxTogether insieme e mai lo stesso personaggio due volte.
    if (this.evIdx < C.events.length && this.t >= this.nextEvAt) {
      const who = C.events[this.evIdx];
      if (!this.evs[who] && this.activeCount() < C.maxTogether) {
        this.evIdx++;
        this.nextEvAt = this.t + (this.rush ? C.rushGapMs : lerp(C.gapMs, C.gapMinMs, this.evIdx / C.events.length));
        this.startEvent(who);
      }
    }
    for (const [who, e] of Object.entries(this.evs)) {
      e.t += dt;
      if (who === 'sergio') this.updateSergio(e, dt); else this.updateBarbaro(e, dt);
      if (e.done) delete this.evs[who];
    }
    // pronto: tutti gli ingredienti e nessun attacco in corso o in arrivo
    if (allDone && !this.activeCount() && this.evIdx >= C.events.length && this.phase === 'play') this.winSequence();
  }

  startEvent(who) {
    const kind = who === 'sergio' ? 'sergio' : 'barbari';
    let spd = 1 + C.ramp * (this.evIdx - 1);
    const first = !this.hinted[kind];
    if (first) { this.hinted[kind] = true; spd = C.firstSlow; this.nextEvAt = Math.max(this.nextEvAt, this.t + C.hintGapMs); }   // il primo di ogni tipo arriva da solo
    this.evs[who] = { who, st: who === 'sergio' ? 'sneak' : 'windup', t: 0, done: false, spd, born: this.t };
    if (first) this.showHint(who);
    if (who === 'sergio') {
      Object.assign(this.serg, { x: DOOR_X + 4, state: 'sneak', bottle: 0 });
      sfx.tone([330, 0, 294, 0, 330], 0.07, 'triangle', 0.03);   // musichetta furtiva
    } else {
      const L = C.lines[who];
      this.say(who, L[this.lineIdx[who]++ % L.length], 1700);
      sfx.tone([440, 660, 880, 1320], 0.05, 'square', 0.04);
    }
  }

  setEv(e, st) { e.st = st; e.t = 0; }

  updateBarbaro(e, dt) {
    const B = BARB[e.who], b = this.barb[e.who];
    b.spin += dt * 0.05;
    if (e.st === 'windup') {
      b.x = B.home + Math.sin(e.t / 30) * 2;          // gambe a ruota sul posto, tremolio
      if (e.t >= C.windupMs / e.spd) this.setEv(e, 'approach');
    } else if (e.st === 'approach') {
      const k = Math.min(1, e.t / (C.approachMs / e.spd));
      b.x = lerp(B.home, B.near, k * k);
      if (Math.random() < dt / 70) this.dust(b.x - B.dir * 10, FLOOR_FEET - 2);
      if (k >= 1) this.setEv(e, 'stretch');
    } else if (e.st === 'stretch') {
      b.neck = ease(Math.min(1, e.t / 450));            // collo che si allunga fino al bordo del pentolone
      if (e.t >= 450) { this.setEv(e, 'drink'); this.barbaroSip(e.who); }
    } else if (e.st === 'drink') {
      b.neck = 1;
      if (e.t % 260 < dt) sfx.sip();
      if (e.t >= 900) this.setEv(e, 'back');
    } else if (e.st === 'back') {
      const k = Math.min(1, e.t / 800);
      b.neck = 1 - ease(Math.min(1, k * 2));
      b.x = lerp(B.near, B.home, ease(k));
      if (k >= 1) { b.neck = 0; e.done = true; }
    } else if (e.st === 'repelled') {
      const k = Math.min(1, e.t / 700);
      b.neck = Math.max(0, b.neck - dt / 150);
      b.x = lerp(e.fromX, B.home - B.dir * 26, ease(k));
      b.ang = -B.dir * 720 * ease(k);
      b.offY = -Math.sin(k * Math.PI) * 40;
      if (k >= 1) { b.ang = 0; b.offY = 0; this.setEv(e, 'dizzy'); }
    } else if (e.st === 'dizzy') {
      b.x = lerp(B.home - B.dir * 26, B.home, Math.min(1, e.t / 600));
      if (e.t >= 900) { b.x = B.home; e.done = true; }
    }
  }

  updateSergio(e, dt) {
    const s = this.serg;
    if (e.st === 'sneak') {
      const sneak = C.sneakMs / e.spd;
      const k = Math.min(1, e.t / sneak);
      // a scatti: passettino, pausa, sguardo a destra e sinistra
      const step = Math.floor(e.t / 400);
      const inStep = (e.t % 400) / 400;
      s.x = lerp(DOOR_X + 4, SERGIO_STOP, Math.min(1, (step + ease(Math.min(1, inStep * 1.6))) / (sneak / 400)));
      s.look = Math.floor(e.t / 700) % 2 ? 1 : -1;
      if (k >= 1) {
        this.setEv(e, 'reveal'); s.bottle = 1;
        this.say('sergio', C.lines.sergioReveal[0], 1500);
      }
    } else if (e.st === 'reveal') {
      s.look = -1;
      if (e.t >= C.revealMs / e.spd) { this.setEv(e, 'pour'); this.mintIn(); }
    } else if (e.st === 'pour') {
      s.bottle = 2;
      if (e.t >= 900) { this.setEv(e, 'leave'); s.bottle = 0; }
    } else if (e.st === 'leave' || e.st === 'caught') {
      s.look = 1;
      const dur = e.st === 'caught' ? 900 : 1100;
      if (e.t < 16) e.fromX = s.x;
      s.x = lerp(e.fromX ?? s.x, W + 30, Math.min(1, e.t / dur));
      if (e.t >= dur) { s.state = 'off'; e.done = true; }
    }
  }

  // Suggerimento al primo attacco dei Barbari e al primo di Sergio: mano che indica + scritta
  showHint(who) {
    this.hint?.destroy();
    const g = this.add.container(0, 0).setDepth(28);
    const hand = this.add.image(0, 0, 'hb_mano').setScale(2.4);
    const lbl = txt(this, 0, 0, who === 'sergio' ? 'TOCCALO PER\nFERMARLO!' : 'TOCCALO PER\nCACCIARLO!', 8, '#f4d03f');
    g.add([hand, lbl]); g.who = who; g.hand = hand;
    this.hint = g;
  }

  updateHint() {
    const h = this.hint;
    if (!h) return;
    const e = this.evs[h.who];
    if (!e || e.who !== h.who || !['windup', 'approach', 'stretch', 'sneak', 'reveal'].includes(e.st) || this.phase !== 'play') { h.destroy(); this.hint = null; return; }
    // scritta sopra il fumetto della battuta, mano che punta sul personaggio
    let x, y, hy;
    if (h.who === 'sergio') { x = this.serg.x; y = SERGIO_FEET - 132; hy = SERGIO_FEET - 92; }
    else { x = this.heads[h.who].x; y = this.heads[h.who].y - 96; hy = this.heads[h.who].y + 4; }
    const cx = Phaser.Math.Clamp(x, 56, W - 56);
    h.setPosition(cx, Math.max(60, y));
    h.hand.setPosition(x - cx, hy - h.y + Math.abs(Math.sin(this.t / 140)) * 8);
  }

  // tocco su chi attacca
  repel(e) {
    sfx.smash();
    this.cameras.main.shake(90, 0.004);
    if (e.who === 'sergio') {
      this.caught++;
      this.serg.bottle = 0; this.setEv(e, 'caught'); e.fromX = this.serg.x;
      this.say('aurelio', C.lines.sergioStop, 1400);
      this.time.delayedCall(500, () => this.say('sergio', C.lines.sergioCaught, 1300));
      this.floatTxt(this.serg.x, SERGIO_FEET - 100, 'BECCATO!', '#f4d03f');
      return;
    }
    const b = this.barb[e.who];
    e.fromX = b.x; this.setEv(e, 'repelled'); this.respinti++;
    const L = C.lines.respinto;
    this.say('aurelio', L[this.lineIdx.respinto++ % L.length], 1000);
    this.floatTxt(b.x, FLOOR_FEET - 100, 'SBAM!', '#ffffff');
    const fx = this.add.particles(b.x, FLOOR_FEET - 60, 'spark', { speed: { min: 60, max: 150 }, lifespan: 350, quantity: 10, tint: [0xffffff, 0xf4d03f], scale: 2, emitting: false }).setDepth(11);
    fx.explode(12); this.time.delayedCall(400, () => fx.destroy());
  }

  // un Barbaro beve: toglie un po' dell'ultimo litro versato
  barbaroSip(who) {
    let last = -1;
    for (let i = 3; i >= 0; i--) if (this.fill[i] > 0) { last = i; break; }
    if (last >= 0) this.fill[last] = Math.max(0, this.fill[last] - C.sipLoss);
    this.floatTxt(BARB[who].rim.x, BARB[who].rim.y - 20, 'SLURP!', '#ff9ecb');
    this.errore(who);
  }

  // Sergio versa la vodka alla menta: pentolone verde, serve più zucchero
  mintIn() {
    sfx.splash();
    this.mint = 1;
    this.sugarTarget += C.mintSugar; this.extraSugar += C.mintSugar;
    this.fill[4] = Math.min(1, this.sugarTaps / this.sugarTarget);
    this.floatTxt(POT.x, POT.top - 10, 'MENTA!', '#3fe08a');
    this.time.delayedCall(700, () => { if (this.phase === 'play') this.say('aurelio', C.lines.azucar, 1400); });
    this.errore('sergio');
  }

  errore(who) {
    if (this.phase !== 'play') return;
    this.lastErr = who === 'sergio' ? 'sergio' : 'barbari';
    this.cameras.main.shake(140, 0.006); sfx.hit();
    if (this.epilogo) return;   // nell'epilogo non si perde mai
    this.errori++; this.drawErrori();
    if (this.errori >= C.maxErrori) this.time.delayedCall(this.lastErr === 'sergio' ? 600 : 300, () => this.loseSequence());
  }

  drawErrori() {
    const g = this.errG; g.clear();
    for (let i = 0; i < C.maxErrori; i++) {
      const x = W / 2 + 6 + i * 14, y = 33;
      g.fillStyle(0x3a3346).fillRect(x - 5, y - 5, 10, 10);
      if (i < this.errori) g.lineStyle(2, 0xff6b5b).lineBetween(x - 3, y - 3, x + 3, y + 3).lineBetween(x - 3, y + 3, x + 3, y - 3);
    }
  }

  // ================= CICLO =================
  update(time, delta) {
    const dt = Math.min(delta, 50);
    this.t += dt;
    if (this.phase === 'play') {
      this.playT += dt;
      this.updatePour(dt);
      this.updateEvents(dt);
      this.desire = this.rush ? 1 : Math.max(this.desire, 0.15 + 0.85 * this.progress());
    }
    this.updateCarlos(dt);
    this.render(dt);
  }

  // ================= DISEGNO =================
  render(dt) {
    const k = this.desire;
    this.lights.forEach((l, i) => l.setAlpha(0.5 + 0.5 * Math.abs(Math.sin(this.t / 300 + i))));
    this.drawPot(dt);
    this.drawPouring();
    this.fxG.clear();
    for (const who of Object.keys(BARB)) this.drawBarbaro(who, k, dt);
    this.drawSergio();
    this.drawCarlosFx(k);
    this.updateDrops(dt);
    this.drawBar();
    this.updateHint();
    for (const [who, b] of Object.entries(this.bubbles)) this.placeBubble(who, b);
  }

  // Pentolone di vetro: si riempie e cambia colore con gli ingredienti
  drawPot(dt) {
    const g = this.potG; g.clear();
    if (this.potGone) return;
    const ox = this.potOff?.x || 0, oy = this.potOff?.y || 0;
    const L = POT.l + ox, R = POT.r + ox, T = POT.top + oy, B = POT.bot + oy;
    const liq = (this.fill[0] + this.fill[1] + this.fill[2] + this.fill[3]) / 4;
    // colore: media degli ingredienti versati, lo zucchero lo schiarisce, la menta lo fa verde
    let tot = 0, r = 0, gg = 0, bb = 0;
    for (let i = 0; i < 4; i++) { const c = Phaser.Display.Color.ValueToColor(INGR[i].col), f = this.fill[i]; r += c.r * f; gg += c.g * f; bb += c.b * f; tot += f; }
    let col = tot ? Phaser.Display.Color.GetColor(r / tot, gg / tot, bb / tot) : 0xeef6fa;
    col = mixCol(col, 0xffffff, this.fill[4] * 0.3);
    col = mixCol(col, 0x3fd17a, Math.min(1, this.mint) * 0.85);
    // vetro (dietro)
    g.fillStyle(0x1a1423).fillRoundedRect(L - 2, T - 2, R - L + 4, B - T + 4, 6);
    g.fillStyle(0xbfe3f0, 0.22).fillRoundedRect(L, T, R - L, B - T, 5);
    // manici
    g.lineStyle(4, 0x1a1423).strokeCircle(L - 3, T + 18, 7).strokeCircle(R + 3, T + 18, 7);
    g.lineStyle(2, 0xdff4ff).strokeCircle(L - 3, T + 18, 7).strokeCircle(R + 3, T + 18, 7);
    // liquido
    const h = (B - T - 8) * liq * 0.92 * (this.drainK ?? 1);
    const wob = this.pouring ? Math.sin(this.t / 70) * 1.5 : 0;
    if (h > 0.5) {
      g.fillStyle(col, 0.9).fillRect(L + 2, B - 3 - h, R - L - 4, h);
      g.fillStyle(0xffffff, 0.45).fillRect(L + 2, B - 3 - h + wob, R - L - 4, 2);
    }
    // zucchero: sul fondo e poi una montagna che esce dal pentolone
    const sug = Math.min(1.6, this.sugarTaps / C.sugarTaps) * (this.drainK ?? 1);
    if (sug > 0) {
      g.fillStyle(0xffffff, 0.9).fillRect(L + 2, B - 3 - Math.min(10, sug * 10), R - L - 4, Math.min(10, sug * 10));
      if (sug > 0.4) {
        const peak = Math.min(T - 26, B - 3 - h - (sug - 0.4) * 70);
        const surf = Math.min(B - 6, B - 3 - h);
        g.fillStyle(0x1a1423).fillTriangle(POT.x + ox - 30, surf + 1, POT.x + ox + 30, surf + 1, POT.x + ox, peak - 2);
        g.fillStyle(0xffffff).fillTriangle(POT.x + ox - 28, surf, POT.x + ox + 28, surf, POT.x + ox, peak);
        g.fillStyle(0xdcdce6).fillTriangle(POT.x + ox + 4, surf, POT.x + ox + 28, surf, POT.x + ox, peak);
      }
    }
    // bollicine
    for (let i = this.bubblesFx.length - 1; i >= 0; i--) {
      const p = this.bubblesFx[i]; p.y -= p.v * dt / 1000;
      if (p.y < B - 3 - h || p.y < T) { this.bubblesFx.splice(i, 1); continue; }
      g.fillStyle(0xffffff, 0.7).fillRect(p.x + ox, p.y + oy, 2, 2);
    }
    // vetro (davanti): bordo e riflesso
    g.lineStyle(2, 0xdff4ff, 0.9).strokeRoundedRect(L, T, R - L, B - T, 5);
    g.fillStyle(0xdff4ff, 0.9).fillRect(L - 3, T - 3, R - L + 6, 4);
    g.fillStyle(0xffffff, 0.5).fillRect(L + 6, T + 8, 3, B - T - 18);
  }

  // Aurelio versa: braccio, bottiglia inclinata, filo di liquido. Lo zucchero cade a pioggia.
  drawPouring() {
    const g = this.armG; g.clear();
    const cur = this.current();
    const showBottle = this.pouring && cur >= 0 && cur < 4;
    this.pourBottle.setVisible(showBottle);
    const sugarOn = this.phase === 'play' && cur === 4 && !this.locked();
    this.sack.setVisible(sugarOn || this.sugarFx.length > 0);
    const sx = AUR.x + 14, sy = AUR.feet - 50;   // spalla destra di Aurelio
    if (showBottle) {
      this.pourBottle.setTexture('hb_' + INGR[cur].key).setPosition(POT.x - 22, POT.top - 22).setAngle(125 + Math.sin(this.t / 90) * 4);
      g.lineStyle(6, 0x1a1423).lineBetween(sx, sy, POT.x - 30, POT.top - 16);
      g.lineStyle(4, 0xeab38b).lineBetween(sx, sy, POT.x - 30, POT.top - 16);
      const liq = (this.fill[0] + this.fill[1] + this.fill[2] + this.fill[3]) / 4;
      const surf = POT.bot - 3 - (POT.bot - POT.top - 8) * liq * 0.92;
      g.fillStyle(INGR[cur].col, 0.95).fillRect(POT.x - 10 + Math.sin(this.t / 50), POT.top - 14, 3, surf - POT.top + 14);
    } else if (this.sack.visible) {
      g.lineStyle(6, 0x1a1423).lineBetween(sx, sy, this.sack.x - 12, this.sack.y);
      g.lineStyle(4, 0xeab38b).lineBetween(sx, sy, this.sack.x - 12, this.sack.y);
    }
    // pioggia di zucchero
    for (let i = this.sugarFx.length - 1; i >= 0; i--) {
      const p = this.sugarFx[i];
      p.vy += 300 * 0.016; p.x += p.vx * 0.016; p.y += p.vy * 0.016;
      if (p.y > POT.bot - 6) { this.sugarFx.splice(i, 1); continue; }
      g.fillStyle(0xffffff).fillRect(p.x, p.y, 2, 2);
    }
    // Aurelio: serio ed esasperato, si sporge un po' mentre versa
    this.aurelio.setX(AUR.x + (this.pouring ? 3 : 0)).setAngle(this.pouring ? 4 : 0);
  }

  // Barbaro: corpo disegnato, testa sprite, occhi a palla, lingua, bava, gambe a ruota
  drawBarbaro(who, k, dt) {
    const B = BARB[who], b = this.barb[who], g = this.bodyG[who], head = this.heads[who];
    g.clear();
    const e = this.evs[who] || null;
    const st = e ? e.st : (this.finSt?.[who] || 'idle');
    const sc = 3;
    // in attesa: ogni tanto "vuole partire ma resta fermo" (gambe a ruota sul posto)
    if (st === 'idle' && this.phase === 'play' && k > 0.45) {
      b.nextSpurt -= dt;
      if (b.nextSpurt <= 0) { b.spurtT = 500; b.nextSpurt = 3200 - k * 1400 + Math.random() * 1200; }
    }
    b.spurtT = Math.max(0, b.spurtT - dt);
    const wheel = ['windup', 'approach', 'run'].includes(st) || b.spurtT > 0;
    const trem = (st === 'idle' || st === 'windup') ? (Math.random() - 0.5) * (0.5 + k * 2.5) : 0;
    const x = b.x + trem, feet = FLOOR_FEET + (b.offY || 0);
    const legH = 6 * sc, torsoH = 9 * sc, tw = 10 * sc;
    const hip = feet - legH, sh = hip - torsoH;
    const lean = (st === 'idle' ? k * 5 : (wheel ? 8 : 4)) * B.dir;   // attratti dal pentolone
    if (b.sad) {   // finale: seduti per terra, disperati
      g.fillStyle(B.pants).fillRect(x - tw / 2 - 4, feet - 8, tw + 8, 8);
      g.fillStyle(B.shirt).fillRect(x - tw / 2, feet - 8 - torsoH, tw, torsoH);
      g.fillStyle(B.belt).fillRect(x - tw / 2, feet - 12, tw, 4);
      head.setTexture(B.head).setPosition(x, feet - 8 - torsoH + 2).setAngle(Math.sin(this.t / 120) * 4).setFlipX(false);
      if (Math.random() < dt / 120) this.drops.push({ x: x + (Math.random() < 0.5 ? -8 : 8), y: head.y - 26, vx: 0, vy: 30, col: 0x7fc8ff });
      return;
    }
    // gambe
    if (wheel) {
      b.spin += dt * 0.06;
      const cy = feet - legH / 2, rr = legH / 2 + 2;
      g.fillStyle(B.pants, 0.35).fillCircle(x, cy, rr + 3);
      g.lineStyle(3, 0x1a1423).strokeCircle(x, cy, rr);
      g.lineStyle(3, B.pants);
      for (let i = 0; i < 4; i++) {
        const a = b.spin + i * Math.PI / 2;
        g.lineBetween(x, cy, x + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      g.fillStyle(0x222222); for (let i = 0; i < 3; i++) { const a = b.spin * 1.3 + i * 2.1; g.fillRect(x + Math.cos(a) * rr - 2, cy + Math.sin(a) * rr - 2, 5, 4); }
      if (Math.random() < dt / 90) this.dust(x - B.dir * 12, feet - 2);
    } else {
      g.fillStyle(0x1a1423).fillRect(x - 11, hip, 9, legH).fillRect(x + 2, hip, 9, legH);
      g.fillStyle(B.pants).fillRect(x - 10, hip, 7, legH - 4).fillRect(x + 3, hip, 7, legH - 4);
      g.fillStyle(0x222222).fillRect(x - 11, feet - 4, 9, 4).fillRect(x + 2, feet - 4, 9, 4);
    }
    // busto (inclinato verso il pentolone)
    g.fillStyle(0x1a1423).fillRect(x - tw / 2 - 1 + lean / 2, sh - 1, tw + 2, torsoH + 2);
    g.fillStyle(B.shirt).fillRect(x - tw / 2 + lean / 2, sh, tw, torsoH);
    if (who === 'antonio') g.fillStyle(0xf4f1ea).fillRect(x - 4 + lean / 2, sh, 8, torsoH);   // maglietta sotto il cardigan
    g.fillStyle(B.belt).fillRect(x - tw / 2 + lean / 2, hip - 6, tw, 5);                        // felpa legata in vita / cintura
    // braccia: tese verso il pentolone quando corrono o bevono
    const reach = wheel || ['stretch', 'drink'].includes(st);
    const ax = x + lean / 2 + B.dir * (tw / 2), ay = sh + 4;
    const hx = reach ? ax + B.dir * 22 : ax + B.dir * 2 + Math.sin(this.t / 200) * 2, hy = reach ? ay - 6 + Math.sin(this.t / 40) * 3 : ay + 18;
    g.lineStyle(6, 0x1a1423).lineBetween(ax, ay, hx, hy); g.lineStyle(4, 0xeab38b).lineBetween(ax, ay, hx, hy);
    const bx2 = x + lean / 2 - B.dir * (tw / 2);
    g.lineStyle(6, 0x1a1423).lineBetween(bx2, ay, bx2 - B.dir * 3, ay + 18); g.lineStyle(4, 0xeab38b).lineBetween(bx2, ay, bx2 - B.dir * 3, ay + 18);
    // testa (e collo che si allunga fino al pentolone)
    let hxp = x + lean, hyp = sh + 2;
    if (b.neck > 0) {
      const rx = B.rim.x - B.dir * 2 + (this.potOff?.x || 0), ry = B.rim.y + 30;
      const nx = lerp(hxp, rx, b.neck), ny = lerp(hyp, ry, b.neck);
      g.lineStyle(10, 0x1a1423).lineBetween(x + lean / 2, sh + 2, nx, ny);
      g.lineStyle(7, 0xeab38b).lineBetween(x + lean / 2, sh + 2, nx, ny);
      hxp = nx; hyp = ny;
    }
    const lupo = k > 0.3 || st !== 'idle';
    head.setTexture(lupo ? B.lupo : B.head).setPosition(hxp, hyp).setFlipX(false)
      .setAngle((b.ang || 0) + (wheel ? B.dir * 8 : (st === 'idle' ? B.dir * k * 6 : 0)));
    const kk = st === 'idle' ? k : 1;
    this.drawFace(head, B.eyes, B.mouth, kk, B.dir, lupo, st === 'dizzy');
    if (st === 'dizzy' || st === 'repelled') this.stars(head.x, head.y - 50);
  }

  // occhi che escono dalle orbite, lingua fuori, bava (stile cartoni animati)
  // opt.eyeS / opt.popS: occhi più piccoli e meno sporgenti per le teste piccole (Carlos)
  drawFace(img, eyes, mouth, k, dir, lupo, dizzy, opt = {}) {
    const g = this.fxG, sc = img.scaleX;
    const tw = img.width, th = img.height;
    const ang = Phaser.Math.DegToRad(img.angle || 0);
    const P = (px, py) => {
      const lx = (px - tw * img.originX) * sc * (img.flipX ? -1 : 1), ly = (py - th * img.originY) * sc;   // rispetta l'origine dello sprite
      return { x: img.x + lx * Math.cos(ang) - ly * Math.sin(ang), y: img.y + lx * Math.sin(ang) + ly * Math.cos(ang) };
    };
    const boing = k > 0.55 ? Math.max(0, Math.sin(this.t / 160)) * (k - 0.55) * 2 : 0;
    const eyeS = opt.eyeS || 1, popS = opt.popS || 1;
    const r = sc * (0.9 + k * 1.3 + boing * 0.8) * eyeS;
    // Occhi alla Tex Avery: escono dalle orbite ma restano attaccati alla faccia con un "gambo" bianco
    const socks = eyes.map(([ex, ey]) => P(ex + 0.5, ey + 0.5));
    const cx = socks.reduce((a, q) => a + q.x, 0) / socks.length;
    const dist = sc * (0.3 + k * 2.2 + boing * 2.5) * popS;
    const balls = socks.map(q => {
      const side = Math.sign(q.x - cx) * 0.5, n = Math.hypot(side, 1);
      return { x: q.x + side / n * dist, y: q.y - dist / n };
    });
    const sw = Math.max(2, r * 0.9);
    socks.forEach((q, i) => {   // gambi: contorno scuro, poi bianco
      g.lineStyle(sw + 3, 0x1a1423).lineBetween(q.x, q.y, balls[i].x, balls[i].y);
      g.fillStyle(0x1a1423).fillCircle(q.x, q.y, sw / 2 + 1.5);
    });
    socks.forEach((q, i) => {
      g.lineStyle(sw, 0xffffff).lineBetween(q.x, q.y, balls[i].x, balls[i].y);
      g.fillStyle(0xffffff).fillCircle(q.x, q.y, sw / 2);
    });
    balls.forEach(e => { g.fillStyle(0x1a1423).fillCircle(e.x, e.y, r + 1.5); });
    balls.forEach(e => {
      g.fillStyle(0xffffff).fillCircle(e.x, e.y, r);
      if (k > 0.5) g.lineStyle(1, 0xd03050, 0.6).lineBetween(e.x - r * 0.6, e.y + r * 0.2, e.x - r * 0.2, e.y);
      const pa = dizzy ? this.t / 80 : 0;
      g.fillStyle(0x1a1423).fillCircle(e.x + (dizzy ? Math.cos(pa) * r * 0.4 : dir * r * 0.35), e.y + (dizzy ? Math.sin(pa) * r * 0.4 : r * 0.15), Math.max(1.2, r * 0.45));
    });
    if (!lupo) return;
    // lingua che penzola e scodinzola
    const m = P(mouth[0], mouth[1]);
    const len = sc * (1.5 + k * 5) * (1 + Math.sin(this.t / 110) * 0.15);
    const wag = Math.sin(this.t / 90) * sc * k;
    g.fillStyle(0x1a1423).fillRoundedRect(m.x - sc * 1.3 + wag, m.y - 2, sc * 2.6, len + 2, sc);
    g.fillStyle(0xe0607a).fillRoundedRect(m.x - sc + wag, m.y - 1, sc * 2, len, sc * 0.9);
    g.fillStyle(0xb0405a).fillRect(m.x - 0.5 + wag, m.y, 1, len * 0.7);
    // bava
    if (Math.random() < 0.004 * 16 * (0.3 + k * 1.6)) this.drops.push({ x: m.x + wag + (Math.random() - 0.5) * sc * 2, y: m.y + len, vx: (Math.random() - 0.5) * 10, vy: 10 });
  }

  updateDrops(dt) {
    const g = this.fxG;
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy += 420 * dt / 1000; d.x += d.vx * dt / 1000; d.y += d.vy * dt / 1000;
      if (d.y > BAR_TOP - 4 || d.y > H) {   // pozzanghera di bava (sparisce subito)
        this.drops.splice(i, 1); continue;
      }
      g.fillStyle(d.col || 0xbfe3f0, 0.95).fillRect(d.x - 1, d.y - 2, 2, 4);
      g.fillStyle(0xffffff, 0.8).fillRect(d.x - 1, d.y - 2, 1, 1);
    }
  }

  stars(x, y) {
    const g = this.fxG;
    for (let i = 0; i < 3; i++) {
      const a = this.t / 160 + i * 2.1;
      g.fillStyle(0xf4d03f).fillRect(x + Math.cos(a) * 16 - 2, y + Math.sin(a) * 5 - 2, 4, 4);
    }
  }

  dust(x, y) {
    const d = this.add.circle(x, y, 3, 0xc8b49a, 0.8).setDepth(6);
    this.tweens.add({ targets: d, x: x + (Math.random() - 0.5) * 14, y: y - 8, scale: 2.5, alpha: 0, duration: 380, onComplete: () => d.destroy() });
  }

  // Sergio in punta di piedi, con la vodka alla menta dietro la schiena
  drawSergio() {
    const s = this.serg, g = this.sergioG; g.clear();
    const on = s.state !== 'off' && (!!this.evs.sergio || this.finSergio);
    this.sergioHead.setVisible(on); this.minta.setVisible(on && (s.bottle > 0 || this.finSergio || this.evs.sergio?.st === 'sneak'));
    if (!on) return;
    const sc = SERGIO_SC, st = this.finSergio ? 'end' : this.evs.sergio.st;
    const sneaking = st === 'sneak' || st === 'leave' || st === 'caught';
    const tip = sneaking ? Math.abs(Math.sin(this.t / (st === 'caught' ? 50 : 110))) * 4 : 0;   // in punta di piedi
    const x = s.x, feet = SERGIO_FEET - tip;
    const legH = 6 * sc, torsoH = 9 * sc, tw = 11 * sc;
    const hip = feet - legH, sh = hip - torsoH + (sneaking ? 3 : 0);   // un po' ingobbito
    // gambe sottili in punta di piedi
    const ph = Math.sin(this.t / 110);
    g.fillStyle(0x1a1423).fillRect(x - 8, hip, 6, legH).fillRect(x + 2, hip, 6, legH);
    g.fillStyle(0x3a3a46).fillRect(x - 7, hip, 4, legH - 3 - (ph > 0 ? 3 : 0)).fillRect(x + 3, hip, 4, legH - 3 - (ph < 0 ? 3 : 0));
    g.fillStyle(0xf4f1ea).fillRect(x - 9, feet - 3 - (ph > 0 ? 3 : 0), 6, 3).fillRect(x + 2, feet - 3 - (ph < 0 ? 3 : 0), 6, 3);
    // canotta nera e braccia muscolose
    g.fillStyle(0x1a1423).fillRect(x - tw / 2 - 1, sh - 1, tw + 2, torsoH + 2);
    g.fillStyle(0xc98c66).fillRect(x - tw / 2, sh, tw, torsoH);
    g.fillStyle(0x151515).fillRect(x - tw / 2 + 4, sh, tw - 8, torsoH);
    // bottiglia: dietro la schiena, poi in alto, poi inclinata sul pentolone
    if (s.bottle === 0) this.minta.setPosition(x + 16, sh + 16).setAngle(10).setScale(1.6).setDepth(2.4);
    else if (s.bottle === 1) this.minta.setPosition(x - 8, sh - 34 + Math.sin(this.t / 80) * 2).setAngle(-10).setScale(2).setDepth(2.7);
    else this.minta.setPosition(POT.r - 6, POT.top - 16).setAngle(-120).setScale(2).setDepth(4.8);
    if (s.bottle === 2) {
      g.lineStyle(6, 0x1a1423).lineBetween(x - tw / 2, sh + 4, POT.r - 2, POT.top - 20);
      g.lineStyle(4, 0xc98c66).lineBetween(x - tw / 2, sh + 4, POT.r - 2, POT.top - 20);
      this.fxG.fillStyle(0x3fe08a).fillRect(POT.r - 22, POT.top - 12, 3, 40);
    } else if (s.bottle === 1) {
      g.lineStyle(6, 0x1a1423).lineBetween(x - 6, sh + 4, x - 8, sh - 26);
      g.lineStyle(4, 0xc98c66).lineBetween(x - 6, sh + 4, x - 8, sh - 26);
    }
    this.sergioHead.setPosition(x, sh + 3).setFlipX(s.look < 0).setTexture(this.finSergio ? 'sergio' : 'sergio_furbo');
  }

  // Carlos: svolazza intorno, sempre più impaziente; ogni tanto una picchiatina verso il pentolone
  updateCarlos(dt) {
    const c = this.carlos, k = this.desire;
    c.flapT += dt;
    const flapMs = 230 - 160 * k;
    if (c.flapT >= flapMs) { c.flapT = 0; c.up = !c.up; if (c.up && k > 0.5 && Math.random() < 0.4) this.feather(); }
    if (c.override) { c.x = c.override.x; c.y = c.override.y; }
    else if (c.dive) {
      c.dive.t += dt;
      const q = c.dive.t / 1100, d = Math.sin(Math.min(1, q) * Math.PI);
      c.x = lerp(c.dive.x0, POT.x, d * 0.85); c.y = lerp(c.dive.y0, POT.top - 26, d);
      if (q >= 0.5 && !c.dive.sipped) { c.dive.sipped = true; this.carlosSip(); }
      if (q >= 1) c.dive = null;
    } else {
      c.a += dt * (0.0011 + 0.0028 * k);
      c.x = W / 2 + Math.cos(c.a) * (70 + 22 * k) + (Math.random() - 0.5) * k * 3;
      c.y = 122 + Math.sin(c.a * 2) * (22 + 12 * k) + Math.sin(this.t / 90) * 2 * k;
      if (this.phase === 'play') {
        c.nextDive -= dt;
        // ogni tanto scende in picchiata col bicchiere ad assaggiare (mai durante un attacco)
        if (c.nextDive <= 0 && !this.activeCount() && !this.rush && this.t + 1200 < this.nextEvAt) {
          c.nextDive = C.carlosEvery + Math.random() * 1500; c.dive = { t: 0, x0: c.x, y0: c.y, sipped: false };
          this.time.delayedCall(300, () => this.cry());
        }
      }
    }
    const lupo = k > 0.25 || this.phase === 'end';
    this.carlosImg.setTexture((lupo ? 'carlos_lupo' : 'carlos') + (c.up ? '' : '_giu')).setPosition(c.x, c.y)
      .setFlipX(c.flip || false).setAngle(c.dive ? 0 : Math.sin(this.t / 150) * 6 * k);
  }

  // l'assaggio di Carlos: toglie un po' dell'ultimo litro versato (non è un errore)
  carlosSip() {
    let last = -1;
    for (let i = 3; i >= 0; i--) if (this.fill[i] > 0) { last = i; break; }
    if (last < 0 || this.phase !== 'play') return;
    this.fill[last] = Math.max(0, this.fill[last] - C.carlosSip);
    this.assaggi++;
    sfx.sip(); this.time.delayedCall(220, () => sfx.sip());
    this.floatTxt(POT.x, POT.top - 44, 'ASSAGGIO!', '#bfe3f0');
    if (this.assaggi === 1) this.time.delayedCall(500, () => { if (this.phase === 'play') this.say('aurelio', '¡CARLOS!', 1000); });
  }

  drawCarlosFx(k) {
    const c = this.carlos, img = this.carlosImg;
    if (!img.visible) return;
    if (c.dive) {   // bicchierino tra gli artigli: vuoto all'andata, pieno dopo l'assaggio (e lo beve risalendo)
      const g = this.fxG, gx = img.x + 2, gy = img.y + 24;
      const full = c.dive.sipped ? Math.max(0, 1 - (c.dive.t / 1100 - 0.5) * 2.2) : 0;
      g.fillStyle(0x1a1423).fillRect(gx - 5, gy - 8, 10, 11);
      g.fillStyle(0xdff4ff, 0.8).fillRect(gx - 4, gy - 7, 8, 9);
      if (full > 0) g.fillStyle(0xf2ec8a).fillRect(gx - 4, gy + 2 - 9 * full, 8, 9 * full);
    }
    this.drawFace(img, [[11, 4], [15, 4]], [13.5, 8], this.phase === 'end' ? 1 : k, img.x < POT.x ? 1 : -1, k > 0.25 || this.phase === 'end', false, { eyeS: 0.62, popS: 0.75 });
    // zampe da aquila che ruotano a vuoto
    if (k > 0.5 || this.phase === 'end') {
      const g = this.fxG, sp = this.t / 40;
      for (const dx of [-9, 9]) {
        const cx = img.x + dx, cy = img.y + 20;
        g.lineStyle(2, 0xf4d03f);
        for (let i = 0; i < 3; i++) { const a = sp + i * 2.1; g.lineBetween(cx, cy, cx + Math.cos(a) * 6, cy + Math.sin(a) * 6); }
      }
    }
  }

  feather() {
    const f = this.add.rectangle(this.carlos.x + (Math.random() - 0.5) * 40, this.carlos.y, 3, 6, 0x8a4430).setDepth(8.5);
    this.tweens.add({ targets: f, y: f.y + 60, x: f.x + (Math.random() - 0.5) * 30, angle: 200, alpha: 0, duration: 900, onComplete: () => f.destroy() });
  }

  cry() { sfx.tone([1400, 1100, 1600, 1200], 0.05, 'sawtooth', 0.04); }

  // ================= DIALOGHI =================
  say(who, line, ms) {
    this.bubbles[who]?.destroy();
    const t = txt(this, 0, 0, line, 7, who === 'aurelio' ? '#f4d03f' : who === 'carlos' ? '#bfe3f0' : '#ffffff').setDepth(26).setOrigin(0.5, 1);
    this.bubbles[who] = t;
    this.placeBubble(who, t);
    this.time.delayedCall(ms, () => { if (this.bubbles[who] === t) { t.destroy(); delete this.bubbles[who]; } });
  }

  placeBubble(who, t) {
    let x, y;
    if (who === 'aurelio') { x = this.aurelio.x; y = AUR.feet - 84; }
    else if (who === 'carlos') { x = this.carlosImg.x; y = this.carlosImg.y - 26; }
    else if (who === 'sergio') { x = this.serg.x; y = SERGIO_FEET - 92; }
    else if (who === 'vitto') { x = this.vittoImg?.x || W / 2; y = (this.vittoImg?.y || 300) - 70; }
    else { const h = this.heads[who]; x = h.x; y = h.y - 54; }
    t.setPosition(Phaser.Math.Clamp(x, t.width / 2 + 4, W - t.width / 2 - 4), Phaser.Math.Clamp(y, 46 + t.height, BAR_TOP - 4));
  }

  floatTxt(x, y, s, col) {
    const t = txt(this, Phaser.Math.Clamp(x, 60, W - 60), y, s, 8, col).setDepth(27);
    this.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 350, duration: 650, onComplete: () => t.destroy() });
  }

  // ================= FINALE: VINTO =================
  // Carlos al massimo, picchiata, artigli sul pentolone, i Barbari si aggrappano e cadono, via da Vittoria
  winSequence() {
    this.phase = 'end'; this.holding = false; this.win_ = true;
    this.desire = 1; this.finSt = {};
    sfx.boost();
    this.floatTxt(W / 2, 200, "L'HASHIMURI È PRONTO!", '#f4d03f');
    const c = this.carlos;
    c.override = { x: c.x, y: c.y };
    // 1) Carlos sale in alto e si carica (zampe a ruota, occhi fuori)
    this.tweens.add({ targets: c.override, x: W / 2, y: 70, duration: 600, ease: 'Sine.out' });
    this.time.delayedCall(400, () => { this.say('carlos', 'CRAAAAA!', 1100); this.cry(); });
    // 2) i Barbari si preparano (gambe a ruota sul posto)
    this.time.delayedCall(700, () => { this.finSt = { francesco: 'windup', antonio: 'windup' }; });
    // 3) picchiata e artigli sul pentolone
    this.time.delayedCall(1500, () => {
      sfx.whoosh();
      this.tweens.add({ targets: c.override, x: POT.x, y: POT.top - 26, duration: 380, ease: 'Quad.in', onComplete: () => {
        sfx.cin(); this.cameras.main.shake(120, 0.008);
        this.potOff = { x: 0, y: 0 }; c.carry = true;
        // 4) i Barbari corrono, si aggrappano al pentolone...
        this.finSt = { francesco: 'run', antonio: 'run' };
        for (const k of Object.keys(BARB)) this.tweens.add({ targets: this.barb[k], x: BARB[k].near, duration: 450 });
        this.time.delayedCall(450, () => {
          this.finSt = { francesco: 'stretch', antonio: 'stretch' };
          for (const k of Object.keys(BARB)) this.tweens.add({ targets: this.barb[k], neck: 1, duration: 200 });
          this.say('francesco', 'NOOO!', 1200); this.say('antonio', 'MI CONSENTA!', 1200);
          // ...Carlos tira su e loro mollano la presa
          this.tweens.add({ targets: [c.override, this.potOff], y: '-=40', duration: 500, ease: 'Sine.inOut', onComplete: () => {
            this.finSt = { francesco: 'idle', antonio: 'idle' };
            for (const k of Object.keys(BARB)) this.tweens.add({ targets: this.barb[k], neck: 0, x: BARB[k].home, duration: 450, ease: 'Quad.out' });
            sfx.fall();
            // 5) via verso Vittoria
            this.tweens.add({ targets: [c.override, this.potOff], x: '+=190', y: '-=260', duration: 1100, ease: 'Quad.in', onComplete: () => { this.potGone = true; } });
            this.time.delayedCall(1100, () => this.afterTheft());
          } });
        });
      } });
    });
  }

  afterTheft() {
    // 6) i Barbari disperati, Sergio con la sua menta in mano, Aurelio finalmente libero
    for (const k of Object.keys(BARB)) this.barb[k].sad = true;
    this.say('francesco', 'IL MIO\nHASHIMURI...', 1800);
    this.time.delayedCall(500, () => this.say('antonio', 'BRUTTISSIMO\nGESTO', 1600));
    this.time.delayedCall(900, () => {
      this.finSergio = true; this.serg.state = 'end'; this.serg.bottle = 1; this.serg.look = -1;
      this.tweens.add({ targets: this.serg, x: 224, duration: 500 });
      this.time.delayedCall(500, () => this.say('sergio', '...E LA MENTA?', 1500));
    });
    this.time.delayedCall(1900, () => {
      this.aurelio.setTexture('aurelio');
      this.say('aurelio', '¡POR FIN!', 1500);
      sfx.win();
    });
    this.time.delayedCall(3600, () => this.vittoriaScene());
  }

  // 7) Intanto, da Vittoria: Carlos in frac arriva con il pentolone
  vittoriaScene() {
    const g = this.add.container(0, 0).setDepth(30);
    g.add(this.add.rectangle(W / 2, H / 2 - 20, W, 290, 0x1a1423, 0.97));
    const bg = this.add.graphics(); g.add(bg);
    bg.fillStyle(0x2a1f3a).fillRect(10, H / 2 - 150, W - 20, 230);
    bg.fillStyle(0x3a2a54); for (let x = 10; x < W - 10; x += 20) bg.fillRect(x, H / 2 - 150, 10, 170);
    bg.fillStyle(0x5a3a2a).fillRect(10, H / 2 + 20, W - 20, 60);
    g.add(txt(this, W / 2, H / 2 - 134, 'INTANTO, DA VITTORIA...', 8, '#ff9ecb'));
    const v = this.add.image(190, H / 2 + 44, 'vitto').setOrigin(0.5, 1).setScale(3.2); g.add(v);
    this.vittoImg = v;
    const cImg = this.add.image(-40, H / 2 - 100, 'carlos_elegante').setScale(2.4); g.add(cImg);
    const pot = this.add.image(-40, H / 2 - 60, 'hb_pot').setScale(1.4); g.add(pot);
    sfx.whoosh();
    this.tweens.add({ targets: [cImg], x: 92, y: H / 2 - 30, duration: 900, ease: 'Quad.out' });
    this.tweens.add({ targets: [pot], x: 92, y: H / 2 + 10, duration: 900, ease: 'Quad.out' });
    this.tweens.add({ targets: cImg, scaleY: 2.1, duration: 120, yoyo: true, repeat: 6 });
    this.time.delayedCall(1000, () => {
      const t = txt(this, 92, H / 2 - 64, 'HASHIMURI?', 8, '#bfe3f0').setDepth(31); g.add(t);
      for (let i = 0; i < 3; i++) this.time.delayedCall(i * 250, () => {   // cuoricini
        const h = this.add.image(92 + (i - 1) * 14, H / 2 - 40, 'cuore').setScale(1.4).setDepth(31);
        this.tweens.add({ targets: h, y: h.y - 30, alpha: 0, duration: 900, onComplete: () => h.destroy() });
      });
    });
    this.time.delayedCall(1900, () => {
      const t = txt(this, 190, H / 2 - 54, '?!', 12, '#ffffff').setDepth(31); g.add(t);   // Vittoria alza un sopracciglio
      this.tweens.add({ targets: t, scale: 1.3, duration: 150, yoyo: true });
    });
    this.time.delayedCall(3600, () => this.result(true));
  }

  // ================= FINALE: PERSO =================
  loseSequence() {
    if (this.phase !== 'play') return;
    this.phase = 'end'; this.holding = false; this.win_ = false; this.desire = 1;
    for (const e of Object.values(this.evs)) e.done = true;
    this.evs = {}; this.finSt = {}; this.serg.state = this.serg.state === 'off' ? 'off' : 'end';
    for (const k of Object.keys(BARB)) Object.assign(this.barb[k], { ang: 0, offY: 0 });
    sfx.over();
    const c = this.carlos;
    c.override = { x: c.x, y: c.y };
    if (this.lastErr === 'barbari') {
      // i Barbari se lo bevono tutto
      this.floatTxt(W / 2, 200, 'TERZO ERRORE!', '#ff6b5b');
      this.finSt = { francesco: 'run', antonio: 'run' };
      for (const k of Object.keys(BARB)) {
        this.barb[k].neck = 0; this.barb[k].ang = 0; this.barb[k].offY = 0;
        this.tweens.add({ targets: this.barb[k], x: BARB[k].near, duration: 500 });
      }
      this.time.delayedCall(500, () => {
        this.finSt = { francesco: 'drink', antonio: 'drink' };
        for (const k of Object.keys(BARB)) this.tweens.add({ targets: this.barb[k], neck: 1, duration: 250 });
        this.drainK = 1;
        this.tweens.add({ targets: this, drainK: 0, duration: 1600 });
        for (let i = 0; i < 6; i++) this.time.delayedCall(i * 260, () => sfx.sip());
      });
      this.time.delayedCall(2300, () => {
        for (const k of Object.keys(BARB)) this.tweens.add({ targets: this.barb[k], neck: 0, duration: 250 });
        this.finSt = { francesco: 'idle', antonio: 'idle' };
        this.say('francesco', 'BURP!', 1200); this.time.delayedCall(300, () => this.say('antonio', 'STO DA DIO!', 1400));
        this.tweens.add({ targets: c.override, x: POT.x, y: POT.top - 34, duration: 600, ease: 'Quad.in', onComplete: () => { this.say('carlos', 'CRAAA?!', 1500); this.cry(); } });
      });
      this.time.delayedCall(4400, () => this.result(false));
    } else {
      // Hashimuri alla menta: Carlos lo assaggia e diventa verde
      this.floatTxt(W / 2, 200, 'TERZO ERRORE!', '#ff6b5b');
      this.mint = 1;
      this.tweens.add({ targets: c.override, x: POT.x, y: POT.top - 30, duration: 600, ease: 'Quad.in' });
      this.time.delayedCall(700, () => { sfx.sip(); this.say('carlos', 'BLEAH!', 1400); this.carlosImg.setTint(0x6fe08a); this.cry(); });
      this.time.delayedCall(1300, () => {
        this.tweens.add({ targets: c.override, y: POT.top - 60, x: POT.x + 30, duration: 500 });
        this.say('francesco', 'BLEAH!', 1200);
        this.time.delayedCall(300, () => this.say('antonio', 'SGRADEVOLE!', 1300));
        this.finSergio = true; this.serg.state = 'end'; this.serg.bottle = 1; if (this.serg.x > W) this.serg.x = W + 20;
        this.tweens.add({ targets: this.serg, x: 224, duration: 500 });
        this.time.delayedCall(700, () => this.say('sergio', C.lines.sergioCaught, 1600));
      });
      this.time.delayedCall(4200, () => this.result(false));
    }
  }

  // ================= RIEPILOGO =================
  result(win) {
    this.phase = 'result'; this.canLeave = false; this.win_ = win;
    const g = this.add.container(0, 0).setDepth(50);
    g.add(this.add.rectangle(W / 2, H / 2, W - 30, 236, 0x1a1423, 0.96).setStrokeStyle(3, win ? 0x3a8a3a : 0xc0392b));
    if (win) {
      g.add(txt(this, W / 2, H / 2 - 92, 'HASHIMURI\nCONSEGNATO!', 11, '#f4d03f'));
      g.add(this.add.image(W / 2 - 34, H / 2 - 30, 'carlos_elegante').setScale(2));
      g.add(this.add.image(W / 2 + 36, H / 2 - 26, 'hb_pot').setScale(1.4));
      const errs = this.epilogo ? null : this.errori;
      const voto = errs === null ? (this.extraSugar ? 'ZUCCHERO EXTRA' : 'LEGGENDARIO') : errs === 0 ? 'LEGGENDARIO' : errs === 1 ? 'DIABETICO' : 'DOLCE';
      g.add(txt(this, W / 2, H / 2 + 18, 'VOTO: ' + voto, 8, '#ffffff'));
      g.add(txt(this, W / 2, H / 2 + 42, 'RESPINTI: ' + this.respintiCount(), 7, '#bfe3f0'));
      if (!this.standalone && !this.epilogo) g.add(txt(this, W / 2, H / 2 + 62, '+' + C.points + ' PUNTI', 8, '#8bd650'));
    } else {
      const menta = this.lastErr === 'sergio';
      g.add(txt(this, W / 2, H / 2 - 92, menta ? 'HASHIMURI\nALLA MENTA!' : 'I BARBARI SE LO\nSONO BEVUTO!', 10, '#ff6b5b'));
      g.add(this.add.image(W / 2, H / 2 - 30, menta ? 'carlos_lupo' : 'carlos').setScale(2.4).setTint(menta ? 0x6fe08a : 0xffffff));
      g.add(txt(this, W / 2, H / 2 + 22, 'CARLOS È FURIOSO', 8, '#ffffff'));
      g.add(txt(this, W / 2, H / 2 + 46, this.standalone ? 'NIENTE DRINK\nPER NESSUNO' : 'TI RUBERÀ I DRINK\nPER STRADA!', 7, '#c8b49a'));
    }
    const go = txt(this, W / 2, H / 2 + 94, 'TOCCA PER CONTINUARE', 7, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.3, duration: 450, yoyo: true, repeat: -1 });
    g.setAlpha(0).setY(30);
    this.tweens.add({ targets: g, alpha: 1, y: 0, duration: 250, ease: 'Back.out' });
    this.time.delayedCall(900, () => { this.canLeave = true; });
  }

  respintiCount() { return this.caught + (this.respinti || 0); }

  leave() {
    this.phase = 'left';
    if (this.standalone) { this.scene.start('Menu'); return; }
    this.scene.stop();
    this.scene.resume('Level', { mini: 'hashimuri', win: this.win_, epilogo: this.epilogo });
  }
}
