// Mini-gioco di Francesco, FASE 2: IL TORNEO DI BURRACO
// Il mattino dopo il Cheers Francesco sveglia Aurelio: c'è il torneo di burraco.
// Dal 04/12 (v2.29) il TAVOLO È IL CAMPO DI GIOCO: tutto lo schermo è il tavolo visto dall'alto,
// in alto la ragazza e la signora (con il mazzo in mezzo), in basso Aurelio e Francesco.
// Gli oggetti non cadono dal cielo: li LANCIANO i personaggi attraverso il tavolo, così l'occhio
// che segue il taglio vede per forza chi lancia e chi riceve.
//   numero      : la ragazza lo fa scivolare verso Francesco        -> TAGLIA
//   specchietto : la signora lo allunga verso le carte di Aurelio   -> TAGLIA
//   mail        : arriva dal lato verso il telefono di Aurelio       -> TAGLIA
//   pinella/jolly: escono dal mazzo e arrivano nelle vostre carte    -> LASCIA ARRIVARE
//   ticket / certificato: arrivano dal lato verso Aurelio            -> LASCIA ARRIVARE
import { W, H, txt } from '../util.js';
import { sfx } from '../sfx.js';
import { BURRACO as B } from '../data/characters.js';

const TOP = 44;              // sotto l'HUD
const FELT = { y0: 52, y1: 474 };   // panno verde del tavolo
const SC = 2;                // scala degli oggetti
const SCH = 3;               // scala delle teste (più grandi: devono vedersi bene)
const SEAT = {
  ragazza:   { x: 58,  y: 84 },  signora:   { x: 212, y: 84 },
  aurelio:   { x: 72,  y: 442 }, francesco: { x: 198, y: 442 }
};
const DECK = { x: 135, y: 82 };     // mazzo, tra le due avversarie
const THEIR_Y = 128, OUR_Y = 392;   // righe delle carte calate (loro / nostre)
const USEFUL = { pinella: true, jolly: true, ticket: true, certificato: true };
const SUITS = ['cuori', 'quadri', 'picche', 'fiori'];
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

export class MiniBurraco extends Phaser.Scene {
  constructor() { super('MiniBurraco'); }

  init(data) { this.standalone = !!data?.standalone; }

  create() {
    // ---- stato (tutto azzerato a ogni avvio) ----
    this.phase = 'morning'; this.canGo = false;
    this.playT = 0; this.spawnMs = 600;
    this.us = 0; this.them = 0;
    this.combo = 0; this.comboPending = false;
    this.distr = 0; this.awayMs = 0; this.fraPhoneMs = 0;
    this.freeMs = 0; this.ticketStep = 0; this.tickets = 0;
    this.callMs = 0; this.callLineMs = 0; this.bothSaid = false;
    this.blame = { carte: 0, numeri: 0, lavoro: 0 };
    this.objs = []; this.trk = {}; this.trail = []; this.lastWhoosh = 0;
    this.bubbles = {}; this.sigMs = 0; this.winkMs = rnd(4000, 7000); this.wasBehind = false;
    this.discoT = 0; this.win_ = false; this.myPile = 0; this.theirPile = 0; this.srcBusy = {};

    this.makeTex();
    this.drawTable();
    this.drawHud();
    this.trailG = this.add.graphics().setDepth(40);
    this.disco = this.add.rectangle(W / 2, (TOP + H) / 2, W, H - TOP, 0xff00ff, 0)
      .setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
    this.freeLbl = txt(this, W / 2, 236, 'FREE DRINK TIME!', 11, '#f4d03f').setDepth(35).setVisible(false);
    this.callLbl = txt(this, W / 2, 270, 'MALATTIA REVOCATA!', 11, '#ff6b5b').setDepth(35).setVisible(false);

    // ---- input: swipe (anche con due dita) ----
    this.input.on('pointerdown', p => this.down(p));
    this.input.on('pointermove', p => this.move(p));
    this.input.on('pointerup', p => { delete this.trk[p.id]; });
    this.input.on('pointerupoutside', p => { delete this.trk[p.id]; });
    const onBlur = () => { this.trk = {}; };
    this.game.events.on('blur', onBlur);
    this.events.once('shutdown', () => this.game.events.off('blur', onBlur));

    this.morning();
  }

