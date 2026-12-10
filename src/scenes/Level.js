import { W, H, txt, PLAYER_Y, FOG_R, save } from '../util.js';
import { sfx } from '../sfx.js';
import { FRIENDS, BOOSTERS, OBSTACLES, CRUTCHES, DONKEY, LEVEL, SPAWN_WEIGHTS, BOSS, MONTAGNA, NEBBIA, PORTAFOGLIO, KARAOKE, CHEERS, SOLODIECI, BURRACO, PALOMA, HASHIMURI, UNIQLO } from '../data/characters.js';
import { makeHashimuriTex } from './MiniHashimuri.js';
import { makeUniqloTex } from './MiniUniqlo.js';

const pick = arr => arr[Math.floor(Math.random() * arr.length)];

export class Level extends Phaser.Scene {
  constructor() { super('Level'); }

  init(data) { this.testCorteo = !!data?.testCorteo; }   // link di prova ?mini=corteo

  create() {
    this.elapsed = 0; this.distance = 0; this.bonus = 0; this.lives = LEVEL.startLives;
    this.effects = {}; this.hurtMs = 0; this.spawnMs = 600; this.pendingBirre = 0;
    this.friendsFound = []; this.beaten = []; this.nextFriendAt = 9000; this.lastFriend = null;
    this.boss = null; this.nextBossAt = BOSS.firstAt; this.bossLine = null; this.ticketPunch = false;
    this.frozen = false; this.ended = false;
    this.camparino = false; // diventa true solo dopo aver battuto Antonio in QUESTA partita: spritz -> camparini
    // Hashimuri (Carlos): none -> waiting (dopo il 4° amico) -> abducting (Carlos rapisce Aurelio) -> playing -> done | missed (= torna come epilogo)
    this.hashi = 'none'; this.hashiAt = 0; this.thief = null;
    makeHashimuriTex(this);
    // Operazione Uniqlo (easter egg): none -> waiting (dopo il 3° amico) -> corteo -> playing -> done. Una volta per partita.
    this.uniqlo = 'none'; this.uniqloAt = 0; this.corteo = null; this.leaflets = [];
    this.cool = false;   // vinto Operazione Uniqlo: occhiali da sole su Aurelio per il resto della partita
    makeUniqloTex(this);

    this.bg = this.add.tileSprite(W / 2, H / 2, W, H, 'road');
    this.items = this.physics.add.group();

    this.player = this.physics.add.sprite(W / 2, PLAYER_Y, 'aurelio').setScale(2).setDepth(5);
    this.player.body.setSize(12, 20).setOffset(3, 4);
    this.racket = this.add.image(0, 0, 'racchetta').setScale(1.6).setDepth(6).setVisible(false);
    this.mic = this.add.image(0, 0, 'microfono').setScale(1.4).setDepth(6).setVisible(false);
    this.ticket = this.add.image(0, 0, 'biglietto').setScale(1.4).setDepth(6).setVisible(false); // biglietto della metro (c'è la Maggipinto)
    this.dimK = 0; // quanto è oscurato lo scenario (0-1) mentre c'è la Maggipinto
    this.waveMs = 0; this.shoutMs = 0; this.shoutIdx = 0;
    this.crutches = this.add.image(0, 0, 'stampelle').setScale(2).setDepth(4).setVisible(false);
    this.donkey = this.add.image(0, 0, 'asino').setScale(3).setDepth(6).setVisible(false);
    this.fanImg = this.add.image(0, 0, 'ventilatore').setScale(2).setDepth(7).setVisible(false);
    this.fogImg = this.add.image(W / 2, PLAYER_Y, 'nebbia').setDepth(15).setAlpha(0); this.fogAlpha = 0;
    // occhiali da sole: seguono Aurelio anche quando il gioco è fermo (rapimento di Carlos ecc.)
    this.coolImg = this.add.image(0, 0, 'ul_occhiali_aur').setScale(2).setDepth(5.05).setVisible(false);
    this.events.on('postupdate', this.updateCool, this);
    this.events.once('shutdown', () => this.events.off('postupdate', this.updateCool, this));

    // Controlli: trascina il dito (o tieni premuto) per spostarti; frecce su PC
    this.targetX = null;
    this.pausedGame = false;
    this.input.on('pointerdown', p => {
      if (this.pausedGame) { if (Date.now() - this.pausedAt > 300) this.resumeGame(); return; }
      if (p.y < 28 && p.x > W - 30 && !this.frozen && !this.ended) { this.pauseGame(); return; }   // pulsante pausa
      this.targetX = p.x;
    });
    this.input.on('pointermove', p => { if (p.isDown && !this.pausedGame) this.targetX = p.x; });
    this.input.on('pointerup', () => { this.targetX = null; });
    this.keys = this.input.keyboard?.createCursorKeys();
    this.input.keyboard?.on('keydown-P', () => { if (this.pausedGame) this.resumeGame(); else this.pauseGame(); });
    // se si cambia app o si spegne lo schermo, il gioco va in pausa da solo
    const onHidden = () => this.pauseGame();
    this.game.events.on('hidden', onHidden);
    this.events.once('shutdown', () => this.game.events.off('hidden', onHidden));

    this.physics.add.overlap(this.player, this.items, (pl, it) => this.onTouch(it));

    // Sci-blaster: gli sci sparati abbattono pizze e rocce
    this.shots = this.physics.add.group(); this.shootMs = 0;
    this.physics.add.overlap(this.shots, this.items, (sh, it) => {
      if (!sh.active || !it.active || !OBSTACLES[it.kind]) return;
      sh.destroy(); this.smash(it, 'BAM!');
    });

    // Ritorno da un mini-gioco
    const onResume = (sys, data) => this.onMiniDone(data);
    this.events.on('resume', onResume);
    this.events.once('shutdown', () => this.events.off('resume', onResume));

    // HUD
    this.add.rectangle(W / 2, 12, W, 24, 0x1a1423, 0.6).setDepth(20);
    this.scoreText = txt(this, 8, 12, '0', 8, '#f4d03f', 0).setOrigin(0, 0.5).setDepth(21);
    this.hearts = [];
    for (let i = 0; i < LEVEL.maxLives; i++) this.hearts.push(this.add.image(W - 32 - i * 13, 12, 'cuore').setScale(1.3).setDepth(21));
    // pulsante pausa (in alto a destra, solo nel livello principale)
    const pb = this.add.graphics().setDepth(21);
    pb.fillStyle(0x1a1423, 0.8).fillRect(W - 21, 3, 18, 18).lineStyle(1, 0xc8b49a).strokeRect(W - 21, 3, 18, 18);
    pb.fillStyle(0xf4f1ea).fillRect(W - 16, 7, 3, 10).fillRect(W - 11, 7, 3, 10);
    this.effectText = txt(this, W / 2, 62, '', 7, '#bfe3f0').setDepth(21).setWordWrapWidth(W - 20).setOrigin(0.5, 0);

    // Leggenda amici: facce scure finché non li batti, poi si colorano
    const fk = Object.keys(FRIENDS);
    this.add.rectangle(6, 30, fk.length * 19 + 6, 22, 0x1a1423, 0.55).setOrigin(0, 0).setDepth(20);
    this.legend = {};
    fk.forEach((k, i) => {
      this.legend[k] = this.add.image(18 + i * 19, 41, k).setDepth(21).setTint(0x2a2a2a).setAlpha(0.8);
    });
    this.refreshHearts();

    // Leggenda iniziale: il gioco parte al primo tocco
    this.frozen = true; this.physics.pause();
    this.showStartLegend();
  }

  // icona alta circa h px, qualunque sia la dimensione dello sprite
  icon(x, y, key, h = 20) { const im = this.add.image(x, y, key); return im.setScale(h / im.height); }

