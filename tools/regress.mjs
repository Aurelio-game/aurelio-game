// Regression test: ogni mini-gioco avviato DAL LIVELLO due volte di fila,
// con il primo giro finito nei vari modi (vinto/perso, fase 1/fase 2).
// Uso (dalla cartella del repo): node tools/regress.mjs .   oppure   node tools/regress.mjs . lollo
// Serve Playwright con Chrome installato (cambia executablePath se serve).
import { chromium } from 'playwright';  // (se manca: npm i playwright)
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(process.argv[2]);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/json', '.png': 'image/png', '.css': 'text/css', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 270, height: 480 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e.stack || e)));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.route('http://game.test/**', route => {
  const u = new URL(route.request().url());
  let p = path.join(ROOT, decodeURIComponent(u.pathname));
  if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, body: fs.readFileSync(p), contentType: MIME[path.extname(p)] || 'application/octet-stream' });
});
await page.goto('http://game.test/index.html');
await page.waitForFunction(() => window.game && window.game.scene.isActive('Menu'), null, { timeout: 15000 });

const ev = (fn, arg) => page.evaluate(fn, arg);
const tap = async () => { const b = await page.locator('canvas').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height * 0.75); };

async function startLevel() {
  await page.goto('http://game.test/index.html');
  await page.waitForFunction(() => window.game && window.game.scene.isActive('Menu'), null, { timeout: 15000 });
  await ev(() => window.game.scene.getScene('Menu').scene.start('Level'));
  await page.waitForFunction(() => window.game.scene.isActive('Level'));
  await sleep(400);
}
async function launchMini(key, scene) {
  if (key === 'carlos') await ev(() => window.game.scene.getScene('Level').startHashi(false));
  else if (key === 'uniqlo') await ev(() => { const l = window.game.scene.getScene('Level'); l.startCorteo(); l.corteo.wiped = true; l.corteoWipe(); });   // corteo saltato: arriva subito la bandiera
  else await ev(k => window.game.scene.getScene('Level').startMini(k), key);
  await page.waitForFunction(s => window.game.scene.isActive(s), scene, { timeout: 5000 });
  if (key === 'uniqlo') { await sleep(500); await ev(() => window.game.scene.getScene('MiniUniqlo').instructions()); await sleep(800); await tap(); return; }   // salta l'intro, poi via
  await sleep(700); await tap(); // supera l'intro
}
const mini = s => `window.game.scene.getScene('${s}')`;
let burracoWin = null, saggioWin = null;
// Solo sette vinto (decima convalidata)
const sergioWin = async () => { await waitPhase('MiniSoloDieci', ['play']); await sleep(1500); await ev(() => { const s = window.game.scene.getScene('MiniSoloDieci'); s.sCount = 16; s.real = 11; s.repT = 100; s.queue = []; s.seg = { type: 'look', ms: 500 }; s.segT = 0; s.check = { resolved: false }; }); };
async function waitPhase(scene, phases, ms = 15000) {
  try { await page.waitForFunction(([s, ph]) => ph.includes(window.game.scene.getScene(s).phase), [scene, phases], { timeout: ms }); return true; }
  catch { return false; }
}
async function leaveResult(scene) {
  if (!await waitPhase(scene, ['result'], 15000)) return 'NON arriva al risultato (phase=' + await ev(s => window.game.scene.getScene(s).phase, scene) + ')';
  await sleep(1000); await tap();
  try { await page.waitForFunction(s => !window.game.scene.isActive(s) && window.game.scene.isActive('Level'), scene, { timeout: 4000 }); }
  catch { return 'non torna al livello'; }
  return null;
}
// Controlla che il gioco "si muova" davvero: un contatore di tempo cresce
async function progresses(scene, field, ms = 2500) {
  const a = await ev(([s, f]) => window.game.scene.getScene(s)[f], [scene, field]);
  await sleep(ms);
  const b = await ev(([s, f]) => window.game.scene.getScene(s)[f], [scene, field]);
  return { ok: typeof a === 'number' && b > a + ms * 0.4, a, b };
}