  // ================= TEXTURE DEGLI OGGETTI (disegnate al volo, pixel art) =================
  makeTex() {
    if (this.textures.exists('bu_jolly')) return;
    const OUTL = '#1a1423';
    const mk = (key, w, h, draw) => {
      const t = this.textures.createCanvas(key, w, h), c = t.getContext();
      const r = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
      const bm = (rows, ox, oy, col) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'X') r(ox + x, oy + y, 1, 1, col); }));
      draw(r, bm); t.refresh();
    };
    const SUIT = {
      cuori:  ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'],
      quadri: ['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..'],
      picche: ['..X..', '.XXX.', 'XXXXX', 'XXXXX', '..X..'],
      fiori:  ['.XXX.', '.XXX.', 'XXXXX', 'XXXXX', '..X..']
    };
    const SMALL = { cuori: ['X.X', 'XXX', '.X.'], quadri: ['.X.', 'XXX', '.X.'], picche: ['.X.', 'XXX', 'XXX'], fiori: ['.X.', 'XXX', '.X.'] };
    const DUE = ['XXX', '..X', 'XXX', 'X..', 'XXX'];
    // pinelle: carte bianche con il 2 e il seme
    for (const s of SUITS) {
      const col = s === 'cuori' || s === 'quadri' ? '#d4142a' : '#1a1423';
      mk('bu_pinella_' + s, 13, 18, (r, bm) => {
        r(0, 0, 13, 18, OUTL); r(1, 1, 11, 16, '#f4f1ea'); r(1, 1, 11, 1, '#ffffff');
        bm(DUE, 2, 2, col); bm(SMALL[s], 2, 8, col);
        bm(SUIT[s], 6, 8, col);
        bm(DUE.slice().reverse().map(x => [...x].reverse().join('')), 8, 11, col);
      });
    }
    // jolly: bordo dorato, cappello da giullare
    mk('bu_jolly', 13, 18, (r, bm) => {
      r(0, 0, 13, 18, OUTL); r(1, 1, 11, 16, '#f4d03f'); r(2, 2, 9, 14, '#f4f1ea');
      bm(['X...X', 'XX.XX', 'XXXXX'], 4, 3, '#d4142a'); r(6, 4, 1, 2, '#3a8a3a');
      r(4, 2, 1, 1, '#f4d03f'); r(8, 2, 1, 1, '#f4d03f'); r(6, 3, 1, 1, '#f4d03f');
      r(4, 6, 5, 4, '#eab38b'); r(5, 7, 1, 1, OUTL); r(7, 7, 1, 1, OUTL); r(5, 9, 3, 1, '#d4142a');
      bm(['.X.', 'XXX', '.X.'], 5, 11, '#3d5a8a');
      r(2, 14, 9, 1, '#d4142a');
    });
    // numero di telefono di una ragazza: bigliettino rosa con cuore e bacio di rossetto
    mk('bu_numero', 18, 13, (r, bm) => {
      r(0, 0, 18, 13, OUTL); r(1, 1, 16, 11, '#ffb8d8'); r(1, 1, 16, 1, '#ffd6e8');
      bm(SUIT.cuori, 2, 2, '#d4142a');
      bm(['X.X.XX', '......', 'XX.X.X'], 9, 3, '#7a1236');
      bm(['.XX.XX.', 'XXXXXXX', '.XXXXX.'], 8, 8, '#d03050');
    });
    // mail del lavoro: busta azzurra con il bollino rosso "!"
    mk('bu_mail', 18, 13, (r, bm) => {
      r(0, 0, 18, 13, OUTL); r(1, 1, 16, 11, '#bfe3f0');
      bm(['X..............X', '.XX..........XX.', '...XX......XX...', '.....XX..XX.....', '.......XX.......'], 1, 1, '#2f4b7c');
      r(12, 7, 5, 5, OUTL); r(13, 8, 3, 3, '#d4142a'); r(14, 8, 1, 2, '#ffffff');
    });
    // specchietto della signora: cornice dorata, vetro e manico
    mk('bu_specchietto', 14, 19, (r) => {
      for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
        const d = Math.hypot(x - 6.5, y - 6.5);
        if (d < 7) r(x, y, 1, 1, OUTL);
        if (d < 6) r(x, y, 1, 1, '#d9a520');
        if (d < 4.5) r(x, y, 1, 1, '#9fd3ef');
      }
      r(4, 4, 2, 1, '#ffffff'); r(4, 5, 1, 2, '#ffffff');
      r(5, 13, 4, 6, OUTL); r(6, 13, 2, 5, '#7a4a2e');
    });
    // ticket FREE DRINK: biglietto giallo con il bicchiere da cocktail
    mk('bu_ticket', 18, 11, (r, bm) => {
      r(0, 0, 18, 11, OUTL); r(1, 1, 16, 9, '#f4d03f'); r(1, 1, 16, 1, '#ffe98a');
      r(0, 4, 1, 3, '#1a1423'); r(17, 4, 1, 3, '#1a1423');
      bm(['XXXXX', '.XXX.', '..X..', '..X..', '.XXX.'], 2, 3, '#d03050'); r(3, 3, 1, 1, '#ffffff');
      for (let y = 2; y < 10; y += 2) r(8, y, 1, 1, '#c8a682');
      bm(['XXX.XXX', '.......', 'XX.XXXX'], 10, 3, '#7a4a2e');
    });
    // certificato di malattia: foglio bianco con la croce rossa e il timbro
    mk('bu_certificato', 13, 17, (r, bm) => {
      r(0, 0, 13, 17, OUTL); r(1, 1, 11, 15, '#ffffff');
      bm(['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'], 4, 2, '#d4142a');
      bm(['..X..', '..X..', 'XXXXX', '..X..', '..X..'], 4, 2, '#ffffff');
      for (const y of [9, 11, 13]) r(2, y, y === 13 ? 4 : 9, 1, '#8a8a96');
      r(8, 12, 3, 3, '#3d5a8a'); r(9, 13, 1, 1, '#ffffff');
    });
    // trofeo
    mk('bu_trofeo', 16, 18, (r) => {
      r(1, 0, 14, 9, OUTL); r(2, 1, 12, 7, '#f4d03f'); r(3, 1, 3, 6, '#ffe98a');
      r(0, 2, 2, 4, OUTL); r(14, 2, 2, 4, OUTL);
      r(4, 8, 8, 2, OUTL); r(5, 8, 6, 2, '#d9a520');
      r(6, 10, 4, 4, OUTL); r(7, 10, 2, 4, '#d9a520');
      r(3, 14, 10, 4, OUTL); r(4, 15, 8, 2, '#7a4a2e');
    });
    // dorso delle carte (pile sul tavolo)
    mk('bu_dorso', 7, 10, (r) => { r(0, 0, 7, 10, OUTL); r(1, 1, 5, 8, '#c0392b'); r(2, 2, 3, 6, '#e05a48'); });
  }

  // ================= TAVOLO (tutto lo schermo, visto dall'alto) =================
  drawTable() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x2c2234).fillRect(0, 0, W, H);                       // pavimento del circolo
    for (let y = 0; y < H; y += 24) g.fillStyle(0x32283c).fillRect(0, y, W, 12);
    const t = this.add.graphics().setDepth(1);
    t.fillStyle(0x1a1423).fillRoundedRect(4, FELT.y0 - 6, W - 8, FELT.y1 - FELT.y0 + 12, 14);
    t.fillStyle(0x7a4a2e).fillRoundedRect(5, FELT.y0 - 5, W - 10, FELT.y1 - FELT.y0 + 10, 14);
    t.fillStyle(0x1f6b3a).fillRoundedRect(11, FELT.y0, W - 22, FELT.y1 - FELT.y0, 10);
    t.fillStyle(0x2a7d46); for (let i = 0; i < 160; i++) t.fillRect(14 + Math.random() * (W - 30), FELT.y0 + 3 + Math.random() * (FELT.y1 - FELT.y0 - 6), 2, 1);
    t.lineStyle(1, 0x2a7d46, 0.8).strokeRoundedRect(20, FELT.y0 + 8, W - 40, FELT.y1 - FELT.y0 - 16, 8);
    // mazzo al centro in alto, tra le avversarie
    this.deck = [0, 1, 2].map(i => this.add.image(DECK.x + i, DECK.y - i, 'bu_dorso').setScale(2.2).setDepth(6));
    // personaggi (teste viste dall'alto: in alto loro, in basso noi)
    this.heads = {
      ragazza: this.add.image(SEAT.ragazza.x, SEAT.ragazza.y, 'ragazza').setScale(SCH).setDepth(7),
      signora: this.add.image(SEAT.signora.x, SEAT.signora.y, 'signora').setScale(SCH).setDepth(7),
      aurelio: this.add.image(SEAT.aurelio.x, SEAT.aurelio.y, 'aurelio_testa').setScale(SCH).setDepth(8),
      francesco: this.add.image(SEAT.francesco.x, SEAT.francesco.y, 'francesco').setScale(SCH).setDepth(8)
    };
    this.aurPhone = this.add.image(SEAT.aurelio.x + 30, SEAT.aurelio.y - 6, 'telefono').setScale(SC).setDepth(9).setVisible(false);
    this.aurDrink = this.add.image(SEAT.aurelio.x + 32, SEAT.aurelio.y + 2, 'spritz').setScale(1.5).setDepth(9).setVisible(false);
    this.fraPhone = this.add.image(SEAT.francesco.x - 30, SEAT.francesco.y - 6, 'telefono').setScale(SC).setDepth(9).setVisible(false);
    this.pileG = this.add.container(0, 0).setDepth(5);
  }

  // carta calata sul tavolo (nostra in basso, loro in alto)
  addPile(ours) {
    const n = ours ? this.myPile++ : this.theirPile++;
    const i = n % 24;
    const x = 34 + i * 8.6, y = (ours ? OUR_Y : THEIR_Y) + rnd(-2, 2);
    const c = this.add.image(x, y + (ours ? 20 : -20), 'bu_dorso').setScale(1.6).setAngle(rnd(-8, 8)).setAlpha(0);
    this.pileG.add(c);
    this.tweens.add({ targets: c, y, alpha: 1, duration: 200, ease: 'Quad.out' });
    if (this.pileG.length > 40) this.pileG.first.destroy();
  }

  // ================= HUD =================
  drawHud() {
    this.add.rectangle(W / 2, TOP / 2, W, TOP, 0x1a1423, 1).setDepth(30);
    txt(this, 8, 10, 'NOI', 7, '#bfe3f0').setOrigin(0, 0.5).setDepth(31);
    txt(this, W - 8, 10, 'LORO', 7, '#ff9ecb').setOrigin(1, 0.5).setDepth(31);
    this.usTxt = txt(this, 34, 10, '0', 8, '#ffffff').setDepth(31).setOrigin(0, 0.5);
    this.themTxt = txt(this, W - 40, 10, '0', 8, '#ffffff').setOrigin(1, 0.5).setDepth(31);
    txt(this, W / 2, 10, 'BURRACO', 7, '#f4d03f').setDepth(31);
    this.timeG = this.add.graphics().setDepth(31);
    // free drink: icona + totale + 3 tacche verso il bonus
    this.add.image(16, 32, 'bu_ticket').setDepth(31);
    this.ticketTxt = txt(this, 28, 32, 'x0', 7, '#f4d03f').setOrigin(0, 0.5).setDepth(31);
    this.stepG = this.add.graphics().setDepth(31);
    // distrazione di Francesco: 3 telefonini
    txt(this, W - 64, 32, 'FRA', 7, '#c8b49a').setDepth(31);
    this.distrIcons = [0, 1, 2].map(i => this.add.image(W - 40 + i * 13, 32, 'telefono').setDepth(31));
    this.refreshHud();
  }

  refreshHud() {
    this.usTxt.setText(Math.floor(this.us));
    this.themTxt.setText(Math.floor(this.them));
    this.ticketTxt.setText('x' + this.tickets);
    const g = this.stepG; g.clear();
    for (let i = 0; i < B.freeEvery; i++) g.fillStyle(i < this.ticketStep ? 0xf4d03f : 0x4a4656).fillRect(52 + i * 8, 29, 6, 6);
    this.distrIcons.forEach((im, i) => im.setAlpha(i < this.distr ? 1 : 0.25));
    const tg = this.timeG; tg.clear();
    const k = Phaser.Math.Clamp(1 - this.playT / B.durationMs, 0, 1);
    tg.fillStyle(0x4a4656).fillRect(70, 30, 110, 5);
    tg.fillStyle(k < 0.2 ? 0xc0392b : 0x3a8a3a).fillRect(70, 30, 110 * k, 5);
  }

  // ================= SCENA DEL MATTINO =================
  morning() {
    const c = this.add.container(0, 0).setDepth(60);
    const g = this.add.graphics();
    g.fillStyle(0x2a2234).fillRect(0, 0, W, H);
    g.fillStyle(0x4a3f5a).fillRect(0, 0, W, 250);
    g.fillStyle(0x1a1423).fillRect(168, 60, 76, 70); g.fillStyle(0xffe9a8).fillRect(171, 63, 70, 64);
    g.fillStyle(0xf4d03f).fillCircle(214, 88, 12); g.fillStyle(0x1a1423).fillRect(204, 63, 3, 64).fillRect(171, 93, 70, 3);
    g.fillStyle(0x6a4a3a).fillRect(0, 250, W, H - 250);
    g.fillStyle(0x1a1423).fillRect(28, 236, 220, 70); g.fillStyle(0x9a6a3a).fillRect(30, 238, 216, 66);
    g.fillStyle(0xf4f1ea).fillRect(36, 228, 60, 26);
    g.fillStyle(0x1a1423).fillRect(70, 244, 172, 40); g.fillStyle(0x3d5a8a).fillRect(72, 246, 168, 36);
    g.fillStyle(0x2c4166); for (let x = 80; x < 240; x += 16) g.fillRect(x, 246, 2, 36);
    c.add(g);
    c.add(this.add.image(68, 236, 'aurelio_testa').setScale(2.5).setAngle(-90));
    c.add(txt(this, W / 2, 40, 'IL MATTINO DOPO...', 9, '#f4d03f'));
    const z = txt(this, 112, 200, 'Z z z', 9, '#ffffff'); c.add(z);
    this.tweens.add({ targets: z, y: 190, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    const fra = this.add.image(W + 40, 180, 'francesco').setScale(4); c.add(fra);
    this.morningBox = c;
    this.time.delayedCall(700, () => {
      if (this.phase !== 'morning') return;
      this.tweens.add({ targets: fra, x: 196, duration: 450, ease: 'Back.out', onComplete: () => {
        if (this.phase !== 'morning') return;
        sfx.friend();
        z.setText('!').setColor('#f4d03f');
        c.add(txt(this, W / 2, 330, '"' + B.wakeLine + '"', 7, '#ffffff'));
        const go = txt(this, W / 2, 420, 'TOCCA PER CONTINUARE', 7, '#f08a24'); c.add(go);
        this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
        this.time.delayedCall(600, () => { this.canGo = true; });
      } });
    });
  }

  intro() {
    this.phase = 'intro'; this.canGo = false;
    this.morningBox?.destroy();
    const g = this.add.container(0, 0).setDepth(60);
    g.add(this.add.rectangle(W / 2, H / 2 + 2, W - 24, 350, 0x1a1423, 0.96).setStrokeStyle(3, 0xf4d03f));
    g.add(txt(this, W / 2, 92, 'IL TORNEO\nDI BURRACO', 11, '#f4d03f'));
    // leggenda in righe "icona + nome" (scritte a 8 px: sotto si leggono male)
    const row = (k, label, y) => {
      const im = this.add.image(46, y, k); im.setScale(Math.min(1.6, 20 / im.height));
      g.add(im); g.add(txt(this, 66, y, label, 8, '#ffffff', 0).setStroke('#1a1423', 2).setOrigin(0, 0.5));
    };
    g.add(txt(this, W / 2, 122, 'TAGLIA CON UNO SWIPE', 8, '#ff6b5b').setStroke('#1a1423', 2));
    [['bu_numero', 'NUMERI DELLA RAGAZZA'], ['bu_mail', 'MAIL DI LAVORO'], ['bu_specchietto', 'SPECCHIETTO SIGNORA']].forEach(([k, l], i) => row(k, l, 144 + i * 22));
    g.add(txt(this, W / 2, 218, 'LASCIALI ARRIVARE', 8, '#8bd650').setStroke('#1a1423', 2));
    [['bu_pinella_cuori', 'PINELLE +20'], ['bu_jolly', 'JOLLY +50'], ['bu_ticket', 'FREE DRINK'], ['bu_certificato', 'CERTIFICATO MALATTIA']].forEach(([k, l], i) => row(k, l, 240 + i * 22));
    g.add(txt(this, W / 2, 334, '3 TICKET = FREE DRINK\n5 CARTE DI FILA = BURRACO!', 7, '#bfe3f0').setStroke('#1a1423', 2));
    g.add(txt(this, W / 2, 362, 'BATTI LE AVVERSARIE', 8, '#ff9ecb').setStroke('#1a1423', 2));
    const go = txt(this, W / 2, 388, 'TOCCA PER PARTIRE', 7, '#f08a24'); g.add(go);
    this.tweens.add({ targets: go, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.introBox = g;
    this.time.delayedCall(600, () => { this.canGo = true; });
  }

  startGame() {
    sfx.unlock(); sfx.pick();
    this.introBox.destroy();
    this.phase = 'play'; this.playT = 0;
    const hint = txt(this, W / 2, 200, 'TAGLIA SOLO\nI NUMERI, LE MAIL\nE LO SPECCHIETTO!', 8, '#ffffff').setDepth(36);
    this.tweens.add({ targets: hint, alpha: 0, delay: 2200, duration: 400, onComplete: () => hint.destroy() });
  }

  // ================= INPUT =================
  down(p) {
    sfx.unlock();
    if (this.phase === 'morning') { if (this.canGo) this.intro(); return; }
    if (this.phase === 'intro') { if (this.canGo) this.startGame(); }
    if (this.phase === 'result') { if (this.canGo) this.leave(); return; }
    if (this.phase !== 'play') return;
    this.trk[p.id] = { x: p.x, y: p.y, t: p.event?.timeStamp || performance.now() };
  }

  move(p) {
    if (this.phase !== 'play' || !p.isDown) return;
    const last = this.trk[p.id];
    const now = p.event?.timeStamp || performance.now();
    if (!last) { this.trk[p.id] = { x: p.x, y: p.y, t: now }; return; }
    const dx = p.x - last.x, dy = p.y - last.y, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const speed = len / Math.max(1, now - last.t);            // px (di gioco) per ms
    this.trk[p.id] = { x: p.x, y: p.y, t: now };
    this.trail.push({ x: p.x, y: p.y, t: this.time.now, id: p.id });
    if (speed < 0.12) return;                                 // dito quasi fermo: non taglia
    if (speed > 0.5 && this.time.now - this.lastWhoosh > 220) { this.lastWhoosh = this.time.now; sfx.swish(); }
    for (const o of this.objs) {
      if (o.dead) continue;
      if (segDist(o.x, o.y, last.x, last.y, p.x, p.y) <= o.r) this.cutObj(o, Math.atan2(dy, dx));
    }
  }

  // ================= OGGETTI =================
  curPhase() { let ph = B.phases[0]; for (const p of B.phases) if (this.playT >= p.from) ph = p; return ph; }
  speedNow() { return this.curPhase().speed * (this.freeMs > 0 ? B.freeSlow : 1) * (this.callMs > 0 ? B.callFast : 1); }

  pickKind(cutOnly, usefulOnly) {
    const e = Object.entries(B.weights).filter(([k]) => (!cutOnly || B.cut[k]) && (!usefulOnly || USEFUL[k]));
    let r = Math.random() * e.reduce((s, [, w]) => s + w, 0);
    for (const [k, w] of e) if ((r -= w) < 0) return k;
    return e[0][0];
  }

  // da dove parte e dove arriva ogni oggetto (sempre da un personaggio o verso un personaggio)
  route(kind) {
    const A = SEAT.aurelio, F = SEAT.francesco, side = Math.random() < 0.5;
    switch (kind) {
      case 'numero':      return { src: 'ragazza', s: { x: SEAT.ragazza.x + 16, y: SEAT.ragazza.y + 18 }, t: { x: F.x, y: F.y - 16 } };
      case 'specchietto': return { src: 'signora', s: { x: SEAT.signora.x - 16, y: SEAT.signora.y + 18 }, t: { x: A.x + 18, y: OUR_Y } };
      case 'pinella': case 'jolly':
        return { src: 'mazzo', s: { x: DECK.x, y: DECK.y + 10 }, t: { x: rnd(40, W - 40), y: OUR_Y } };
      default: // mail, ticket, certificato: entrano dal lato e vanno da Aurelio
        return { src: side ? 'sx' : 'dx', s: { x: side ? -12 : W + 12, y: rnd(150, 250) }, t: { x: A.x + 22, y: A.y - 10 } };
    }
  }

  spawn() {
    const ph = this.curPhase();
    if (Math.random() < ph.group) {
      // fase 2: due oggetti da tagliare uno dietro l'altro; fase 3: uno utile e uno dannoso insieme
      const mixed = ph.from >= B.phases[2].from;
      this.addObj(this.pickKind(true));
      this.time.delayedCall(260, () => { if (this.phase === 'play') this.addObj(mixed ? this.pickKind(false, true) : this.pickKind(true)); });
    } else this.addObj(this.pickKind());
  }

  addObj(kind) {
    // la stessa sorgente non lancia due cose troppo ravvicinate
    let r = this.route(kind);
    for (let i = 0; i < 4 && this.playT - (this.srcBusy[r.src] ?? -9999) < 420; i++) { kind = this.pickKind(); r = this.route(kind); }
    this.srcBusy[r.src] = this.playT;
    const tex = kind === 'pinella' ? 'bu_pinella_' + pick(SUITS) : 'bu_' + kind;
    const im = this.add.image(r.s.x, r.s.y, tex).setScale(SC * 0.6).setDepth(10);
    const paper = kind === 'numero' || kind === 'mail' || kind === 'ticket';
    // traiettoria curva (Bezier) dalla sorgente al bersaglio
    const dx = r.t.x - r.s.x, dy = r.t.y - r.s.y, len = Math.hypot(dx, dy);
    const bend = rnd(-0.22, 0.22) * len;
    const c = { x: (r.s.x + r.t.x) / 2 - dy / len * bend, y: (r.s.y + r.t.y) / 2 + dx / len * bend };
    const o = { im, kind, tex, x: r.s.x, y: r.s.y, s: r.s, t: r.t, c, len: len * 1.04, u: 0, k: rnd(0.92, 1.08),
      r: Math.max(im.width, im.height) * SC * 0.42 + 4, seed: Math.random() * 1000, paper, dead: false, src: r.src };
    im.setAngle(rnd(-10, 10));
    this.tweens.add({ targets: im, scale: SC, duration: 220, ease: 'Back.out' });
    this.objs.push(o);
    this.launchFx(o);
  }

  // il personaggio "lancia": piccola animazione da dove parte l'oggetto
  launchFx(o) {
    const h = this.heads;
    if (o.src === 'ragazza') {
      h.ragazza.setTexture('ragazza_occhiolino'); this.winkMs = 450;
      this.tweens.add({ targets: h.ragazza, y: SEAT.ragazza.y + 6, duration: 110, yoyo: true });
    } else if (o.src === 'signora') {
      this.sigFace('signora_ghigno', 700);
      this.tweens.add({ targets: h.signora, x: SEAT.signora.x - 6, y: SEAT.signora.y + 8, duration: 160, yoyo: true });
    } else if (o.src === 'mazzo') {
      this.tweens.add({ targets: this.deck[2], y: DECK.y - 8, duration: 90, yoyo: true });
    }
  }

  updateObjs(dt) {
    const v = this.speedNow();
    for (const o of this.objs) {
      if (o.dead) continue;
      o.u = Math.min(1, o.u + v * o.k * dt / 1000 / o.len);
      const u = o.u, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, cc = u * u;
      o.x = a * o.s.x + b * o.c.x + cc * o.t.x;
      o.y = a * o.s.y + b * o.c.y + cc * o.t.y;
      if (o.paper) { o.x += Math.sin((this.playT + o.seed) / 380) * 4; o.im.setAngle(Math.sin((this.playT + o.seed) / 300) * 14); }
      else o.im.angle += dt * 0.08;   // le carte ruotano piano mentre scivolano sul tavolo
      o.im.setPosition(o.x, o.y);
      if (o.u >= 1) this.land(o);
    }
    this.objs = this.objs.filter(o => !o.dead);
  }

  // l'oggetto arriva in fondo senza essere tagliato
  land(o) {
    o.dead = true;
    const im = o.im;
    const fly = (x, y, done) => this.tweens.add({ targets: im, x, y, scale: 0.8, alpha: 0.2, duration: 260, ease: 'Quad.in', onComplete: () => { im.destroy(); done?.(); } });
    switch (o.kind) {
      case 'pinella': case 'jolly': {
        const pts = o.kind === 'jolly' ? B.jollyPts : B.pinellaPts;
        this.addUs(pts, o.x, o.y - 20);
        fly(o.x, OUR_Y, () => this.addPile(true));
        this.tweens.add({ targets: this.heads.francesco, y: SEAT.francesco.y - 6, duration: 100, yoyo: true });
        if (o.kind === 'jolly') sfx.coin(); else sfx.pick();
        this.comboUp();
        break;
      }
      case 'ticket':
        this.tickets++; this.ticketStep++;
        sfx.coin(); fly(16, 32);
        this.float(o.x, o.y - 24, 'FREE DRINK!', '#f4d03f');
        if (this.ticketStep >= B.freeEvery) { this.ticketStep = 0; this.startFree(); }
        break;
      case 'certificato':
        this.tweens.add({ targets: im, alpha: 0, duration: 250, onComplete: () => im.destroy() });
        break;
      case 'numero':
        this.error();
        this.opp(B.oppNumero, 'numeri', o.x);
        fly(SEAT.francesco.x, SEAT.francesco.y);
        if (this.awayMs <= 0) {
          this.distr++; this.fraPhoneMs = 1400; sfx.ring();
          if (this.distr >= B.distrMax) this.goAway();
          else this.float(SEAT.francesco.x - 30, SEAT.francesco.y - 40, 'FRANCESCO SI DISTRAE', '#ff9ecb');
        }
        break;
      case 'mail':
        this.error();
        this.opp(B.oppMail, 'lavoro', o.x);
        fly(SEAT.aurelio.x, SEAT.aurelio.y);
        this.float(SEAT.aurelio.x + 30, SEAT.aurelio.y - 40, 'MAIL DI LAVORO...', '#bfe3f0');
        break;
      case 'specchietto':
        this.error();
        this.opp(B.oppSpecchietto, 'carte', o.x);
        // ha sbirciato le carte: lo specchietto torna da lei
        this.tweens.add({ targets: im, x: SEAT.signora.x - 10, y: SEAT.signora.y + 14, angle: 360, duration: 500, ease: 'Quad.inOut', onComplete: () => im.destroy() });
        this.sigFace('signora_ghigno', 1600); this.say('signora', B.mirrorSeenLine, 1400);
        break;
    }
  }

  // l'oggetto viene tagliato in due
  cutObj(o, ang) {
    o.dead = true;
    const im = o.im, w = im.width, h = im.height;
    // due metà che volano via ai lati del taglio
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    [[0, -1], [w / 2, 1]].forEach(([cx, s]) => {
      const half = this.add.image(o.x, o.y, o.tex).setScale(SC).setAngle(im.angle).setDepth(11).setCrop(cx, 0, w / 2, h);
      this.tweens.add({ targets: half, x: o.x + nx * 16 * s + rnd(-4, 4), y: o.y + ny * 16 * s + 34, angle: im.angle + 50 * s, alpha: 0, duration: 520, ease: 'Quad.out', onComplete: () => half.destroy() });
    });
    im.destroy();
    const fx = this.add.particles(o.x, o.y, 'spark', { speed: { min: 40, max: 120 }, lifespan: 260, quantity: 8,
      tint: B.cut[o.kind] ? [0xffffff, 0xf4d03f] : [0xff6b5b, 0xffffff], scale: 1.5, emitting: false }).setDepth(12);
    fx.explode(8); this.time.delayedCall(320, () => fx.destroy());
    if (B.cut[o.kind]) {
      sfx.slice();
      this.addUs(B.cutPts, o.x, o.y - 14);
      if (o.kind === 'specchietto') { this.sigFace('signora_rabbia', 1400); this.say('signora', B.mirrorLine, 1400); }
      if (o.kind === 'mail') this.float(o.x, o.y - 28, 'CANCELLATA!', '#bfe3f0');
      return;
    }
    // taglio sbagliato
    sfx.hit(); this.error(); this.cameras.main.shake(120, 0.006);
    if (o.kind === 'pinella') {
      this.opp(B.oppPinella, 'carte', o.x); this.shakeHead('francesco', 400); this.say('francesco', B.pinellaLine, 1300);
    } else if (o.kind === 'jolly') {
      this.opp(B.oppJolly, 'carte', o.x); this.shakeHead('francesco', 900); this.say('francesco', B.jollyLine, 1600);
      this.float(W / 2, 200, 'NOOOO!', '#ff6b5b', 12);
    } else if (o.kind === 'ticket') {
      this.shakeHead('aurelio', 400); this.say('aurelio', B.ticketLine, 1400);
    } else if (o.kind === 'certificato') this.startCall();
  }

  // ================= PUNTI, COMBO, ERRORI =================
  addUs(p, x, y) {
    const v = p * (this.freeMs > 0 ? B.freeMult : 1);
    this.us += v;
    if (x !== undefined) this.float(x, y, '+' + v, this.freeMs > 0 ? '#f4d03f' : '#8bd650');
  }

  opp(p, cause, x) {
    this.them += p; this.blame[cause] += p;
    if (x !== undefined) this.float(W / 2 + 40, THEIR_Y + 16, 'LORO +' + p, '#ff9ecb', 7);
    this.addPile(false);
    if (this.sigMs <= 0) this.sigFace('signora_ghigno', 900);   // soddisfatta quando sbagli
  }

  error() { this.combo = 0; this.comboPending = false; }

  comboUp() {
    this.combo++;
    if (this.combo < B.comboLen) return;
    this.combo = 0;
    if (this.awayMs > 0) { this.comboPending = true; return; }   // Francesco non c'è: lo chiude quando torna
    this.burraco();
  }

  burraco() {
    this.comboPending = false;
    sfx.win();
    this.addUs(B.comboPts);
    this.float(W / 2, 230, 'BURRACO!', '#f4d03f', 14);
    this.say('francesco', 'BURRACO!', 1200);
    this.sigFace('signora_rabbia', 1500);
    // Francesco sbatte le carte sul tavolo
    const f = this.heads.francesco;
    this.tweens.add({ targets: f, y: f.y - 10, duration: 120, yoyo: true, repeat: 1 });
    for (let i = 0; i < 4; i++) this.time.delayedCall(i * 60, () => this.addPile(true));
    this.cameras.main.shake(150, 0.008);
  }

  // ================= EFFETTI =================
  startFree() {
    const was = this.freeMs > 0;
    this.freeMs = B.freeMs;
    if (was) return;
    sfx.boost();
    this.freeLbl.setVisible(true).setScale(0.3);
    this.tweens.add({ targets: this.freeLbl, scale: 1, duration: 300, ease: 'Back.out' });
  }

  startCall() {
    const was = this.callMs > 0;
    this.callMs = B.callMs;
    if (was) return;
    sfx.call();
    this.bothSaid = false;
    this.callLbl.setVisible(true).setScale(0.3).setAlpha(1);
    this.tweens.add({ targets: this.callLbl, scale: 1, duration: 300, ease: 'Back.out' });
    this.tweens.add({ targets: this.callLbl, alpha: 0, delay: 1400, duration: 300, onComplete: () => this.callLbl.setVisible(false) });
    this.callLineMs = 400;
    this.time.delayedCall(900, () => { if (this.phase === 'play') this.say('francesco', B.callFraLine, 1300); });
    // la signora ne approfitta e cala le carte
    this.sigFace('signora_ghigno', B.callMs);
    for (let i = 0; i < 4; i++) this.time.delayedCall(300 + i * 250, () => { if (this.phase === 'play') this.addPile(false); });
  }

  goAway() {
    this.awayMs = B.awayMs; this.distr = 0; this.fraPhoneMs = 0;
    const f = this.heads.francesco;
    this.say('francesco', B.awayLine, 1200);
    this.float(W / 2, 250, 'FRANCESCO VA\nA RIMORCHIARE!', '#ff9ecb', 9);
    this.heads.ragazza.setTexture('ragazza_occhiolino'); this.winkMs = 1200;
    // attraversa il tavolo e va a sedersi vicino alla ragazza (si vede benissimo)
    this.time.delayedCall(400, () => this.tweens.add({ targets: f, x: SEAT.ragazza.x + 36, y: SEAT.ragazza.y + 6, duration: 700, ease: 'Sine.inOut' }));
  }

  comeBack() {
    const f = this.heads.francesco;
    this.tweens.add({ targets: f, x: SEAT.francesco.x, y: SEAT.francesco.y, duration: 600, ease: 'Sine.inOut', onComplete: () => {
      if (this.phase === 'play' && this.comboPending) this.burraco();
    } });
  }

  sigFace(key, ms) { this.heads.signora.setTexture(key); this.sigMs = ms; }

  shakeHead(who, ms) {
    const h = this.heads[who], x = SEAT[who].x;
    this.tweens.add({ targets: h, x: x + 3, duration: 40, yoyo: true, repeat: Math.round(ms / 80), onComplete: () => { if (!(who === 'francesco' && this.awayMs > 0)) h.setX(x); } });
  }

  // ================= CICLO =================
  update(time, delta) {
    const dt = Math.min(delta, 50);
    this.updateTrail();
    if (this.phase !== 'play') return;
    this.playT += dt;

    this.spawnMs -= dt * (this.freeMs > 0 ? B.freeSlow : 1);
    if (this.spawnMs <= 0) { this.spawn(); this.spawnMs = this.curPhase().every * rnd(0.85, 1.15); }
    this.updateObjs(dt);

    // le avversarie fanno punti anche da sole (e di più se siete al telefono)
    const s = dt / 1000;
    this.them += B.oppBasePerSec * s;
    if (this.awayMs > 0) { this.them += B.oppAwayPerSec * s; this.blame.numeri += B.oppAwayPerSec * s; }
    if (this.callMs > 0) { this.them += B.oppCallPerSec * s; this.blame.lavoro += B.oppCallPerSec * s; }

    // timer degli effetti
    if (this.freeMs > 0) {
      this.freeMs -= dt; this.discoT += dt;
      const cols = [0xff00ff, 0x00ffff, 0xffff00, 0x00ff66];
      this.disco.setFillStyle(cols[Math.floor(this.discoT / 220) % 4], 0.13);
      this.freeLbl.setAlpha(0.7 + Math.sin(this.discoT / 90) * 0.3);
      if (Math.floor(this.discoT / 220) !== Math.floor((this.discoT - dt) / 220)) sfx.beat();
      if (this.freeMs <= 0) { this.freeMs = 0; this.disco.setFillStyle(0xff00ff, 0); this.freeLbl.setVisible(false); }
    }
    if (this.callMs > 0) {
      this.callMs -= dt; this.callLineMs -= dt;
      if (this.callLineMs <= 0) { this.callLineMs = 2400; this.say('aurelio', pick(B.callLines), 2000); }
      if (this.callMs <= 0) { this.callMs = 0; this.bothSaid = false; }
    }
    if (this.awayMs > 0) { this.awayMs -= dt; if (this.awayMs <= 0) { this.awayMs = 0; this.comeBack(); } }
    if (this.fraPhoneMs > 0) this.fraPhoneMs -= dt;
    // tutti e due al telefono: la signora non ci sta
    if (this.callMs > 0 && (this.awayMs > 0 || this.fraPhoneMs > 0) && !this.bothSaid) {
      this.bothSaid = true; this.say('signora', B.bothPhoneLine, 2200); this.sigFace('signora_rabbia', 2200);
    }

    // facce e oggetti in mano
    this.aurPhone.setVisible(this.callMs > 0).setAngle(Math.sin(this.playT / 80) * (this.callMs > 0 ? 6 : 0));
    this.aurDrink.setVisible(this.freeMs > 0 && this.callMs <= 0).setY(SEAT.aurelio.y + 2 + Math.sin(this.playT / 200) * 2);
    this.fraPhone.setVisible(this.fraPhoneMs > 0 && this.awayMs <= 0);
    if (this.sigMs > 0) { this.sigMs -= dt; if (this.sigMs <= 0) this.heads.signora.setTexture(this.them > this.us ? 'signora_ghigno' : 'signora'); }
    const behind = this.them > this.us;
    if (behind && !this.wasBehind && this.sigMs <= 0) this.heads.signora.setTexture('signora_ghigno');   // sorriso malefico: passa in vantaggio
    if (!behind && this.wasBehind && this.sigMs <= 0) this.heads.signora.setTexture('signora');
    this.wasBehind = behind;
    this.winkMs -= dt;
    if (this.winkMs <= 0) {
      const on = this.heads.ragazza.texture.key === 'ragazza_occhiolino';
      this.heads.ragazza.setTexture(on ? 'ragazza' : 'ragazza_occhiolino');
      this.winkMs = on ? rnd(5000, 9000) : 500;   // ogni tanto fa l'occhiolino a Francesco
    }

    this.refreshHud();
    for (const [who, b] of Object.entries(this.bubbles)) this.placeBubble(who, b);
    if (this.playT >= B.durationMs) this.end();
  }

  updateTrail() {
    const now = this.time.now;
    this.trail = this.trail.filter(p => now - p.t < 150);
    const g = this.trailG; g.clear();
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1], b = this.trail[i];
      if (a.id !== b.id) continue;
      const k = 1 - (now - b.t) / 150;
      g.lineStyle(1 + 4 * k, 0xffffff, 0.35 + 0.6 * k).lineBetween(a.x, a.y, b.x, b.y);
      g.lineStyle(1, 0xf4d03f, k).lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  // ================= DIALOGHI E SCRITTE =================
  say(who, line, ms) {
    this.bubbles[who]?.destroy();
    const t = txt(this, 0, 0, line, 7, who === 'signora' ? '#ff9ecb' : who === 'aurelio' ? '#bfe3f0' : '#ffffff').setDepth(45).setOrigin(0.5, 1);
    this.bubbles[who] = t; this.placeBubble(who, t);
    this.time.delayedCall(ms, () => { if (this.bubbles[who] === t) { t.destroy(); delete this.bubbles[who]; } });
  }

  placeBubble(who, t) {
    const h = this.heads[who];
    // sopra la testa (noi, in basso) o sotto la testa (loro, in alto): sempre attaccato a chi parla
    const top = h.y < H / 2;
    t.setOrigin(0.5, top ? 0 : 1);
    t.setPosition(Phaser.Math.Clamp(h.x, t.width / 2 + 4, W - t.width / 2 - 4), top ? h.y + 28 : h.y - 28);
    t.setStroke('#1a1423', 3);
  }

  float(x, y, s, col, size = 7) {
    const t = txt(this, Phaser.Math.Clamp(x, 40, W - 40), y, s, size, col).setDepth(44);
    this.tweens.add({ targets: t, y: y - 22, alpha: 0, delay: 350, duration: 500, onComplete: () => t.destroy() });
  }

  // ================= FINALE =================
  end() {
    this.phase = 'end'; this.trk = {};
    for (const o of this.objs) { o.dead = true; this.tweens.add({ targets: o.im, alpha: 0, duration: 250, onComplete: () => o.im.destroy() }); }
    this.objs = [];
    this.freeMs = 0; this.callMs = 0; this.disco.setFillStyle(0xff00ff, 0); this.freeLbl.setVisible(false);
    this.aurPhone.setVisible(false); this.aurDrink.setVisible(false); this.fraPhone.setVisible(false);
    this.tweens.killTweensOf(this.heads.francesco);
    this.heads.francesco.setPosition(SEAT.francesco.x, SEAT.francesco.y);
    this.refreshHud();
    this.win_ = Math.floor(this.us) >= Math.floor(this.them);
    const fin = txt(this, W / 2, 190, 'FINE PARTITA!', 12, '#f4d03f').setDepth(46);
    this.time.delayedCall(900, () => { fin.destroy(); this.win_ ? this.winScene() : this.loseScene(); });
  }

  winScene() {
    sfx.win();
    this.say('francesco', 'BURRACO!', 2200);
    // la signora sbatte le carte sul tavolo, contrariata
    this.heads.signora.setTexture('signora_rabbia');
    this.tweens.add({ targets: this.heads.signora, y: SEAT.signora.y + 6, duration: 90, yoyo: true, repeat: 3 });
    for (let i = 0; i < 5; i++) this.time.delayedCall(i * 80, () => this.addPile(false));
    this.cameras.main.shake(200, 0.01);
    // trofeo alzato tra Aurelio e Francesco
    const tr = this.add.image(W / 2, 470, 'bu_trofeo').setScale(3).setDepth(20);
    this.tweens.add({ targets: tr, y: 300, duration: 600, ease: 'Back.out' });
    this.tweens.add({ targets: [this.heads.aurelio, this.heads.francesco], y: '-=8', duration: 200, yoyo: true, repeat: 3 });
    // Aurelio mostra i ticket accumulati
    for (let i = 0; i < Math.min(this.tickets, 6); i++) {
      const t = this.add.image(SEAT.aurelio.x, SEAT.aurelio.y, 'bu_ticket').setScale(2).setDepth(21).setAlpha(0);
      this.tweens.add({ targets: t, x: 30 + i * 20, y: 230, alpha: 1, angle: rnd(-15, 15), delay: 400 + i * 120, duration: 300 });
    }
    this.time.delayedCall(2600, () => this.result());
  }

  loseScene() {
    sfx.over();
    const cause = Object.entries(this.blame).sort((a, b) => b[1] - a[1])[0][0];
    this.cause = cause;
    const L = B.loseLines[cause];
    this.heads.signora.setTexture('signora_ghigno');
    this.tweens.add({ targets: this.heads.signora, y: SEAT.signora.y - 8, duration: 160, yoyo: true, repeat: 4 });
    if (cause === 'carte') {
      // Francesco litiga con Aurelio
      this.tweens.add({ targets: this.heads.francesco, x: SEAT.francesco.x - 50, duration: 300 });
      this.time.delayedCall(320, () => { this.shakeHead('aurelio', 800); this.say('francesco', L.fra, 2200); });
    } else if (cause === 'numeri') {
      // Francesco chiede il numero alla ragazza avversaria, la signora festeggia
      this.tweens.add({ targets: this.heads.francesco, x: SEAT.ragazza.x + 46, y: SEAT.ragazza.y + 8, duration: 700 });
      this.heads.ragazza.setTexture('ragazza_occhiolino');
      this.time.delayedCall(520, () => this.say('francesco', L.fra, 2200));
    } else {
      // Aurelio è ancora in call mentre Francesco perde il torneo
      this.aurPhone.setVisible(true);
      this.say('aurelio', L.aur, 2200);
      this.time.delayedCall(700, () => this.shakeHead('francesco', 500));
    }
    this.time.delayedCall(2600, () => this.result());
  }

  result() {
    this.phase = 'result'; this.canGo = false;
    const win = this.win_;
    const g = this.add.container(0, 0).setDepth(70);
    g.add(this.add.rectangle(W / 2, H / 2, W - 30, 250, 0x1a1423, 0.95).setStrokeStyle(3, win ? 0x3a8a3a : 0xc0392b));
    g.add(txt(this, W / 2, H / 2 - 98, win ? 'TORNEO VINTO!' : B.loseLines[this.cause].title, 11, win ? '#f4d03f' : '#ff6b5b'));
    g.add(txt(this, W / 2, H / 2 - 68, 'NOI ' + Math.floor(this.us) + '  -  ' + Math.floor(this.them) + ' LORO', 8, '#ffffff'));
    g.add(this.add.image(W / 2, H / 2 - 24, win ? 'bu_trofeo' : 'signora_ghigno').setScale(win ? 3 : 3.5));
    if (win) g.add(txt(this, W / 2, H / 2 + 22, '+' + 300 + ' PUNTI', 9, '#ffffff'));
    else g.add(txt(this, W / 2, H / 2 + 22, this.standalone ? 'LA SIGNORA HA VINTO' : 'ESCI SBRONZO:\nTUTTO ONDEGGIA', 7, '#c8b49a'));
    const n = Math.min(this.tickets, B.maxBirre);
    g.add(txt(this, W / 2, H / 2 + 56, this.tickets ? 'FREE DRINK SALVATI: ' + this.tickets + (this.standalone ? '' : '\n= ' + n + ' BIRRE IN ARRIVO') : 'NESSUN FREE DRINK...', 7, '#f4d03f'));
    const go = txt(this, W / 2, H / 2 + 100, 'TOCCA PER CONTINUARE', 7, '#f08a24'); g.add(go);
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
    this.scene.resume('Level', { mini: 'francesco', win: this.win_, freeDrinks: this.tickets });
  }
}

// distanza del punto (px,py) dal segmento (ax,ay)-(bx,by)
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 ? Phaser.Math.Clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