  showStartLegend() {
    const g = this.add.container(0, 0).setDepth(40);
    const top = H / 2 - 150;
    g.add(this.add.rectangle(W / 2, H / 2 - 4, W - 20, 332, 0x1a1423, 0.93).setStrokeStyle(3, 0xf4d03f));
    g.add(txt(this, W / 2, top + 14, 'COME SI GIOCA', 11, '#f4d03f'));
    const row = (y, key, label, col) => {
      g.add(this.icon(56, y, key, 22));
      g.add(txt(this, 78, y, label, 8, col, 0).setOrigin(0, 0.5));
    };
    g.add(txt(this, W / 2, top + 42, 'EVITA', 9, '#ff6b5b'));
    row(top + 66, 'pizza', 'PIZZA DI HAKIM', '#ffffff');
    row(top + 94, 'roccia', 'RETREAT AZIENDALE', '#ffffff');
    g.add(txt(this, W / 2, top + 124, 'PRENDI', 9, '#8bd650'));
    row(top + 148, 'microfono', 'KARAOKE', '#ffffff');
    row(top + 176, 'racchetta', 'RACCHETTA', '#ffffff');
    // drink: solo le icone di spritz e birra, senza nomi
    g.add(this.icon(44, top + 206, 'spritz', 22));
    g.add(this.icon(68, top + 206, 'birra', 22));
    g.add(txt(this, 86, top + 206, 'BEVI LUNGO LA VIA!', 8, '#ffffff', 0).setOrigin(0, 0.5));
    g.add(txt(this, W / 2, top + 240, 'BATTI TUTTI GLI AMICI!', 9, '#f4d03f'));
    const fk = Object.keys(FRIENDS);
    fk.forEach((k, i) => g.add(this.icon(W / 2 + (i - (fk.length - 1) / 2) * 30, top + 268, k, 24)));
    const go = txt(this, W / 2, top + 306, 'TOCCA PER INIZIARE', 8, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.3, duration: 450, yoyo: true, repeat: -1 });
    let started = false;
    const start = () => {
      if (started) return; started = true;
      g.destroy(); this.targetX = null;
      this.frozen = false; this.physics.resume();
      this.showSign();
      if (this.testCorteo) {   // link di prova: 3 amici già battuti, il corteo arriva subito
        ['javier', 'francesco', 'sergio'].forEach(k => this.markBeaten(k));
        this.uniqloAt = this.elapsed + 2500;
      }
    };
    this.time.delayedCall(300, () => {   // piccolo ritardo: evita di saltare la leggenda per sbaglio
      this.input.once('pointerup', start);
      this.input.keyboard?.once('keydown', start);
    });
  }

  // Cartello stradale: siamo in viale Lombardia
  showSign() {
    const sign = this.add.container(W / 2, H / 2 - 50).setDepth(30);
    sign.add(this.add.rectangle(0, 0, 250, 56, 0xf4f1ea).setStrokeStyle(3, 0x1a1423));
    sign.add(this.add.text(0, -8, 'VIALE LOMBARDIA', { fontFamily: 'PressStart', fontSize: '14px', color: '#1a1423' }).setOrigin(0.5).setResolution(4));
    sign.add(this.add.text(0, 14, 'MILANO', { fontFamily: 'PressStart', fontSize: '9px', color: '#5a4030' }).setOrigin(0.5).setResolution(4));
    const hint = txt(this, W / 2, H - 50, 'TRASCINA QUI\nIL DITO', 9).setDepth(30);
    this.tweens.add({ targets: [hint, sign], alpha: 0, delay: 2500, duration: 600, onComplete: () => { hint.destroy(); sign.destroy(); } });
  }

  // Leggenda della Maggipinto (solo alla sua prima entrata): il gioco si ferma finché non tocchi
  showBossLegend() {
    if (this.ended) return;
    this.frozen = true; this.physics.pause(); this.targetX = null;
    const g = this.add.container(0, 0).setDepth(40);
    const y = H / 2 + 10;
    g.add(this.add.rectangle(W / 2, y, W - 30, 136, 0x1a1423, 0.93).setStrokeStyle(2, 0xff9ecb));
    g.add(txt(this, W / 2, y - 50, 'EVITA LE TENTAZIONI!', 8, '#ff6b5b'));
    ['invito', 'pizza', 'focaccia', 'panzerotto'].forEach((k, i) => g.add(this.icon(W / 2 + (i - 1.5) * 34, y - 26, k, 20)));
    g.add(this.icon(36, y + 14, 'metro', 24));
    g.add(txt(this, 54, y + 14, 'PRENDI LA METRO\nPER SCAPPARE!', 8, '#8bd650', 0).setOrigin(0, 0.5));
    const go = txt(this, W / 2, y + 50, 'TOCCA PER CONTINUARE', 7, '#f08a24');
    g.add(go); this.tweens.add({ targets: go, alpha: 0.3, duration: 450, yoyo: true, repeat: -1 });
    let done = false;
    const resume = () => {
      if (done) return; done = true;
      g.destroy(); this.targetX = null;
      if (this.ended) return;
      this.frozen = false; this.physics.resume();
    };
    // si chiude solo con un tocco nuovo (un dito già appoggiato che si alza non conta)
    this.time.delayedCall(500, () => {
      this.input.once('pointerdown', resume);
      this.input.keyboard?.once('keydown', resume);
    });
  }

  // ---------- ciclo di gioco ----------
  update(t, dt) {
    if (this.frozen || this.ended) return;
    this.elapsed += dt;

    const fall = this.fallSpeed();
    this.bg.tilePositionY -= fall * dt / 1000;
    const mult = this.effects.double ? 2 : 1;
    this.distance += fall * dt / 1000 / 12 * mult;
    this.scoreText.setText(String(this.score()));

    this.movePlayer(dt);
    this.tickEffects(dt);
    this.updateShots(dt);
    this.updateFanFog(dt);
    this.updateKaraoke(dt);
    this.updateAuras();
    // Sbronza (malus di Francesco): lo schermo ondeggia
    const sb = this.effects.sbronza ? Math.min(1, this.effects.sbronza / 800) : 0;
    this.cameras.main.setRotation(Math.sin(this.elapsed / 500) * 0.045 * sb);

    this.updateLeaflets(dt, fall);
    if (this.corteo) this.updateCorteo(dt);
    else {
      // Comparsa oggetti
      this.spawnMs -= dt;
      if (this.spawnMs <= 0) {
        if (this.boss && !this.boss.leaving) { this.spawnRandom(fall, BOSS.weights); this.spawnMs = BOSS.spawnEvery / BOSS.speedUp; }
        else { this.spawnRandom(fall); this.spawnMs = Math.max(450, 950 - this.elapsed / 1000 * 9); }
      }
      const friendFalling = this.items.getChildren().some(i => i.kind === 'friend');
      // mentre c'è la Maggipinto (o sta per arrivare il corteo) non arrivano amici
      if (!this.boss && this.uniqlo !== 'waiting' && this.elapsed >= this.nextFriendAt && !friendFalling) {
        this.spawnFriend(fall);
        this.nextFriendAt = this.elapsed + 14000;
      }
      if (!this.boss && this.uniqlo !== 'waiting' && this.elapsed >= this.nextBossAt) this.startBoss();
      // Operazione Uniqlo: il corteo invade il viale (dopo il 3° amico, mai con la Maggipinto o un amico in caduta)
      if (this.uniqlo === 'waiting' && !this.boss && this.elapsed >= this.uniqloAt && !friendFalling) this.startCorteo();
      // Carlos rapisce Aurelio e lo porta all'Hashimuri (dopo il 4° amico battuto, mai mentre c'è la Maggipinto)
      else if (this.hashi === 'waiting' && this.uniqlo !== 'waiting' && !this.boss && this.elapsed >= this.hashiAt && !friendFalling) { this.abduct(false); return; }
    }
    this.updateThief(dt);
    if (this.boss) this.updateBoss(t, dt, fall);
    this.updateDim(dt);

    // Pulizia oggetti usciti dallo schermo (+ puzza della pizza animata)
    const stink = Math.floor(this.elapsed / 260) % 2 ? 'pizza_b' : 'pizza';
    for (const it of [...this.items.getChildren()]) {
      if (it.kind === 'pizza' && it.texture.key !== stink) it.setTexture(stink);
      if (it.y > H + 40 || it.y < -90) it.destroy();
    }
  }

  fallSpeed() { return Math.min(LEVEL.startSpeed + this.elapsed / 1000 * LEVEL.accel, LEVEL.maxSpeed) * (this.boss && !this.boss.leaving ? BOSS.speedUp : 1) * this.corteoK(); }
  score() { return Math.floor(this.distance) + this.bonus; }

  movePlayer(dt) {
    const p = this.player;
    let speed = 280 * (this.effects.speed ? 1.7 : 1);
    if (this.effects.crutches) speed *= CRUTCHES.speed;
    if (this.effects.riding) speed *= DONKEY.rideSpeed;
    else if (this.effects.wide) speed *= DONKEY.wideSpeed;
    if (this.effects.doms) speed *= 0.75;   // DOMS di Sergio: braccia a pezzi, si muove più lento
    if (this.effects.stuck) speed = 0;
    if (this.corteo) speed *= this.corteo.t >= UNIQLO.corteo.controlUntil ? 0 : this.corteoK();   // il corteo lo rallenta fino a fermarlo
    const step = speed * dt / 1000;
    if (this.keys?.left.isDown) p.x -= step;
    else if (this.keys?.right.isDown) p.x += step;
    else if (this.targetX !== null) {
      const dx = this.targetX - p.x;
      p.x += Math.sign(dx) * Math.min(Math.abs(dx), step);
    }
    if (this.effects.riding) p.x += Math.sin(this.elapsed / 300) * 60 * dt / 1000; // l'asino va un po' dove vuole lui
    if (this.effects.sbronza) p.x += Math.sin(this.elapsed / 420) * 90 * dt / 1000;  // sbronzo: sbanda da solo
    p.x = Phaser.Math.Clamp(p.x, 34, W - 34);

    // Gambe larghe dopo l'asino: occupa più spazio
    const wide = !!this.effects.wide;
    if (wide !== this.isWide) {
      this.isWide = wide;
      p.setTexture(wide ? 'aurelio_larghe' : 'aurelio');
      if (wide) p.body.setSize(18, 20).setOffset(3, 4); else p.body.setSize(12, 20).setOffset(3, 4);
    }
    if (wide) p.setAngle(Math.sin(this.elapsed / 120) * 6); else p.setAngle(0);

    // Stampelle rosse: Aurelio zoppica
    const lame = !!this.effects.crutches;
    this.crutches.setVisible(lame);
    if (lame) {
      const hop = Math.abs(Math.sin(this.elapsed / 140)) * 3;
      p.y = PLAYER_Y - hop;
      this.crutches.setPosition(p.x, PLAYER_Y + 7 - hop * 0.3).setAngle(Math.sin(this.elapsed / 140) * 4);
    } else p.y = PLAYER_Y;

    // In groppa all'asino
    const riding = !!this.effects.riding;
    this.donkey.setVisible(riding);
    if (riding) {
      const bob = Math.abs(Math.sin(this.elapsed / 110)) * 3;
      p.y = PLAYER_Y - 22 - bob;
      this.donkey.setPosition(p.x - 4, PLAYER_Y + 12 - bob * 0.3).setFlipX(Math.sin(this.elapsed / 300) < 0);
    }
    p.setFlipX(this.targetX !== null && this.targetX < p.x - 2);

    this.racket.setVisible(!!this.effects.padel);
    if (this.effects.padel) this.racket.setPosition(p.x + 20, p.y - 10).setAngle(Math.sin(this.elapsed / 80) * 25);
    this.mic.setVisible(!!this.effects.karaoke);
    if (this.effects.karaoke) this.mic.setPosition(p.x - 16, p.y - 6).setAngle(-20 + Math.sin(this.elapsed / 90) * 10);
    // Maggipinto in giro: Aurelio tiene pronto il biglietto della metro
    const tk = !!(this.boss && !this.boss.leaving);
    this.ticket.setVisible(tk);
    if (tk) {
      const side = this.effects.karaoke ? 1 : -1;
      if (!this.ticketPunch) this.ticket.setPosition(p.x + side * 17, p.y + 2 + Math.sin(this.elapsed / 200) * 1.5).setAngle(side * 15);
    }

    // Lampeggio quando colpito / invincibile
    if (this.hurtMs > 0) { this.hurtMs -= dt; p.setAlpha(Math.floor(this.hurtMs / 80) % 2 ? 0.3 : 1); }
    else p.setAlpha(1);
    if (this.effects.invincible) p.setTint(Math.floor(this.elapsed / 90) % 2 ? 0xffe066 : 0xffffff);
    else if (this.effects.stuck) p.setTint(0x8899ff);
    else p.clearTint();
  }

  tickEffects(dt) {
    const labels = { riding: 'ASINO', wide: 'GAMBE LARGHE', speed: 'TURBO', double: 'x2', invincible: 'INVINCIBILE', padel: 'PADEL', karaoke: 'KARAOKE', stuck: 'SUL DIVANO', sbronza: 'SBRONZA', crutches: 'STAMPELLE', ski: 'SCI-BLASTER', fan: 'VENTILATORE', fog: 'NEBBIA', doms: 'DOMS', carlos: 'CARLOS LADRO' };
    const active = [];
    for (const k of Object.keys(this.effects)) {
      this.effects[k] -= dt;
      if (this.effects[k] <= 0) {
        delete this.effects[k];
        if (k === 'riding') { // scende dall'asino... a gambe larghe
          this.effects.wide = DONKEY.wideMs;
          this.floatText(this.player.x, this.player.y - 40, 'AHI, LE GAMBE...', '#ff9ecb');
        }
      }
      else active.push(labels[k] + ' ' + Math.ceil(this.effects[k] / 1000));
    }
    this.effectText.setText(active.join('  '));
  }

  // ---------- comparsa ----------
  spawnRandom(fall, weights = SPAWN_WEIGHTS) {
    const entries = Object.entries(weights);
    let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
    let kind = entries[0][0];
    for (const [k, w] of entries) { if ((r -= w) < 0) { kind = k; break; } }
    if (this.pendingBirre > 0 && weights === SPAWN_WEIGHTS) { kind = 'birra'; this.pendingBirre--; }
    const tex = kind === 'spritz' && this.camparino ? 'camparino' : kind;
    const it = this.items.create(Phaser.Math.Between(40, W - 40), -20, tex).setScale(kind === 'asino' ? 2.5 : 2);
    it.kind = kind; it.seed = Math.random() * 1000;
    it.setVelocityY(fall * Phaser.Math.FloatBetween(0.9, 1.1));
    if (kind === 'pizza') it.body.setSize(12, 12).setOffset(1, 9); // la puzza non conta come ostacolo
    if (kind === 'asino') it.body.setSize(18, 10).setOffset(2, 4);
    if (kind === 'metro') it.body.setSize(12, 12).setOffset(1, 1);   // conta il cartello, non il palo
    if (BOOSTERS[kind]?.aura) this.addAura(it, tex, BOOSTERS[kind].aura);
    if (kind === 'paloma') this.addAura(it, tex, PALOMA.aura);
  }

  // Racchetta e microfono: alone colorato e oggetto che gira sull'asse verticale.
  // L'oggetto "vero" (quello che si prende) resta invisibile; si vedono la copia che gira e l'alone.
  addAura(it, tex, color) {
    it.setVisible(false);
    it.auraImg = this.add.image(it.x, it.y, 'aura').setTint(color).setDepth(1).setBlendMode(Phaser.BlendModes.ADD);
    it.vis = this.add.image(it.x, it.y, tex).setScale(2).setDepth(2);
    it.once('destroy', () => { it.auraImg.destroy(); it.vis.destroy(); });
  }

  updateAuras() {
    for (const it of this.items.getChildren()) {
      if (!it.vis) continue;
      const c = Math.cos(this.elapsed / (it.spinMs || 220) + it.seed), vs = it.visScale || 2;
      it.vis.setPosition(it.x, it.y).setScale(vs * Math.max(0.12, Math.abs(c)), vs).setFlipX(c < 0);
      const pulse = Math.sin(this.elapsed / 180 + it.seed);
      it.auraImg.setPosition(it.x, it.y).setScale((it.auraScale || 1.7) + pulse * 0.15 * (it.auraScale || 1.7) / 1.7).setAlpha(0.65 + pulse * 0.15);
      if (it.label) it.label.setPosition(it.x, it.y - it.displayHeight / 2 - 12).setAlpha(Math.floor(this.elapsed / 300) % 2 ? 1 : 0.6);
    }
  }

  // Karaoke: Aurelio canta, le onde d'urto rompono pizze, rocce, asini e inviti nel raggio vicino
  updateKaraoke(dt) {
    if (!this.effects.karaoke || this.frozen) return;
    const p = this.player;
    this.shoutMs -= dt;
    if (this.shoutMs <= 0) {
      this.shoutMs = KARAOKE.shoutEvery;
      const line = KARAOKE.lines[this.shoutIdx++ % KARAOKE.lines.length];
      this.floatText(p.x, p.y - 50, line, '#ff9ecb');
      sfx.sing();
    }
    this.waveMs -= dt;
    if (this.waveMs > 0) return;
    this.waveMs = KARAOKE.waveEvery;
    sfx.wave();
    for (const [delay, col] of [[0, 0xff9ecb], [120, 0xffffff]]) {
      const ring = this.add.circle(p.x, p.y - 4, 8).setStrokeStyle(2, col, 0.9).setDepth(6);
      this.tweens.add({ targets: ring, scale: KARAOKE.radius / 8, alpha: 0, delay, duration: 380, onComplete: () => ring.destroy() });
    }
    for (const it of [...this.items.getChildren()]) {
      if (!it.active || it.reflected || !(OBSTACLES[it.kind] || it.kind === 'invito')) continue;
      if (Phaser.Math.Distance.Between(p.x, p.y, it.x, it.y) <= KARAOKE.radius) this.smash(it, 'CRASH!');
    }
  }

  spawnFriend(fall) {
    let left = Object.keys(FRIENDS).filter(k => !this.beaten.includes(k));
    if (!left.length) return;
    // finché restano almeno 2 amici da battere, non torna quello appena preso
    if (left.length >= 2) left = left.filter(k => k !== this.lastFriend);
    const key = pick(left);
    const it = this.items.create(Phaser.Math.Between(50, W - 50), -24, key).setScale(2.2).setDepth(3);
    it.kind = 'friend'; it.friend = key;
    it.setVelocityY(fall * 0.75);
    this.tweens.add({ targets: it, scale: 2.6, duration: 300, yoyo: true, repeat: -1 });
  }

  // ---------- contatti ----------
  onTouch(it) {
    if (this.frozen || this.ended || !it.active || it.reflected || it.bounced) return;
    if (this.corteo) return;   // durante il corteo gli oggetti rimasti non fanno niente
    const k = it.kind;

    if (OBSTACLES[k]) {
      if (this.effects.padel) { this.smash(it, 'SMASH!'); return; }
      if (this.effects.karaoke) { this.smash(it, 'CRASH!'); return; }
      if (this.effects.invincible) { this.smash(it, 'OLE!'); return; }
      if (this.hurtMs > 0) return;
      if (OBSTACLES[k].donkey) { // l'asino non toglie vite: ti carica in groppa
        if (this.effects.riding) return;
        delete this.effects.wide;
        this.effects.riding = DONKEY.rideMs; this.hurtMs = 600; sfx.hit();
        this.floatText(it.x, it.y, OBSTACLES[k].label, '#ff9ecb');
        it.destroy();
        return;
      }
      this.lives--; this.hurtMs = 1200; this.refreshHearts();
      this.cameras.main.shake(150, 0.01); sfx.hit();
      this.floatText(it.x, it.y, OBSTACLES[k].label, '#ff6b5b');
      if (OBSTACLES[k].crutches) {
        this.effects.crutches = CRUTCHES.ms;
        this.time.delayedCall(450, () => this.floatText(this.player.x, this.player.y - 44, CRUTCHES.label, '#ff9ecb'));
      }
      it.destroy();
      if (this.lives <= 0) this.gameOver();
      return;
    }

    if (k === 'paloma') {   // la più rara: +1 vita (anche con i DOMS, è troppo preziosa)
      sfx.win();
      if (this.lives < LEVEL.maxLives) {
        this.lives++; this.refreshHearts();
        const h = this.hearts[this.lives - 1];
        this.tweens.add({ targets: h, scale: 2.6, duration: 180, yoyo: true, repeat: 1 });
        this.floatText(it.x, it.y, PALOMA.label, '#7fffd4');
      } else {
        this.addBonus(PALOMA.fullPoints);
        this.floatText(it.x, it.y, PALOMA.fullLabel, '#7fffd4');
      }
      it.destroy();
      return;
    }

    if (BOOSTERS[k]) {
      if (this.effects.doms) { // DOMS: non riesce a prendere cibo e drink, gli rimbalzano via
        it.bounced = true; it.setVelocity(Phaser.Math.Between(-160, 160), -260);
        if (!this.nopuedoMs || this.elapsed > this.nopuedoMs) { this.nopuedoMs = this.elapsed + 1500; this.floatText(this.player.x, this.player.y - 40, 'NO PUEDO COMER', '#ff9ecb'); }
        return;
      }
      const b = BOOSTERS[k];
      this.effects[b.effect] = b.ms;
      if (b.effect === 'padel' || b.effect === 'invincible' || b.effect === 'karaoke') delete this.effects.stuck;
      if (b.effect === 'karaoke') { this.shoutMs = 0; this.waveMs = 0; }
      this.addBonus(15); sfx.boost();
      this.floatText(it.x, it.y, k === 'spritz' && this.camparino ? b.camparino : b.label, '#f4d03f');
      it.destroy();
      return;
    }

    if (k === 'friend') {
      const f = it.friend; it.destroy(); this.lastFriend = f;
      if (!this.friendsFound.includes(f)) this.friendsFound.push(f);
      this.addBonus(100); sfx.friend();
      if (FRIENDS[f].scene) this.startMini(f);
      else this.showFriendBanner(f); // mini-gioco non ancora pronto: per ora vale come battuto
      return;
    }

    if (k === 'metro') {   // fermata della metro: Aurelio timbra e scappa, la Maggipinto perde un cuore
      it.destroy();
      if (!this.boss || this.boss.leaving) return;
      this.addBonus(BOSS.metroPoints); sfx.coin();
      this.floatText(this.player.x, this.player.y - 40, pick(BOSS.metroLines) + '!', '#f4d03f');
      this.punchTicket();
      this.bossHit();
      return;
    }

    if (k === 'focaccia' || k === 'panzerotto') {   // Aurelio non resiste: la Maggipinto recupera un cuore
      it.destroy();
      sfx.pick();
      this.floatText(it.x, it.y, BOSS.foodLabel[k], '#f08a24');
      if (!this.boss || this.boss.leaving) return;
      this.bossSay(BOSS.foodLine, true);
      if (this.boss.lives < BOSS.lives) { this.boss.lives++; this.refreshBossHearts(true); }
      return;
    }

    if (k === 'invito') {
      if (this.effects.padel) { // rimando al mittente!
        it.reflected = true; it.setVelocity((this.boss ? (this.boss.x - it.x) : 0) * 2, -380);
        sfx.smash(); this.floatText(it.x, it.y, 'RISPEDITO!', '#f4d03f');
        return;
      }
      if (this.effects.invincible || this.effects.karaoke) { this.smash(it, 'NO GRAZIE!'); return; }
      this.effects.stuck = 2000; sfx.hit();
      this.floatText(this.player.x, this.player.y - 40, pick(BOSS.hitLines), '#ff9ecb');
      it.destroy();
    }
  }

  smash(it, label) {
    this.addBonus(25); sfx.smash();
    this.floatText(it.x, it.y, label, '#ffffff');
    const e = this.add.particles(it.x, it.y, 'spark', { speed: { min: 60, max: 160 }, lifespan: 350, quantity: 12, emitting: false });
    e.explode(12); this.time.delayedCall(400, () => e.destroy());
    it.destroy();
  }

  addBonus(n) { this.bonus += this.effects.double ? n * 2 : n; }

  refreshHearts() {   // cuori pieni = vite; quelli scuri = vite che si possono ancora recuperare
    this.hearts.forEach((h, i) => { if (i < this.lives) h.clearTint().setAlpha(1); else h.setTint(0x3a3040).setAlpha(0.6); });
  }

  floatText(x, y, s, color) {
    const t = txt(this, Phaser.Math.Clamp(x, 70, W - 70), y, s, 7, color).setDepth(25);
    this.tweens.add({ targets: t, y: y - 36, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  // ---------- amici: annuncio mini-gioco ----------
  showFriendBanner(key) {
    const f = FRIENDS[key];
    this.frozen = true; this.physics.pause(); this.targetX = null;
    const g = this.add.container(0, 0).setDepth(40);
    g.add(this.add.rectangle(W / 2, H / 2, W - 30, 220, 0x1a1423, 0.95).setStrokeStyle(3, 0xf4d03f));
    g.add(this.add.image(W / 2, H / 2 - 60, key).setScale(4));
    g.add(txt(this, W / 2, H / 2, f.name + '!', 14, '#f4d03f'));
    g.add(txt(this, W / 2, H / 2 + 24, '"' + f.line + '"', 7, '#ffffff'));
    g.add(txt(this, W / 2, H / 2 + 50, 'MINI-GIOCO: ' + f.game, 7, '#bfe3f0'));
    g.add(txt(this, W / 2, H / 2 + 72, 'IN ARRIVO: PER ORA\nLO BATTI GRATIS', 7, '#f08a24'));
    g.setAlpha(0); g.y = 30;
    this.tweens.add({ targets: g, alpha: 1, y: 0, duration: 220, ease: 'Back.out' });
    this.time.delayedCall(2200, () => {
      g.destroy(); this.frozen = false; this.physics.resume();
      this.markBeaten(key);
    });
  }

  // ---------- mini-giochi ----------
  startMini(key) {
    this.frozen = true; this.targetX = null; this.physics.pause();
    this.time.delayedCall(250, () => {
      this.scene.launch(FRIENDS[key].scene);
      this.scene.pause();
    });
  }

  onMiniDone(res) {
    this.targetX = null;
    // epilogo dell'Hashimuri finito: si va al Finale
    if (res?.mini === 'hashimuri' && res.epilogo) { this.scene.start('Finale', { score: this.score(), cool: this.cool }); return; }
    // pulisce gli ostacoli vicini ad Aurelio per non farlo colpire appena torna
    for (const it of [...this.items.getChildren()]) if (it.y > H / 2 && it.kind !== 'friend') it.destroy();
    this.hurtMs = 1200;
    this.physics.resume(); this.frozen = false;
    if (!res) return;
    const p = this.player;
    if (res.mini === 'uniqlo') {   // easter egg: fuori leggenda, niente vita in più né faccia colorata
      this.uniqlo = 'done';
      this.endCorteo();
      if (res.win) {
        const tier = res.tier || 1;
        this.cool = tier >= 2 ? 'oro' : true; this.addBonus(UNIQLO.tierPoints[tier - 1]); sfx.boost();
        this.coolImg.setTexture(tier >= 2 ? 'ul_occhiali_oro' : 'ul_occhiali_aur');
        this.floatText(p.x, p.y - 50, tier === 3 ? 'ABBRACCIO DI ANTONIO!' : tier === 2 ? "OCCHIALI D'ORO!" : 'OCCHIALI DA SOLE!', '#f4d03f');
      } else this.floatText(p.x, p.y - 50, "IL CORTEO E' PASSATO", '#c8b49a');
      return;
    }
    if (res.mini === 'hashimuri') {   // Carlos non è nella leggenda: niente vita in più né faccia colorata
      p.setPosition(W / 2, PLAYER_Y).setAngle(0).setVisible(true);   // Carlos lo riporta giù
      if (res.win) {
        this.hashi = 'done'; this.addBonus(HASHIMURI.points); sfx.boost();
        this.floatText(p.x, p.y - 50, 'HASHIMURI! +' + HASHIMURI.points, '#f4d03f');
      } else {
        this.hashi = 'missed';   // tornerà come epilogo prima del Finale
        this.effects.carlos = HASHIMURI.malusMs;
        this.floatText(p.x, p.y - 50, 'CARLOS È FURIOSO!', '#ff6b5b');
      }
      return;
    }
    if (res.mini === 'javier') {
      if (res.win) {
        const R = MONTAGNA.reward;
        this.addBonus(R.points + (res.bonus || 0));   // la vita in più è data sotto, come per tutti gli amici
        this.effects.ski = R.skiMs;
        this.floatText(p.x, p.y - 50, 'SCI-BLASTER!', '#bfe3f0');
      } else {
        this.effects.crutches = CRUTCHES.ms;
        this.floatText(p.x, p.y - 50, CRUTCHES.label, '#ff9ecb');
      }
    } else if (res.mini === 'lollo') {
      if (res.win) {
        this.addBonus(NEBBIA.reward.points);
        this.effects.fan = NEBBIA.reward.fanMs;
        this.floatText(p.x, p.y - 50, 'VENTILATORE!', '#bfe3f0');
      } else {
        this.effects.fog = NEBBIA.fogMs;
        this.floatText(p.x, p.y - 50, 'CHE NEBBIA...', '#c8b49a');
      }
    } else if (res.mini === 'francesco') {
      if (res.win) {
        this.addBonus(CHEERS.reward.points);
        this.floatText(p.x, p.y - 50, 'BURRACO!', '#f4d03f');
      } else {
        this.effects.sbronza = CHEERS.sbronzaMs;
        this.floatText(p.x, p.y - 50, 'SERATA INFINITA...', '#ff9ecb');
      }
      // free drink salvati al burraco (anche se perso): diventano birre in arrivo
      this.pendingBirre = Math.min(res.freeDrinks || 0, BURRACO.maxBirre);
    } else if (res.mini === 'sergio') {
      if (res.win) {
        this.addBonus(SOLODIECI.reward.points);
        this.effects.doms = SOLODIECI.reward.domsMs;
        this.floatText(p.x, p.y - 50, 'SOLO UN PO\' DI DOMS', '#f4d03f');
      } else {
        this.effects.doms = SOLODIECI.domsMs;
        this.floatText(p.x, p.y - 50, 'DOMS MORTALI...', '#ff9ecb');
      }
    } else if (res.mini === 'antonio') {
      if (res.win) {
        this.addBonus(PORTAFOGLIO.reward.points);
        this.camparino = true;
        for (const it of this.items.getChildren()) if (it.kind === 'spritz') it.setTexture('camparino');
        this.floatText(p.x, p.y - 50, 'CAMPARINO?', '#ff6b5b');
      } else {
        this.bonus -= Math.min(PORTAFOGLIO.losePoints, this.score());
        this.floatText(p.x, p.y - 50, 'SGRADEVOLE: -' + PORTAFOGLIO.losePoints, '#ff6b5b');
      }
    }
    if (res.win) {
      // amico battuto (tutte le fasi vinte): si recupera una vita, fino al massimo
      this.lives = Math.min(this.lives + 1, LEVEL.maxLives); this.refreshHearts();
      sfx.boost(); this.markBeaten(res.mini);
    }
  }

  // Ventilatore (premio di Lollo): soffia via di lato pizze, rocce, asini e inviti vicini
  // Nebbia (malus di Lollo): si vede solo un cerchio attorno ad Aurelio
  updateFanFog(dt) {
    const p = this.player, s = dt / 1000;
    const fan = !!this.effects.fan;
    this.fanImg.setVisible(fan);
    if (fan) {
      this.fanImg.setPosition(p.x, p.y - 44).setAngle(Math.sin(this.elapsed / 40) * 6);
      for (const it of this.items.getChildren()) {
        if (!(OBSTACLES[it.kind] || it.kind === 'invito') || it.reflected) continue;
        const dx = it.x - p.x, dy = it.y - p.y;
        if (dy > -240 && dy < 30 && Math.abs(dx) < 90) {
          it.x += (dx === 0 ? 1 : Math.sign(dx)) * 360 * s;
          if (it.x < -20 || it.x > W + 20) it.destroy();
        }
      }
      if (Math.random() < s * 14) {
        const l = this.add.rectangle(p.x + Phaser.Math.Between(-30, 30), p.y - 60, 2, 12, 0xffffff, 0.7).setDepth(6);
        this.tweens.add({ targets: l, y: l.y - 90, alpha: 0, duration: 400, onComplete: () => l.destroy() });
      }
    }
    const fogOn = !!this.effects.fog;
    const target = fogOn ? (this.effects.fog < 600 ? this.effects.fog / 600 * 0.96 : 0.96) : 0;
    this.fogAlpha += (target - this.fogAlpha) * Math.min(1, s * 5);
    this.fogImg.setAlpha(this.fogAlpha).setPosition(p.x, p.y).setScale(72 / FOG_R);
  }

  // Amico battuto: la sua faccia si colora e non torna più. Battuti tutti = finale.
  markBeaten(key) {
    if (!key || this.beaten.includes(key)) return;
    this.beaten.push(key);
    const img = this.legend[key];
    img.clearTint().setAlpha(1);
    this.tweens.add({ targets: img, scale: 2, duration: 200, yoyo: true });
    this.items.getChildren().filter(i => i.friend === key).forEach(i => i.destroy());
    if (this.beaten.length === 3 && this.uniqlo === 'none') { this.uniqlo = 'waiting'; this.uniqloAt = this.elapsed + UNIQLO.appearAfterMs; }
    if (this.beaten.length === 4 && this.hashi === 'none') { this.hashi = 'waiting'; this.hashiAt = this.elapsed + HASHIMURI.appearAfterMs; }
    if (this.beaten.length === Object.keys(FRIENDS).length) this.victory();
  }

  victory() {
    this.ended = true; this.physics.pause(); sfx.win();
    this.floatText(W / 2, H / 2, 'TUTTI BATTUTI!', '#f4d03f');
    // Hashimuri non consegnato (mai preso o perso): prima del Finale c'è l'epilogo con Carlos
    if (this.hashi !== 'done') { this.time.delayedCall(1500, () => this.abduct(true)); return; }
    this.time.delayedCall(1500, () => this.scene.start('Finale', { score: this.score(), cool: this.cool }));
  }

  // ---------- Hashimuri (Carlos) ----------
  // Carlos (l'aquila) arriva in picchiata, afferra Aurelio per la maglietta e vola via con lui:
  // poi parte il mini-gioco dell'Hashimuri. Succede anche nell'epilogo, prima del Finale.
  abduct(epilogo) {
    if (!epilogo) this.hashi = 'abducting';
    this.frozen = true; this.targetX = null; this.physics.pause();
    const p = this.player;
    [this.racket, this.mic, this.ticket, this.crutches].forEach(o => o.setVisible(false));
    p.setAngle(0).clearTint().setAlpha(1).setFlipX(false);
    const fromRight = p.x < W / 2;
    const c = this.add.image(fromRight ? W + 50 : -50, -40, 'carlos').setScale(2).setDepth(4.5).setFlipX(!fromRight);   // dietro ad Aurelio: si vede la sua faccia
    let up = true;
    const flap = this.time.addEvent({ delay: 110, loop: true, callback: () => { up = !up; c.setTexture(up ? 'carlos' : 'carlos_giu'); } });
    const screech = () => sfx.tone([1400, 1100, 1600, 1200], 0.05, 'sawtooth', 0.05);
    screech();
    this.floatText(W / 2, 110, HASHIMURI.lines.carlos, '#bfe3f0');
    // picchiata: in orizzontale frena, in verticale accelera (curva a parabola)
    const gx = p.x, gy = p.y - 34;   // artigli sul colletto della maglietta
    this.tweens.add({ targets: c, x: gx, duration: 900, ease: 'Sine.out' });
    this.tweens.add({ targets: c, y: gy, angle: fromRight ? -15 : 15, duration: 900, ease: 'Quad.in', onComplete: () => {
      // presa!
      c.setAngle(0); screech(); sfx.hit();
      this.cameras.main.shake(180, 0.008);
      this.floatText(p.x, p.y - 60, '¡CARLOS!', '#ff9ecb');
      this.time.delayedCall(350, () => {
        // via in volo con Aurelio appeso per la maglietta
        const t0 = this.time.now;
        this.tweens.add({ targets: c, y: -90, x: fromRight ? gx - 50 : gx + 50, duration: 1300, ease: 'Quad.in',
          onUpdate: () => p.setPosition(c.x, c.y + 34).setAngle(Math.sin((this.time.now - t0) / 70) * 14),
          onComplete: () => {
            flap.remove(); c.destroy();
            if (!epilogo) this.hashi = 'playing';
            this.startHashi(epilogo);
          } });
      });
    } });
  }

  // ---------- Operazione Uniqlo: il corteo invade il viale ----------
  corteoK() {   // 1 = velocità normale, 0 = fermo (il corteo blocca la strada)
    const c = this.corteo; if (!c) return 1;
    const C = UNIQLO.corteo;
    return Phaser.Math.Clamp(1 - (c.t - C.slowFrom) / (C.stopAt - C.slowFrom), 0, 1);
  }

  startCorteo() {
    this.uniqlo = 'corteo';
    this.corteo = { t: 0, people: [], spawnMs: 0, chantMs: 0, puzzled: false, wiped: false };
  }

  updateCorteo(dt) {
    const c = this.corteo, C = UNIQLO.corteo;
    c.t += dt;
    const fall = this.fallSpeed(), s = dt / 1000;
    // cori: prima lontani, poi sempre più forti
    c.chantMs -= dt;
    if (c.chantMs <= 0) {
      c.chantMs = 1700;
      const v = Math.min(0.065, 0.01 + c.t / C.wipeAt * 0.055);
      sfx.tone([233, 233, 262], 0.16, 'square', v * 0.6); sfx.noise(0.5, 500, v);
    }
    // gente che attraversa: prima pochi, poi bandiere e cartelli, poi la folla
    if (c.t >= C.walkersAt && !c.wiped) {
      c.spawnMs -= dt;
      if (c.spawnMs <= 0) {
        const dense = c.t >= C.denseAt;
        c.spawnMs = dense ? 100 : c.t >= C.flagsAt ? 360 : 650;
        this.corteoPerson(dense, c.t >= C.flagsAt);
      }
    }
    for (const p of c.people) {
      p.x += p.vx * s; p.y += fall * s;
      const bob = Math.abs(Math.sin(this.elapsed / 150 + p.seed)) * 2;
      p.img.setPosition(p.x, p.y - bob).setDepth(p.y < PLAYER_Y ? 3.5 : 5.5);
      p.flag?.setPosition(p.x + (p.vx > 0 ? 12 : -12), p.y - 26 - bob).setFlipX(p.vx < 0).setAngle(Math.sin(this.elapsed / 200 + p.seed) * 8).setDepth(p.img.depth + 0.01);
      p.sign?.setPosition(p.x, p.y - 30 - bob).setDepth(p.img.depth + 0.01);
      if (p.x < -50 || p.x > W + 50 || p.y > H + 50) p.dead = true;
    }
    c.people = c.people.filter(p => { if (p.dead) { p.img.destroy(); p.flag?.destroy(); p.sign?.destroy(); return false; } return true; });
    if (c.t >= C.controlUntil) this.targetX = null;
    if (c.t >= C.puzzledAt && !c.puzzled) { c.puzzled = true; this.floatText(this.player.x, this.player.y - 46, '?!', '#f4d03f'); sfx.near(); }
    if (c.t >= C.wipeAt && !c.wiped) { c.wiped = true; this.corteoWipe(); }
  }

  corteoPerson(dense, flags) {
    const c = this.corteo, dir = Math.random() < 0.5 ? 1 : -1;
    // con la folla anche all'altezza di Aurelio (e davanti a lui): il corteo invade tutto il viale
    const y = dense ? Phaser.Math.Between(60, PLAYER_Y + 50) : Phaser.Math.Between(50, PLAYER_Y - 80);
    const img = this.add.image(dir > 0 ? -24 : W + 24, y, pick(['ul_manif1', 'ul_manif2', 'ul_manif3', 'ul_manif4'])).setScale(2).setFlipX(dir < 0);
    const p = { img, x: img.x, y, vx: dir * Phaser.Math.Between(dense ? 45 : 35, dense ? 80 : 65), seed: Math.random() * 1000 };
    if (flags && Math.random() < 0.4) p.flag = this.add.image(p.x, y, 'ul_bandiera').setScale(1.6);
    else if (flags && Math.random() < 0.2) p.sign = this.add.image(p.x, y, 'ul_cartello').setScale(1.6);
    c.people.push(p);
  }

  // una bandiera enorme passa davanti alla visuale e la copre: si passa alla Rinascente
  corteoWipe() {
    const g = this.add.graphics().setDepth(55);
    const FW = W + 70;
    g.fillStyle(0x151515).fillRect(0, 0, FW, H / 3);
    g.fillStyle(0xf4f1ea).fillRect(0, H / 3, FW, H / 3);
    g.fillStyle(0x2f8a3a).fillRect(0, H * 2 / 3, FW, H / 3 + 1);
    g.fillStyle(0xd4142a).fillTriangle(0, 0, W * 0.5, H / 2, 0, H);
    g.fillStyle(0x5e3a1c).fillRect(-8, -10, 8, H + 20);   // asta
    g.x = -FW - 10; this.flagWipe = g;
    sfx.whoosh();
    this.tweens.add({ targets: g, x: -30, duration: 650, ease: 'Sine.inOut', onComplete: () => {
      this.frozen = true; this.targetX = null; this.physics.pause();
      for (const p of this.corteo.people) { p.img.destroy(); p.flag?.destroy(); p.sign?.destroy(); }
      this.corteo.people = [];
      for (const it of [...this.items.getChildren()]) if (it.kind !== 'friend') it.destroy();
      this.uniqlo = 'playing';
      this.time.delayedCall(250, () => { this.scene.launch('MiniUniqlo'); this.scene.pause(); });
    } });
  }

  // ritorno: la bandiera si sposta, il corteo è passato, per terra restano i volantini
  endCorteo() {
    this.corteo = null;
    for (let i = 0; i < 9; i++) {
      const l = this.add.image(Phaser.Math.Between(30, W - 30), Phaser.Math.Between(40, PLAYER_Y - 20), 'ul_volantino').setScale(2).setDepth(0.5).setAngle(Phaser.Math.Between(-40, 40));
      this.leaflets.push(l);
    }
    this.nextFriendAt = Math.max(this.nextFriendAt, this.elapsed + 3000);
    this.nextBossAt = Math.max(this.nextBossAt, this.elapsed + 6000);
    const g = this.flagWipe; this.flagWipe = null;
    if (g) this.tweens.add({ targets: g, x: W + 40, duration: 700, ease: 'Sine.in', onComplete: () => g.destroy() });
  }

  updateLeaflets(dt, fall) {
    if (!this.leaflets.length) return;
    for (const l of this.leaflets) l.y += fall * dt / 1000;
    this.leaflets = this.leaflets.filter(l => { if (l.y > H + 20) { l.destroy(); return false; } return true; });
  }

  // occhiali da sole (premio di Operazione Uniqlo): sugli occhi di Aurelio, qualunque cosa stia facendo
  updateCool() {
    const p = this.player, on = this.cool && p.visible;
    this.coolImg.setVisible(on);
    if (!on) return;
    const off = p.texture.key === 'aurelio_larghe' ? 9 : 8, a = Phaser.Math.DegToRad(p.angle);
    this.coolImg.setPosition(p.x + Math.sin(a) * off, p.y - Math.cos(a) * off).setAngle(p.angle).setAlpha(p.alpha);
  }

  // ---------- pausa (solo nel livello principale) ----------
  pauseGame() {
    if (this.pausedGame || this.frozen || this.ended || this.corteo) return;
    this.pausedGame = true; this.pausedAt = Date.now();
    this.frozen = true; this.targetX = null; this.physics.pause();
    this.tweens.pauseAll(); this.time.paused = true;
    const g = this.add.container(0, 0).setDepth(60);
    g.add(this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55));
    g.add(this.add.rectangle(W / 2, H / 2, 200, 90, 0x1a1423, 0.95).setStrokeStyle(3, 0xf4d03f));
    g.add(txt(this, W / 2, H / 2 - 14, 'PAUSA', 14, '#f4d03f'));
    g.add(txt(this, W / 2, H / 2 + 20, 'TOCCA PER CONTINUARE', 8, '#f08a24'));
    this.pauseBox = g;
  }

  resumeGame() {
    if (!this.pausedGame) return;
    this.pausedGame = false;
    this.pauseBox?.destroy(); this.pauseBox = null;
    this.time.paused = false; this.tweens.resumeAll();
    this.targetX = null; this.frozen = false; this.physics.resume();
  }

  startHashi(epilogo) {
    this.frozen = true; this.targetX = null; this.physics.pause();
    this.time.delayedCall(250, () => {
      this.scene.launch('MiniHashimuri', { epilogo });
      this.scene.pause();
    });
  }

  // Malus dell'Hashimuri: Carlos entra nel livello e ruba tutti i drink che trova
  updateThief(dt) {
    const DRINKS = ['spritz', 'birra', 'paloma'];
    if (this.effects.carlos && !this.thief) {
      this.thief = this.add.image(W + 40, 70, 'carlos_lupo').setScale(2).setDepth(9);
      this.thief.flapT = 0; this.thief.up = true; this.thief.stolen = 0;
      this.floatText(W / 2, 120, 'PIÙ TARDI\nFACCIAMO UN DRINK', '#bfe3f0');
      sfx.tone([1400, 1100, 1600, 1200], 0.05, 'sawtooth', 0.04);
    }
    const c = this.thief;
    if (!c || c.leaving) return;
    c.flapT += dt;
    if (c.flapT > 110) { c.flapT = 0; c.up = !c.up; c.setTexture(c.up ? 'carlos_lupo' : 'carlos_lupo_giu'); }
    if (!this.effects.carlos) {   // tempo finito: vola via con il bottino
      c.leaving = true;
      this.tweens.add({ targets: c, x: W + 60, y: -60, duration: 900, ease: 'Quad.in', onComplete: () => { c.destroy(); if (this.thief === c) this.thief = null; } });
      return;
    }
    let target = null, best = 1e9;
    for (const it of this.items.getChildren()) {
      if (!it.active || it.bounced || !DRINKS.includes(it.kind) || it.y < 0 || it.y > PLAYER_Y - 24) continue;
      const d = Phaser.Math.Distance.Between(c.x, c.y, it.x, it.y);
      if (d < best) { best = d; target = it; }
    }
    const s = HASHIMURI.carlosSpeed * dt / 1000;
    let tx, ty;
    if (target) { tx = target.x; ty = target.y; }
    else { tx = W / 2 + Math.cos(this.elapsed / 600) * 80; ty = 110 + Math.sin(this.elapsed / 300) * 20; }
    const dx = tx - c.x, dy = ty - c.y, dist = Math.hypot(dx, dy);
    if (dist > 0.1) { c.x += dx / dist * Math.min(dist, s * (target ? 1.4 : 1)); c.y += dy / dist * Math.min(dist, s * (target ? 1.4 : 1)); }
    c.setFlipX(dx < 0).setAngle(target ? Phaser.Math.Clamp(dx / 6, -20, 20) : Math.sin(this.elapsed / 150) * 6);
    if (target && Phaser.Math.Distance.Between(c.x, c.y, target.x, target.y) < 18) {   // rubato!
      const tex = target.vis ? target.vis.texture.key : target.texture.key;
      target.destroy(); c.stolen++;
      this.floatText(c.x, c.y - 20, 'HA! HA!', '#bfe3f0');
      sfx.tone([1400, 1100, 1600, 1200], 0.05, 'sawtooth', 0.04);
      const loot = this.add.image(c.x, c.y + 22, tex).setScale(1.6).setDepth(8.9);
      this.tweens.add({ targets: loot, alpha: 0, duration: 700, onUpdate: () => loot.setPosition(c.x, c.y + 22), onComplete: () => loot.destroy() });
    }
  }

  updateShots(dt) {
    if (this.effects.ski) {
      this.shootMs -= dt;
      if (this.shootMs <= 0) {
        this.shootMs = 260;
        const sh = this.shots.create(this.player.x, this.player.y - 30, 'sci1').setScale(2).setDepth(4);
        sh.setVelocityY(-460); sh.setAngularVelocity(720); sfx.shoot();
      }
    }
    for (const sh of [...this.shots.getChildren()]) if (sh.y < -30) sh.destroy();
  }

  // ---------- boss: Maggipinto ----------
  startBoss() {
    const b = this.add.image(W / 2, -40, 'maggipinto').setScale(3).setDepth(4);
    this.boss = b; b.time = 0; b.throwMs = 1400; b.talkMs = BOSS.talkEvery; b.leaving = false;
    b.lives = BOSS.lives; b.talkIdx = Math.floor(Math.random() * BOSS.talkLines.length);
    b.hearts = [];
    for (let i = 0; i < BOSS.lives; i++) b.hearts.push(this.add.image(0, -40, 'cuore').setScale(1.2).setDepth(5));
    sfx.boss();
    // via gli amici già in caduta: torneranno dopo di lei
    for (const it of [...this.items.getChildren()]) if (it.kind === 'friend') it.destroy();
    this.tweens.add({ targets: b, y: 78, duration: 1100, ease: 'Bounce.out' });
    this.bossSay(pick(BOSS.enterLines));
    this.refreshBossHearts();
    if (!this.bossTipShown) { this.bossTipShown = true; this.time.delayedCall(600, () => this.showBossLegend()); }
    // Aurelio tira fuori il biglietto della metro
    this.time.delayedCall(700, () => { if (this.boss === b && !b.leaving) this.floatText(this.player.x, this.player.y - 40, 'BIGLIETTO PRONTO!', '#bfe3f0'); });
  }

  bossSay(s, force) {
    if (!this.boss) return;
    if (this.bossLine) { if (!force && this.bossLine.active && this.bossLine.alpha > 0.5) return; this.bossLine.destroy(); }
    const t = txt(this, W / 2, 146, s, 8, '#ff9ecb').setDepth(25);
    this.bossLine = t;
    this.tweens.add({ targets: t, alpha: 0, delay: 1600, duration: 400, onComplete: () => t.destroy() });
  }

  // cuori della Maggipinto: pieni = vite rimaste
  refreshBossHearts(gain) {
    const b = this.boss; if (!b) return;
    b.hearts.forEach((h, i) => {
      const full = i < b.lives;
      h.setTint(full ? 0xffffff : 0x3a3346).setAlpha(full ? 1 : 0.7);
      if (gain && i === b.lives - 1) this.tweens.add({ targets: h, scale: 2.2, duration: 150, yoyo: true });
    });
  }

  // la Maggipinto perde un cuore (fermata della metro o invito rispedito con la racchetta)
  bossHit() {
    const b = this.boss; if (!b || b.leaving) return;
    b.lives--;
    const h = b.hearts[b.lives];
    if (h) this.tweens.add({ targets: h, scale: 2.4, duration: 120, yoyo: true });
    this.refreshBossHearts();
    b.setTint(0xff9999); this.time.delayedCall(180, () => b.active && b.clearTint());
    if (b.lives <= 0) {
      this.addBonus(BOSS.winPoints);
      this.floatText(b.x, b.y + 50, '+' + BOSS.winPoints + ' TORNA A CASA!', '#f4d03f');
      this.bossSay(pick(BOSS.leaveLines), true);
      this.endBoss();
    }
  }

  punchTicket() {
    const tk = this.ticket; this.ticketPunch = true;
    this.tweens.add({ targets: tk, scale: 2.2, angle: 0, duration: 110, yoyo: true, onComplete: () => { tk.setScale(1.4); this.ticketPunch = false; } });
  }

  // scenario oscurato mentre c'è la Maggipinto
  updateDim(dt) {
    const target = this.boss && !this.boss.leaving ? 1 : 0;
    if (this.dimK === target) return;
    this.dimK = target > this.dimK ? Math.min(1, this.dimK + dt / 600) : Math.max(0, this.dimK - dt / 600);
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0xffffff), Phaser.Display.Color.ValueToColor(BOSS.dim), 100, this.dimK * 100);
    this.bg.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
  }

  updateBoss(t, dt, fall) {
    const b = this.boss;
    b.hearts.forEach((h, i) => h.setPosition(b.x + (i - (BOSS.lives - 1) / 2) * 11, b.y + 32));
    if (b.leaving) return;
    b.x = W / 2 + Math.sin(this.elapsed / 650) * 80;
    b.time += dt; b.throwMs -= dt; b.talkMs -= dt;
    if (b.throwMs <= 0 && b.y > 60) {
      b.throwMs = BOSS.throwEvery / BOSS.speedUp;
      const it = this.items.create(b.x, b.y + 30, 'invito').setScale(2);
      it.kind = 'invito';
      it.setVelocity((this.player.x - b.x) * 0.35, 150 + fall * 0.35);
    }
    if (b.talkMs <= 0) { b.talkMs = BOSS.talkEvery; this.bossSay(BOSS.talkLines[b.talkIdx++ % BOSS.talkLines.length]); }
    // Inviti rimandati indietro con la racchetta: le tolgono un cuore
    for (const it of [...this.items.getChildren()]) {
      if (it.reflected && Phaser.Math.Distance.Between(it.x, it.y, b.x, b.y) < 30) {
        it.destroy();
        this.addBonus(BOSS.metroPoints);
        this.floatText(b.x, b.y + 50, 'RISPEDITO!', '#f4d03f');
        this.bossHit();
        if (b.leaving) return;
      }
    }
    if (b.time >= BOSS.maxMs) { this.bossSay(pick(BOSS.leaveLines), true); this.endBoss(); }
  }

  endBoss() {
    const b = this.boss; b.leaving = true;
    // via le fermate della metro e il cibo rimasti per terra
    for (const it of [...this.items.getChildren()]) if (['metro', 'focaccia', 'panzerotto'].includes(it.kind)) it.destroy();
    this.tweens.add({ targets: [b, ...b.hearts], y: -60, duration: 700, ease: 'Back.in', onComplete: () => { b.hearts.forEach(h => h.destroy()); b.destroy(); this.boss = null; } });
    this.nextBossAt = this.elapsed + BOSS.every;
    this.nextFriendAt = Math.max(this.nextFriendAt, this.elapsed + 2500); // un attimo di respiro prima del prossimo amico
  }

  // ---------- fine ----------
  gameOver() {
    this.ended = true; this.physics.pause(); sfx.over();
    this.player.setTint(0xff6666);
    this.time.delayedCall(900, () => this.scene.start('GameOver', { score: this.score(), friends: this.beaten }));
  }
}