// Come concludere il primo giro, per ogni mini-gioco (scorciatoie sulle funzioni interne)
const CASES = {
  lollo: { scene: 'MiniNebbia', play: ['caccia'], field: 'elapsed', ends: {
    'perso fase 1 (tempo)': async () => { await waitPhase('MiniNebbia', ['caccia']); await ev(() => window.game.scene.getScene('MiniNebbia').lose()); },
    'perso in quad': async () => { await waitPhase('MiniNebbia', ['caccia']); await ev(() => window.game.scene.getScene('MiniNebbia').win()); await waitPhase('MiniNebbia', ['quadIntro']); await sleep(700); await tap(); await waitPhase('MiniNebbia', ['quad']); await sleep(1000); await ev(() => window.game.scene.getScene('MiniNebbia').quadLose('LOLLO È SCESO!')); },
    'vinto in quad': async () => { await waitPhase('MiniNebbia', ['caccia']); await ev(() => window.game.scene.getScene('MiniNebbia').win()); await waitPhase('MiniNebbia', ['quadIntro']); await sleep(700); await tap(); await waitPhase('MiniNebbia', ['quad']); await sleep(1000); await ev(() => window.game.scene.getScene('MiniNebbia').quadWin()); },
  } },
  javier: { scene: 'MiniMontagna', play: ['pista'], field: 'elapsed', ends: {
    'perso in pista (3 schianti)': async () => { await waitPhase('MiniMontagna', ['pista']); await ev(() => { const s = window.game.scene.getScene('MiniMontagna'); s.result(false, 'TEST'); }); },
    'caduta fino in fondo': async () => { await waitPhase('MiniMontagna', ['pista']); await ev(() => { const s = window.game.scene.getScene('MiniMontagna'); s.elapsed = 1e9; }); await waitPhase('MiniMontagna', ['caduta'], 25000); await sleep(1500); await ev(() => { window.game.scene.getScene('MiniMontagna').land(false); }); },
    'caduta vinta': async () => { await waitPhase('MiniMontagna', ['pista']); await ev(() => { const s = window.game.scene.getScene('MiniMontagna'); s.elapsed = 1e9; }); await waitPhase('MiniMontagna', ['caduta'], 25000); await sleep(1500); await ev(() => { window.game.scene.getScene('MiniMontagna').land(true); }); },
  } },
  antonio: { scene: 'MiniPortafoglio', play: ['shop'], field: 'elapsed', ends: {
    'perso nello shopping': async () => { await waitPhase('MiniPortafoglio', ['shop']); await ev(() => window.game.scene.getScene('MiniPortafoglio').shopLost()); },
    'perso in barca (Camparino finito)': async () => { await waitPhase('MiniPortafoglio', ['shop']); await ev(() => window.game.scene.getScene('MiniPortafoglio').shopDone()); await waitPhase('MiniPortafoglio', ['boatIntro'], 15000); await sleep(700); await tap(); await waitPhase('MiniPortafoglio', ['walk']); await sleep(1000); await ev(() => window.game.scene.getScene('MiniPortafoglio').boatLost()); },
    'vinto in barca (consegna)': async () => { await waitPhase('MiniPortafoglio', ['shop']); await ev(() => window.game.scene.getScene('MiniPortafoglio').shopDone()); await waitPhase('MiniPortafoglio', ['boatIntro'], 15000); await sleep(700); await tap(); await waitPhase('MiniPortafoglio', ['walk']); await sleep(1000); await ev(() => { const s = window.game.scene.getScene('MiniPortafoglio'); s.gag = 3; s.reached(); }); },
  } },
  francesco: { scene: 'MiniCheers', play: ['play'], field: 't', ends: {
    'perso al Cheers': async () => { burracoWin = null; await waitPhase('MiniCheers', ['play']); await sleep(1500); await ev(() => window.game.scene.getScene('MiniCheers').lose()); },
    'Cheers vinto, burraco vinto': async () => { burracoWin = true; await waitPhase('MiniCheers', ['play']); await sleep(1500); await ev(() => window.game.scene.getScene('MiniCheers').win()); },
    'Cheers vinto, burraco perso': async () => { burracoWin = false; await waitPhase('MiniCheers', ['play']); await sleep(1500); await ev(() => window.game.scene.getScene('MiniCheers').win()); },
  }, leave: async () => {
    if (burracoWin === null) return leaveResult('MiniCheers');
    // Cheers vinto -> mattino dopo -> torneo di burraco -> livello
    if (!await waitPhase('MiniCheers', ['result'], 15000)) return 'Cheers: NON arriva al risultato';
    await sleep(1000); await tap();
    if (!await waitPhase('MiniBurraco', ['morning'], 4000)) return 'niente torneo di burraco dopo il Cheers';
    await sleep(2300); await tap();
    if (!await waitPhase('MiniBurraco', ['intro'], 3000)) return 'burraco: niente spiegazione';
    await sleep(800); await tap();
    if (!await waitPhase('MiniBurraco', ['play'], 3000)) return 'burraco: non parte';
    const pr = await progresses('MiniBurraco', 'playT', 1500); if (!pr.ok) return 'burraco: bloccato';
    await ev(w => { const s = window.game.scene.getScene('MiniBurraco'); s.tickets = 3; if (w) { s.us = 999; s.them = 10; } else { s.us = 10; s.them = 999; } s.playT = 1e9; }, burracoWin);
    if (!await waitPhase('MiniBurraco', ['result'], 9000)) return 'burraco: NON arriva al risultato';
    await sleep(1100); await tap();
    try { await page.waitForFunction(() => !window.game.scene.isActive('MiniBurraco') && window.game.scene.isActive('Level'), null, { timeout: 4000 }); }
    catch { return 'burraco: non torna al livello'; }
    const L = await ev(() => { const l = window.game.scene.getScene('Level'); return { birre: l.pendingBirre, sbronza: l.effects.sbronza || 0, beaten: [...(l.beaten || [])] }; });
    if (L.birre !== 3) return 'free drink non diventati birre (' + L.birre + ')';
    if (!burracoWin && !(L.sbronza > 0)) return 'burraco perso: niente sbronza';
    if (burracoWin && !L.beaten.includes('francesco')) return 'burraco vinto ma Francesco non battuto';
    if (!burracoWin && L.beaten.includes('francesco')) return 'burraco perso ma Francesco battuto';
    return null;
  } },
  sergio: { scene: 'MiniSoloDieci', play: ['play'], field: 'playT', ends: {
    'perso (DOMS pieni)': async () => { saggioWin = null; await waitPhase('MiniSoloDieci', ['play']); await sleep(1500); await ev(() => { const s = window.game.scene.getScene('MiniSoloDieci'); s.sCount = 8; s.beccato = 1; s.real = 19; s.repT = 0; s.repCounted = false; }); },
    'vinto, saggio vinto': async () => { saggioWin = true; await sergioWin(); },
    'vinto, saggio perso': async () => { saggioWin = false; await sergioWin(); },
  }, leave: async () => {
    // perso: un tocco e si torna al livello. Vinto: riepilogo -> mattino dopo -> la sera, il saggio -> livello
    if (!await waitPhase('MiniSoloDieci', ['result'], 15000)) return 'NON arriva al risultato';
    await sleep(1100);
    if (saggioWin !== null) {
      await tap(); if (!await waitPhase('MiniSoloDieci', ['morning'], 3000)) return 'niente scena del mattino';
      await sleep(1000); await tap();
      if (!await waitPhase('MiniSaggio', ['room'], 4000)) return 'niente stanza / saggio dopo Solo sette';
      await sleep(1300); await tap();
      if (!await waitPhase('MiniSaggio', ['intro'], 3000)) return 'saggio: niente spiegazione';
      await sleep(800); await tap();
      if (!await waitPhase('MiniSaggio', ['play'], 3000)) return 'saggio: non parte';
      const pr = await progresses('MiniSaggio', 'playT', 1500); if (!pr.ok) return 'saggio: bloccato';
      await ev(w => { const s = window.game.scene.getScene('MiniSaggio'); for (const n of s.notes) { n.judged = true; n.done = true; n.img?.destroy(); n.img = null; } s.points = w ? s.maxPoints : 0; s.playT = s.lastEnd + 1000; }, saggioWin);
      if (!await waitPhase('MiniSaggio', ['result'], 9000)) return 'saggio: NON arriva al risultato';
      await sleep(1100); await tap();
      try { await page.waitForFunction(() => !window.game.scene.isActive('MiniSaggio') && window.game.scene.isActive('Level'), null, { timeout: 4000 }); }
      catch { return 'saggio: non torna al livello'; }
      const L = await ev(() => { const l = window.game.scene.getScene('Level'); return { doms: l.effects.doms || 0, beaten: [...(l.beaten || [])] }; });
      if (!(L.doms > 0)) return 'effetto DOMS non applicato nel livello';
      if (saggioWin && !L.beaten.includes('sergio')) return 'saggio vinto ma Sergio non battuto';
      if (!saggioWin && L.beaten.includes('sergio')) return 'saggio perso ma Sergio battuto';
      return null;
    }
    await tap();   // perso: nel livello niente RIPROVA, un tocco e si continua
    try { await page.waitForFunction(() => !window.game.scene.isActive('MiniSoloDieci') && window.game.scene.isActive('Level'), null, { timeout: 6000 }); }
    catch { return 'non torna al livello'; }
    const doms = await ev(() => window.game.scene.getScene('Level').effects.doms);
    if (!(doms > 0)) return 'effetto DOMS non applicato nel livello';
    return null;
  } },
  carlos: { scene: 'MiniHashimuri', play: ['play'], field: 'playT', ends: {
    'perso (i Barbari lo bevono)': async () => { await waitPhase('MiniHashimuri', ['play']); await sleep(800); await ev(() => { const s = window.game.scene.getScene('MiniHashimuri'); s.errori = 2; s.errore('antonio'); }); },
    'perso (vodka alla menta)': async () => { await waitPhase('MiniHashimuri', ['play']); await sleep(800); await ev(() => { const s = window.game.scene.getScene('MiniHashimuri'); s.errori = 2; s.errore('sergio'); }); },
    'vinto (Carlos lo porta a Vittoria)': async () => { await waitPhase('MiniHashimuri', ['play']); await sleep(800); await ev(() => { const s = window.game.scene.getScene('MiniHashimuri'); s.fill = [1, 1, 1, 1, 1]; s.sugarTaps = 22; s.evIdx = 99; s.evs = {}; }); },
  }, leave: async () => {
    await waitPhase('MiniHashimuri', ['result'], 20000);
    const win = await ev(() => window.game.scene.getScene('MiniHashimuri').win_);
    const r = await leaveResult('MiniHashimuri'); if (r) return r;
    const L = await ev(() => { const l = window.game.scene.getScene('Level'); return { hashi: l.hashi, carlos: l.effects.carlos || 0, beaten: l.beaten.length }; });
    if (win && L.hashi !== 'done') return 'vinto ma hashi = ' + L.hashi;
    if (!win && (L.hashi !== 'missed' || !(L.carlos > 0))) return 'perso ma niente Carlos ladro (' + JSON.stringify(L) + ')';
    if (L.beaten) return 'Carlos non deve contare come amico battuto';
    return null;
  } },
  uniqlo: { scene: 'MiniUniqlo', play: ['play'], field: 'playT', ends: {
    'vinto (acquisti salvati)': async () => { await waitPhase('MiniUniqlo', ['play']); await sleep(800); await ev(() => { const s = window.game.scene.getScene('MiniUniqlo'); s.lost = ['busta']; s.held = s.held.filter(k => k !== 'busta'); s.T = 55990; }); },
    'perso (4 acquisti persi)': async () => { await waitPhase('MiniUniqlo', ['play']); await sleep(800); await ev(() => { const s = window.game.scene.getScene('MiniUniqlo'); s.lost = ['busta', 'profumo', 'costume', 'orologio']; s.held = ['occhiali', 'portafoglio']; s.T = 55990; }); },
  }, leave: async () => {
    if (!await waitPhase('MiniUniqlo', ['result'], 20000)) return 'NON arriva al risultato (phase=' + await ev(() => window.game.scene.getScene('MiniUniqlo').phase) + ')';
    const win = await ev(() => window.game.scene.getScene('MiniUniqlo').win_);
    const r = await leaveResult('MiniUniqlo'); if (r) return r;
    const L = await ev(() => { const l = window.game.scene.getScene('Level'); return { u: l.uniqlo, cool: l.cool, corteo: !!l.corteo, beaten: l.beaten.length, lives: l.lives }; });
    if (L.u !== 'done' || L.corteo) return 'ritorno sbagliato (' + JSON.stringify(L) + ')';
    if (!!L.cool !== win) return 'occhiali sbagliati (vinto=' + win + ', occhiali=' + L.cool + ')';
    if (L.beaten || L.lives !== 3) return 'Uniqlo non deve cambiare amici battuti né vite (' + JSON.stringify(L) + ')';
    return null;
  } },
};

