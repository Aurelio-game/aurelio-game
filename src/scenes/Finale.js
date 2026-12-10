import { W, H, txt, save } from '../util.js';
import { sfx } from '../sfx.js';
import { makeUniqloTex } from './MiniUniqlo.js';

// Schermata finale: Aurelio ha battuto tutti gli amici.
// Scena in discoteca (dal 10/12, v2.37): tutti i personaggi del gioco ballano sotto le luci blu,
// Aurelio al centro sotto l'occhio di bue, Carlos l'aquila che svolazza sopra la pista.
export const MESSAGGIO_SERGIO = "PER QUESTA VOLTA\nL'HAI VINTA TU";

const BPM = 120, BEAT = 60000 / BPM;            // un battito ogni 500 ms
const OUT = '#1a1423', SKIN = '#eab38b';

// Corpo in pixel art sotto le teste che nel gioco non hanno un corpo intero.
// S = vestito, A = maniche (o braccia), K = mani, P = pantaloni (o gambe), B = scarpe, Z = dettaglio (zip, camicia)
const BODY = [
  '..OSSSSSSSSSSO..',
  '.OASSSSZZSSSSAO.',
  '.OASSSSZZSSSSAO.',
  '.OKSSSSSSSSSSKO.',
  '..OSSSSSSSSSSO..',
  '..OPPPPPPPPPPO..',
  '...OPPPOOPPPO...',
  '...OPPPOOPPPO...',
  '..OBBBBOOBBBBO..',
  '..OOOOO..OOOOO..'
];
const VESTITI = {
  javier:     { S: '#c8b48a', Z: '#8a7650', A: '#c8b48a', P: '#3a3f55', B: '#5a3a22' },   // maglione beige con zip
  sergio:     { S: '#2a2a30', Z: '#2a2a30', A: SKIN,      P: '#4a4a55', B: '#f4f1ea' },   // canotta nera
  maggipinto: { S: '#8a2a4a', Z: '#8a2a4a', A: SKIN,      P: SKIN,      B: '#c0392b', vestito: true },
  ragazza:    { S: '#3a8a3a', Z: '#3a8a3a', A: '#3a8a3a', P: '#3d5a8a', B: '#f4f1ea' },   // maglia verde
  signora:    { S: '#7a1f2e', Z: '#f4f1ea', A: '#7a1f2e', P: '#6e6a66', B: '#2a2a30' }    // cardigan bordeaux
};

function makeBodies(scene) {
  for (const [key, c] of Object.entries(VESTITI)) {
    const k = 'disco_' + key;
    if (scene.textures.exists(k)) continue;
    const head = scene.textures.get(key).getSourceImage();
    const w = Math.max(16, head.width), off = Math.floor((w - 16) / 2), top = head.height - 2;
    const tex = scene.textures.createCanvas(k, w, top + BODY.length);
    const ctx = tex.getContext();
    BODY.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      let col = ch === 'O' ? OUT : ch === 'K' ? SKIN : c[ch];
      if (c.vestito && ch === 'P' && y === 5) col = c.S;         // gonna
      ctx.fillStyle = col; ctx.fillRect(x + off, y + top, 1, 1);
    }));
    ctx.drawImage(head, Math.floor((w - head.width) / 2), 0);
    tex.refresh();
  }
}

// chi balla, dove (x, piedi) e quanto è grande. Aurelio al centro, davanti a tutti.
const FILA_DIETRO = ['giorgio', 'caiman', 'disco_ragazza', 'disco_signora', 'disco_maggipinto', 'elia_costume', 'robi', 'vitto'];
const FILA_AMICI = ['ludo', 'ul_lollo', 'disco_javier', 'francesco_parla', 'antonio_ballo1', 'disco_sergio'];
const AMICI_X = [18, 52, 86, 184, 218, 252];
const DIETRO_Y = 196, AMICI_Y = 252, AUR_Y = 308;

export class Finale extends Phaser.Scene {
  constructor() { super('Finale'); }

  create(data) {
    const score = data?.score || 0;
    const isRecord = score > save.get('best', 0);
    save.set('best', Math.max(score, save.get('best', 0)));
    makeUniqloTex(this);   // Lollo intero e occhiali da sole
    makeBodies(this);
    this.t = 0; this.lastBeat = -1; this.mStep = 0;

    // --- sala: muro scuro, pista a piastrelle che si accendono a tempo ---
    this.cameras.main.setBackgroundColor('#05071a');
    this.add.rectangle(W / 2, 0, W, 360, 0x0a0f2e).setOrigin(0.5, 0);
    this.floor = this.add.graphics();
    this.tiles = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) this.tiles.push({ x: c * 30, y: 176 + r * 30, k: Math.random() });
    this.drawFloor(0);

    // --- luci blu: fasci che oscillano dall'alto ---
    this.beams = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(30);
    this.sources = [
      { x: 20, ph: 0, sp: 0.0011, col: 0x2a5cff }, { x: 92, ph: 1.7, sp: 0.0014, col: 0x00a8ff },
      { x: 178, ph: 3.1, sp: 0.0012, col: 0x3a3cff }, { x: 250, ph: 4.4, sp: 0.0010, col: 0x00c8ff }
    ];
    // riflessi della palla a specchi
    this.specks = Array.from({ length: 34 }, () => ({ a: Math.random() * Math.PI * 2, r: 40 + Math.random() * 300, s: 0.6 + Math.random() }));
    this.dots = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(31);
    // palla a specchi
    this.add.rectangle(W / 2, 0, 1, 12, 0x8a8aa0).setOrigin(0.5, 0).setDepth(32);
    this.ball = this.add.graphics().setDepth(32);

    // --- titolo ---
    txt(this, W / 2, 56, 'HAI VINTO!', 20, '#f4d03f').setDepth(40);
    txt(this, W / 2, 84, "AURELIO È SOPRAVVISSUTO\nALL'ITALIA", 8, '#ffffff').setDepth(40);

    // --- ballerini ---
    this.dancers = [];
    FILA_DIETRO.forEach((k, i) => this.addDancer(k, 23 + i * 32, DIETRO_Y, 2, 2, i));
    FILA_AMICI.forEach((k, i) => this.addDancer(k, AMICI_X[i], AMICI_Y, 2.3, 4, i + 1));
    // occhio di bue su Aurelio
    this.spot = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(5);
    this.aurelio = this.addDancer('aurelio', W / 2, AUR_Y, 3.5, 6, 0, true);
    this.cool = data?.cool || false;   // occhiali di Operazione Uniqlo, se li ha vinti
    if (this.cool && this.textures.exists('ul_occhiali_aur')) {
      this.glasses = this.add.image(0, 0, this.cool === 'oro' ? 'ul_occhiali_oro' : 'ul_occhiali_aur').setScale(3.5).setDepth(7);
    }
    // Carlos l'aquila svolazza sopra la pista
    this.carlos = this.add.image(W / 2, 128, 'carlos').setScale(1.6).setDepth(35);