const only = process.argv[3];
let fails = 0;
for (const [key, c] of Object.entries(CASES)) {
  if (only && only !== key) continue;
  for (const [name, end] of Object.entries(c.ends)) {
    errors.length = 0;
    await startLevel();
    let msg = [];
    // 1° giro
    await launchMini(key, c.scene);
    try { await end(); } catch (e) { msg.push('fine 1° giro fallita: ' + e.message.split('\n')[0]); }
    const r1 = c.leave ? await c.leave() : await leaveResult(c.scene); if (r1) msg.push('1° giro: ' + r1);
    // 2° e 3° giro: deve ripartire normalmente
    for (const giro of [2, 3]) {
      await launchMini(key, c.scene);
      if (!await waitPhase(c.scene, c.play, 15000)) { msg.push(`${giro}° giro: non parte (phase=${await ev(s => window.game.scene.getScene(s).phase, c.scene)})`); break; }
      const pr = await progresses(c.scene, c.field);
      if (!pr.ok) msg.push(`${giro}° giro: bloccato (${c.field} ${pr.a} -> ${pr.b})`);
      // Extra: controlli specifici
      const extra = await ev(s => {
        const m = window.game.scene.getScene(s), out = [];
        if (s === 'MiniNebbia' && (m.inQuad || (m.grabIcons && m.grabIcons.some(g => !g.scene)))) out.push('stato quad/telefonini rimasto dal giro prima');
        if (s === 'MiniPortafoglio' && (m.rig || m.gag || m.glassAt || m.camparino < 100)) out.push('stato della barca rimasto dal giro prima');
        if (s === 'MiniCheers' && window.game.scene.isActive('MiniBurraco')) out.push('burraco rimasto attivo');
        if (s === 'MiniSoloDieci' && window.game.scene.isActive('MiniSaggio')) out.push('saggio rimasto attivo');
        if (s === 'MiniHashimuri' && (m.errori || m.fill.some(f => f > 0.5) || m.potGone || m.finSergio || m.drainK !== undefined || m.mint > 0.5)) out.push("stato dell'Hashimuri rimasto dal giro prima");
        if (s === 'MiniUniqlo' && (m.lost.length || m.ending || m.held.length + m.drops.length < 5 || m.scriptIdx > 2 || m.cameras.main.zoom !== 1)) out.push('stato di OPERAZIONE UNIQLO rimasto dal giro prima');
        if (s === 'MiniSoloDieci' && (m.sCount > 6 || m.beccato > 1 || m.real > 3 || m.flatK || m.catanOn || m.lState === 'final')) out.push('stato di SOLO DIECI rimasto dal giro prima');
        return out;
      }, c.scene);
      msg.push(...extra.map(x => `${giro}° giro: ${x}`));
      await ev(s => { const m = window.game.scene.getScene(s); m.leave ? (m.standalone = false, m.leave()) : null; }, c.scene);
      await sleep(500);
    }
    if (errors.length) msg.push('errori JS: ' + [...new Set(errors)].slice(0, 3).join(' | '));
    const ok = msg.length === 0; if (!ok) fails++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${key} — 1° giro: ${name}${ok ? '' : '\n     ' + msg.join('\n     ')}`);
  }
}
await browser.close();
console.log(fails ? `\n${fails} casi falliti` : '\nTutto OK');
process.exit(fails ? 1 : 0);