    // --- messaggio di Sergio e punti ---
    this.add.rectangle(W / 2, 356, W - 30, 56, 0x1a1423, 0.92).setStrokeStyle(2, 0x3a7cff).setDepth(40);
    txt(this, W / 2, 356, MESSAGGIO_SERGIO, 8, '#ffffff').setDepth(41);
    txt(this, W / 2, 402, 'PUNTI: ' + score, 11, '#f4d03f').setDepth(40);
    if (isRecord) txt(this, W / 2, 422, 'NUOVO RECORD!', 8, '#f08a24').setDepth(40);
    const again = txt(this, W / 2, 456, 'TOCCA PER TORNARE AL MENU', 7, '#ffffff').setDepth(40).setAlpha(0);
    this.time.delayedCall(2500, () => this.tweens.add({ targets: again, alpha: { from: 1, to: 0.2 }, duration: 500, yoyo: true, repeat: -1 }));
    this.time.delayedCall(2500, () => this.input.once('pointerdown', () => this.scene.start('Menu')));
  }

  addDancer(key, x, feet, scale, depth, i, star = false) {
    const img = this.add.image(x, feet, key).setOrigin(0.5, 1).setScale(scale).setDepth(depth + feet / 1000);
    const d = { img, key, x, feet, scale, i, star };
    this.dancers.push(d);
    return d;
  }

  update(time, dt) {
    this.t += dt;
    const t = this.t, beatF = t / BEAT, beat = Math.floor(beatF), f = beatF - beat;
    if (beat !== this.lastBeat) { this.lastBeat = beat; this.onBeat(beat); }
    this.music();

    // ballerini: saltello a tempo, dondolio, ogni 8 battiti tutti insieme fanno la mossa
    const bar = beat % 8;
    for (const d of this.dancers) {
      const off = d.star ? 0 : (d.i % 2) * 0.5;
      const hop = Math.abs(Math.sin((beatF + off) * Math.PI));
      let y = d.feet - hop * (d.star ? 7 : 4), ang = Math.sin((beatF + off) * Math.PI) * (d.star ? 6 : 8), sy = 1;
      if (bar >= 6) {                         // mossa di gruppo: salto alto con le braccia... e giravolta
        const k = (beatF % 8 - 6) / 2;
        y = d.feet - Math.sin(k * Math.PI) * (d.star ? 22 : 14);
        ang = 0;
      }
      sy = 1 - (1 - hop) * 0.06;              // si schiaccia quando atterra
      d.img.setPosition(d.x, y).setAngle(ang).setScale(d.scale, d.scale * sy);
    }
    // occhiali che seguono la testa di Aurelio
    if (this.glasses) {
      const a = this.aurelio.img, r = Phaser.Math.DegToRad(a.angle), up = a.displayHeight - 9 * a.scaleY;
      this.glasses.setPosition(a.x + Math.sin(r) * up, a.y - Math.cos(r) * up).setAngle(a.angle);
    }

    // Carlos: otto sopra la pista, ali che sbattono
    const ct = t / 1000;
    this.carlos.setPosition(W / 2 + Math.sin(ct * 0.9) * 100, 126 + Math.sin(ct * 1.8) * 10)
      .setFlipX(Math.cos(ct * 0.9) < 0).setTexture(Math.floor(t / 140) % 2 ? 'carlos_giu' : 'carlos');

    this.drawLights(t);
  }

  onBeat(beat) {
    this.drawFloor(beat);
    // a ogni battito alcuni si girano dall'altra parte; Antonio alterna i passi
    for (const d of this.dancers) {
      if (d.key === 'antonio_ballo1') d.img.setTexture(beat % 2 ? 'antonio_ballo2' : 'antonio_ballo1');
      else if (!d.star && (beat + d.i) % 4 === 0) d.img.setFlipX(!d.img.flipX);
      else if (d.star && beat % 8 === 7) d.img.setFlipX(!d.img.flipX);
    }
  }

  drawFloor(beat) {
    const g = this.floor.clear();
    const cols = [0x0c1650, 0x1b3cff, 0x00a8ff, 0x4a2aff, 0x0a1440, 0x2a6aff];
    for (const p of this.tiles) {
      const c = cols[Math.floor(p.k * 97 + beat * (1 + p.k * 3)) % cols.length];
      g.fillStyle(c, 0.85).fillRect(p.x + 1, p.y + 1, 28, 28);
    }
    g.fillStyle(0x05071a, 0.35).fillRect(0, 176, W, 22);   // il fondo della pista più scuro
  }

  drawLights(t) {
    const g = this.beams.clear(), pulse = 0.75 + 0.25 * Math.cos((t / BEAT) * Math.PI * 2);
    for (const s of this.sources) {
      const a = Math.PI / 2 + Math.sin(t * s.sp + s.ph) * 0.75, w = 0.11, L = 520;
      g.fillStyle(s.col, 0.16 * pulse);
      g.fillTriangle(s.x, -4, s.x + Math.cos(a - w) * L, -4 + Math.sin(a - w) * L, s.x + Math.cos(a + w) * L, -4 + Math.sin(a + w) * L);
    }
    // occhio di bue blu su Aurelio
    const sp = this.spot.clear(), ax = this.aurelio.img.x;
    sp.fillStyle(0x3a7cff, 0.22).fillTriangle(W / 2 - 10, -4, ax - 46, AUR_Y + 4, ax + 46, AUR_Y + 4);
    sp.fillStyle(0x6ab0ff, 0.35).fillEllipse(ax, AUR_Y + 2, 96, 14);

    // palla a specchi che gira
    const b = this.ball.clear(), rot = t / 600;
    b.fillStyle(0x1a1423).fillCircle(W / 2, 22, 12);
    b.fillStyle(0x8a8aa0).fillCircle(W / 2, 22, 11);
    for (let yy = -9; yy <= 9; yy += 3) for (let xx = -9; xx <= 9; xx += 3) {
      if (xx * xx + yy * yy > 90) continue;
      const lit = Math.sin(xx * 0.7 + yy * 1.3 + rot * 3) > 0.4;
      b.fillStyle(lit ? 0xffffff : (Math.sin(xx + yy + rot) > 0 ? 0x6ab0ff : 0x4a4a70)).fillRect(W / 2 + xx - 1, 22 + yy - 1, 2, 2);
    }
    // riflessi che girano per la sala
    const d = this.dots.clear();
    for (const s of this.specks) {
      const a = s.a + rot * 0.4 * s.s, x = W / 2 + Math.cos(a) * s.r, y = 22 + Math.abs(Math.sin(a)) * s.r * 0.9;
      if (y > H) continue;
      d.fillStyle(Math.sin(a * 3) > 0 ? 0x8ac8ff : 0x2a5cff, 0.7).fillRect(x, y, 2, 2);
    }
  }

  // Musica da discoteca originale (120 BPM): cassa dritta, charleston aperto, basso in ottava, accordi
  music() {
    const step = BEAT / 2, now = sfx.now();
    const BASS = [45, 45, 41, 41, 43, 43, 40, 40];          // La - Fa - Sol - Mi (una per battuta di 4)
    const STAB = [[69, 72, 76], [65, 69, 72], [67, 71, 74], [64, 68, 71]];
    while (this.mStep * step < this.t + 150) {
      const s = this.mStep++, at = s * step;
      if (now === null || at < this.t - 30) continue;
      const when = now + Math.max(0, at - this.t) / 1000;
      const b = Math.floor(s / 2), bar = Math.floor(b / 4) % 4, root = BASS[bar * 2];
      if (s % 2 === 0) {
        sfx.kickAt(when, 0.11);
        sfx.noteAt(root, when, 0.2, 'triangle', 0.08);
        if (b % 2 === 1) sfx.noiseAt(when, 0.07, 1600, 0.04);      // battito di mani
      } else {
        sfx.noiseAt(when, 0.06, 8000, 0.025);                      // charleston aperto in levare
        sfx.noteAt(root + 12, when, 0.18, 'triangle', 0.06);
        if (b % 4 === 1 || b % 4 === 3) for (const n of STAB[bar]) sfx.noteAt(n, when, 0.12, 'square', 0.016);
      }
    }
  }
}
