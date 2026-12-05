// Dati di gioco: per aggiungere/modificare personaggi e oggetti basta toccare questo file.

// Amici: prenderli fa partire il loro mini-gioco (per ora un annuncio "in arrivo").
export const FRIENDS = {
  javier:    { name: 'JAVIER',    game: 'MONTAGNA',     line: 'ANDIAMO IN MONTAGNA', scene: 'MiniMontagna',
               endLine: '¡A LA CAMA A LAS 21:00,\nQUE MAÑANA SE ESQUÍA\nOTRA VEZ!' },
  francesco: { name: 'FRANCESCO', game: "L'ULTIMA PRIMA CHE ARRIVINO", line: 'Un\'altra birra?', scene: 'MiniCheers' },
  sergio:    { name: 'SERGIO',    game: 'SOLO SETTE',   line: 'Solo 3 serie, giuro', scene: 'MiniSoloDieci' },
  antonio:   { name: 'ANTONIO',   game: 'IL PORTAFOGLIO', line: 'GUARDA CHE AFFARE!', scene: 'MiniPortafoglio',
               winLine: 'CAMPARINO?', loseLine: 'SGRADEVOLE' },
  lollo:     { name: 'LOLLO',     game: 'LA NEBBIA',    line: 'SÀ', scene: 'MiniNebbia',
               winLine: 'SAI CHE HO SMESSO\nDI FUMARE?', loseLine: 'LA SIGA SOCIALE\nNON CONTA' }
};

// Booster: kind -> effetto applicato in Level.applyEffect
export const BOOSTERS = {
  spritz:    { label: 'SPRITZ! TURBO',        effect: 'speed',      ms: 6000,
               camparino: 'CAMPARINO! TURBO' },  // battuto Antonio, gli spritz diventano camparini per sempre
  birra:     { label: 'BIRRA! PUNTI x2',      effect: 'double',     ms: 8000 },
  racchetta: { label: 'PADEL MODE!',          effect: 'padel',      ms: 8000, aura: 0xffe066 },
  microfono: { label: 'KARAOKE!',             effect: 'karaoke',    ms: 6000, aura: 0xff9ecb }
};

// Microfono: modalità karaoke, le onde sonore rompono gli oggetti negativi vicini ad Aurelio
export const KARAOKE = {
  radius: 75,          // raggio delle onde d'urto (px)
  waveEvery: 500,      // ogni quanto parte un'onda (ms)
  shoutEvery: 1600,    // ogni quanto Aurelio urla una frase (ms)
  lines: ['VAMOS, MI GENTE!', 'DI SERE NEREEE']
};

// Ostacoli: toccarli costa una vita
// crutches: true = Aurelio finisce in stampelle rosse (più lento per un po')
export const OBSTACLES = {
  pizza:  { label: 'LA PIZZA DI HAKIM!' },
  roccia: { label: 'LA ROCCIA!', crutches: true },
  asino:  { label: 'IN GROPPA!', donkey: true }   // non toglie vite: 3 s sull'asino, poi 6 s a gambe larghe
};

// Asino da cavalcare
export const DONKEY = { rideMs: 3000, wideMs: 6000, rideSpeed: 0.55, wideSpeed: 0.85 };

// Livello principale: velocità
export const LEVEL = { startSpeed: 110, accel: 3.5, maxSpeed: 230, startLives: 3, maxLives: 5 };

// Paloma: il cocktail più raro del gioco, ridà una vita (fino a LEVEL.maxLives)
export const PALOMA = { label: 'PALOMA! +1 VITA', fullLabel: 'PALOMA! VITE AL MASSIMO', fullPoints: 100, aura: 0x7fffd4 };

// Stampelle rosse dopo la roccia
export const CRUTCHES = { ms: 6000, speed: 0.5, label: 'IN STAMPELLE...' };

// Probabilità di comparsa (pesi relativi) nel livello principale
export const SPAWN_WEIGHTS = {
  pizza: 26, roccia: 26, asino: 1,               // asino dimezzato (01/12): ~1 al minuto, è una sorpresa
  spritz: 7, birra: 7, racchetta: 1.5, microfono: 1.5, // super-poteri dimezzati (28/11)
  paloma: 0.4                                       // la più rara: ~1 ogni 2 minuti
};

// Maggipinto: il boss che non esce mai di casa. Ha 4 vite (cuori): se ne va solo quando le finisce.
// Mentre c'è lei lo scenario si oscura e Aurelio tiene in mano il biglietto della metro.
export const BOSS = {
  firstAt: 35000,     // ms dall'inizio
  every: 60000,       // ogni quanto torna (dopo che se n'è andata)
  lives: 4,           // cuori della Maggipinto
  maxMs: 45000,       // sicurezza: se dopo tanto è ancora lì, si stufa e se ne va lo stesso (senza premio)
  throwEvery: 1300,   // ogni quanto lancia un invito (casetta)
  spawnEvery: 750,    // ogni quanto cade un oggetto per terra mentre c'è lei
  talkEvery: 3800,    // ogni quanto dice una delle sue frasi
  speedUp: 1.1,       // mentre c'è lei il gioco va più veloce del 10% (caduta, oggetti e inviti)
  dim: 0x6e6a90,      // quanto si oscura lo scenario (tinta della strada)
  // cosa cade per terra mentre c'è lei (pesi relativi). In 10 s cadono ~13 oggetti:
  // ~5 pizze, ~3,5 metro, ~3,5 tra focacce e panzerotti, ogni tanto una racchetta (niente microfono).
  weights: { pizza: 38, metro: 26, focaccia: 14, panzerotto: 14, racchetta: 4 },
  metroPoints: 50,    // ogni fermata della metro presa
  winPoints: 200,     // quando le finiscono i cuori
  enterLines: ['VIENI DA ME?', 'STASERA RESTIAMO A CASA', 'FUORI FA FREDDO...'],
  talkLines: ['VIENI DA ME?', 'STASERA RESTIAMO A CASA', 'FUORI FA FREDDO...', 'FACCIO LA FOCACCIA\nA CASA', 'GIOCHI DI SOCIETÀ\nDA ME?'],
  foodLine: 'ALLORA VEDI CHE\nVUOI VENIRE!',     // Aurelio prende focaccia o panzerotto: +1 cuore a lei
  foodLabel: { focaccia: 'FOCACCIA BARESE!', panzerotto: 'PANZEROTTO!' },
  metroLines: ['PORTA ROMANA', 'PORTA GENOVA', 'PORTA VENEZIA', 'PIOLA'],  // Auri prende la metro (a caso)
  hitLines: ['SUL DIVANO...', 'UN ALTRO EPISODIO?', 'ORDINIAMO?'],
  leaveLines: ["VABBE', IO RESTO A CASA"]
};

// Mini-gioco Montagna (Javier)
export const MONTAGNA = {
  pistaMs: 20000,        // durata fase 1 (pista)
  maxCrash: 3,           // schianti prima di perdere
  gateGapStart: 110,     // spazio tra i due pali di una porta (larghe: ci passano anche gli sciatori)
  gateGapEnd: 98,
  gateMinDist: 210,      // distanza minima (px) tra una porta e la successiva
  skierFast: 1.3,       // velocità degli sciatori rispetto alla pista: tutti uguali, in linea retta (dal 03/12)
  // 04/12: pista più veloce e più piena (era troppo facile)
  speedStart: 185,       // velocità della pista all'inizio (px/s; era 150)
  speedGain: 5,          // quanto accelera ogni secondo (era 4): alla fine ~285
  moveSpeed: 290,        // velocità laterale di Aurelio (era 240, per stare dietro alla pista più veloce)
  spawnStart: 850,       // ogni quanto compare qualcosa all'inizio (ms; era 1000)
  spawnMin: 480,         // ...e alla fine (era 600)
  pairStart: 0.35,       // probabilità di 2 sciatori insieme all'inizio (era 0.25)...
  pairEnd: 0.7,          // ...e alla fine (era 0.55)
  singleChance: 0.3,     // probabilità che al posto di uno sciatore compaia un PALO SINGOLO (non è una porta)
  singleMinDist: 90,     // distanza minima (px) tra un palo singolo e una porta (sopra o sotto)
  gatePoints: 20,        // punti per ogni porta (si sommano al premio se vince)
  gatesForBoost: 3,      // porte di fila per il vin brulé
  boostMs: 2500,         // durata vin brulé (invincibile)
  stunPalo: 1500,        // ms stordito dopo un palo
  stunSciatore: 900,
  cadutaMs: 12000,       // durata caduta libera (fase 2)
  catchRate: 6,         // quanto ci si avvicina al guanto stando in linea (px/s)
  driftAway: 6,         // quanto si allontana se non sei in linea (px/s)
  bombardinoGain: 42,    // ogni bombardino preso avvicina al guanto (px)
  bombardinoEvery: 1300, // ogni quanto compare un bombardino (ms)
  carlosEvery: 1250,     // ogni quanto compare Carlos, l'aquila (ms)
  carlosPush: 38,        // se colpisci Carlos ti allontani dal guanto (px)
  carlosLines: ['¡ESE HIJO DE P#@!%\nME HA ROTO\nLA RODILLA!', 'HA! HA!', 'PIÙ TARDI\nFACCIAMO UN DRINK'],
  javiLines: ['MA COME FA A NON\nPIACERTI AURELIO?!', '¡ÁNDALE!', 'SEI LENTO!!'],
  crashLine: 'OTRA VEZ LOS PALOS!',
  guanteLine: '¡MI GUANTE!',
  tengoLine: '¡LO TENGO!',
  reward: { points: 300, life: 1, skiMs: 7000 }  // se vince: punti, vita in più, sci-blaster
};

// Mini-gioco Nebbia (Lollo): un ladro ruba il telefono ad Aurelio nel fumo
export const NEBBIA = {
  durataMs: 38000,       // tempo per ritrovare il telefono
  luce: 54,              // raggio di visibilità attorno ad Aurelio (px)
  luceSiga: 36,          // raggio quando ti prende un anello di fumo
  sigaMs: 3000,
  ventoEvery: 7000,      // ogni quanto una folata dirada il fumo
  stealLine: '¡MI MÓVIL!',
  phoneMs: 1600,         // quanto resta visibile il telefono quando ricompare
  grabsToWin: 4,         // il telefono scivola di mano: va preso 4 volte (fase 1 più lunga)
  primoSquilloMs: 2600,  // attesa prima del primo squillo
  phoneSlide: [70, 120], // il telefono che vibra scivola di lato (px/s)
  ringMs: 700,           // lo squillo avvisa poco prima che il telefono compaia
  // Lollo insulta il ladro (censurato, stile fumetto)
  insults: ['LADRO DI #@!%&!', 'TORNA QUI, $%&#@!', 'TI TROVO, BRUTTO ****!', 'MALEDETTO @#$%!', '%&#@ DI UN LADRO!'],
  // tre battute di fila, sempre in quest'ordine (una volta per partita, dopo il primo insulto)
  colore: ['DI CHE COLORE ERA?', 'NON IL TELEFONO,\nOVVIAMENTE', 'MA CHE COINCIDENZA'],
  // note di comparsa in tribunale nascoste nel fumo: se le prendi salti un turno del telefono
  citazioneOgni: 4,      // una cosa che cade su tante è una citazione
  citazioneLine: 'COMPARSA IN TRIBUNALE!\nSALTI UN TURNO',
  reward: { points: 300, fanMs: 8000 },   // se vince: ventilatore che soffia via pizze, rocce, asini e inviti
  fogMs: 8000                              // se perde: nebbia nel livello
};

// Nebbia, fase 2: IN QUAD. Aurelio guida, Lollo dietro. Stare sulla traccia lo calma:
// quando la barra è piena si accende una siga e, se la fumi tutta senza farlo agitare, hai vinto.
export const QUAD = {
  durataMs: 25000,        // tempo massimo per far fumare Lollo
  vel: 140,               // velocità dello sterrato (px/s)
  maxVx: 160,             // velocità laterale massima del quad (px/s)
  accel: 5,               // inerzia dello sterzo: più basso = più "pesante"
  traccia: [50, 32],      // larghezza della traccia: all'inizio e alla fine (px)
  curve: [0, 80],         // ampiezza delle curve: all'inizio e alla fine (px)
  calmaStart: 5,          // barra della tranquillità (0-100) all'inizio: quasi vuota (la strada iniziale è dritta)
  calmaSu: 8,             // sulla traccia sale di tanto al secondo
  calmaGiu: 12,           // fuori traccia scende di tanto al secondo
  buca: 22,               // quanto toglie una buca o un sasso
  panico: 35,             // sotto questo valore Lollo è in panico
  fumoMs: 3500,           // quanto deve durare la siga per vincere
  fumoMin: 65,            // se durante la siga la barra scende sotto, la siga cade
  ostacoloEvery: [1100, 1600],
  primoOstacoloMs: 3500,  // il primo ostacolo arriva dopo (la barra parte quasi vuota: serve tempo per riempirla)
  lineePanico: ['PIANO AURÉ!'],
  // dopo la siga (Lollo è zen): la strada si allarga e vanno superati Antonio e Francesco,
  // sullo stesso quad, lentissimi e dritti. Se li tamponi Lollo perde la siga: perso.
  sorpasso: { velLoro: 70, distanza: 210, hitX: 34, hitY: 40 },
  sorpassoLine: 'FIGA, I PUGLIESI NON\nSANNO MICA GUIDARE',   // Lollo, mentre li superate
  zenWin: 'LOLLO È ZEN.\nTORNATE A CASA\nTRANQUILLI',
  zenLose: 'LOLLO NON È ZEN.\nRECUPERA TUTTE\nLE SIGA A VALLE.',
  lineaBuca: "C'È UNA BUCA!!"
};

// Mini-gioco Portafoglio (Antonio): fase 1 shopping, fase 2 in barca
export const PORTAFOGLIO = {
  shopMs: 20000,          // durata fase 1
  soldi: 2000,            // soldi iniziali di Antonio (euro)
  affitto: 750,           // i soldi dell'affitto: se Antonio scende sotto, hai perso (margine = 1250€, ~11 cavolate in media)
  // cavolate che cadono: prezzo e velocità di caduta
  cavolate: {
    orologio: { prezzo: 150, vel: 105, label: 'OROLOGIO!' },
    sigaro:   { prezzo: 60,  vel: 115, label: 'SIGARO!' },
    occhiali: { prezzo: 90,  vel: 110, label: 'OCCHIALI!' },
    scarpe:   { prezzo: 120, vel: 108, label: 'SCARPE ELEGANTI!' },
    polo:     { prezzo: 200, vel: 170, label: 'POLO MASSIMO DUTTI!' }   // rara e veloce
  },
  pesi: { orologio: 3, sigaro: 4, occhiali: 3, scarpe: 3, polo: 1 },
  poloLine: 'LA NUOVA COLLEZIONE\nMASSIMO DUTTI!!',   // Antonio la urla quando cade la polo
  spawnEvery: [430, 640], // ogni quanto cade una cavolata (ms) - più oggetti: meno chiaro dove va Antonio
  antonioSpeed: 145,      // Antonio corre verso le cavolate (Aurelio va a 230)
  saveLines: ['SGRADEVOLE!', 'AVVOCATO', 'BRUTTO GESTO', 'LORDI', 'MI CONSENTA', 'BRUTTISSIMO GESTO'],  // quando Aurelio gliela soffia
  // Fase 2: CAMERIERE DI BORDO. Aurelio porta un Camparino ad Antonio camminando sul ponte.
  // Tieni premuto = cammina; prima di ogni onda la prua si alza: se cammina durante il rollio, il Camparino trabocca.
  barca: {
    walkSpeed: 100,         // velocità di Aurelio sul ponte (px/s)
    reach: 38,              // distanza di consegna da Antonio (px)
    spillRate: 120,         // Camparino perso al secondo camminando durante il rollio (su 100)
    warnSpill: 30,          // ...e camminando nella seconda metà del preavviso (la prua è già alta)
    lightWaves: 1,          // la prima onda è leggera (serve a imparare)
    lightPower: 0.75,       // ...e fa perdere un po' meno
    warnMs: [1100, 750],    // preavviso (prua che si alza): prima onda / dopo
    rollMs: 1000,           // durata del rollio (pericolo)
    calmMs: [1300, 1900],   // tratto calmo tra due onde (3-4 passi)
    resumeCalmMs: 600,      // calma quando si riparte dopo una gag (poi arriva il preavviso dell'onda)
    doppiaCalmMs: 650,      // pausa tra le due onde ravvicinate dopo il Saint Barth
    pitch: 6,               // inclinazione massima della barca (gradi)
    impeccabile: 80,        // da qui in su: "CAMPARINO IMPECCABILE"
    goccio: 25,             // sotto: "HAI SALVATO IL GHIACCIO"
    // posizioni sul ponte (x nel mondo; poppa a sinistra = 0, prua a destra)
    lunghezza: 600, aurelioX: 480, antonioX: 290, macarenaX: 220, eliaX: 520, poppaX: 56,
    vittoX: 132, robiX: 178,   // Vitto e Robi ballano la Macarena verso poppa
    passoMs: 420               // durata di un passo della Macarena
  },
  // 1a gag: Vitto e Robi sbagliano il terzo passo della Macarena (alzano la mano sinistra)
  balloLines: ['Sto da Dio!'],   // lo dice correndo verso poppa, prima di "HYYY HA!"
  macarenaLines: ['Andiamo ragazze, il terzo\npasso è palmo destro\nverso l\'alto!', 'Robi... Vitto...\nle basi!'],
  saintBarth: 'Elia, ma quello\nè un Saint Barth?',
  hyyyha: 'HYYY HA!',
  karaoke: 'Ragazzi,\nstasera Karaoke',
  reward: { points: 300 },       // vinto: +300 e camparini al posto degli spritz per sempre
  losePoints: 150                // perso: Aurelio paga il conto (-150 punti)
};

// Mini-gioco Cheers (Francesco): "L'ultima prima che arrivino".
// Fuori dal Cheers Pub: Aurelio deve finire la pinta brindando con Francesco
// prima che arrivino Giorgio e Caiman (sono loro il conto alla rovescia).
export const CHEERS = {
  arriveMs: 52000,        // dopo quanto Giorgio e Caiman arrivano al tavolo (se non sbagli mai)
  // ERRORI: ogni errore (cin troppo presto, in ritardo o mancato, lasciare a metà, tenere premuto
  // dopo il sorso) li fa avvicinare di un balzo; al terzo errore arrivano subito = perso.
  maxErrori: 3,
  hopMs: 1500,            // di quanto si avvicinano a ogni errore (ms "regalati")
  cooldownPresto: 700,    // tra due errori "troppo presto" (contro chi tocca a raffica)
  graziaMs: 400,          // tolleranza per lasciare quando Francesco abbassa il bicchiere
  abbassaMs: 400,         // Francesco abbassa il bicchiere dopo aver bevuto
  // PENALITÀ "BICCHIERE GIÙ": dopo ogni errore, per tanto tempo Aurelio non può bere né brindare.
  bloccoMs: 2000,
  // finestre del "cin" rispetto al contatto dei bicchieri (ms prima / dopo)
  finestra:  { perfetto: 90,  primaBuono: 220, dopoBuono: 180 },
  tutorial:  { perfetto: 140, primaBuono: 380, dopoBuono: 300 },  // primo brindisi, più generoso
  // quanta birra (su 100) si beve tenendo premuto per tutto il sorso; il brindisi doppio vale metà
  sorso: { perfetto: 22, buono: 18 },
  // la sequenza dei brindisi (fissa, niente casualità)
  //   talk = Francesco parla; fake = alza il bicchiere in verticale (FINTA);
  //   toast = brindisi vero: reach = il bicchiere va in orizzontale verso Aurelio, drink = sorso
  beats: [
    { talk: 3200, say: "HO CONOSCIUTO UNA TIPA\nL'ALTRO GIORNO..." },
    { toast: true, reach: 900, drink: 2200, tutorial: true },
    { talk: 2000, say: 'INSOMMA LE HO PRESO\nUN SALAMINO' },
    { fake: 1400 },
    { talk: 1200 },
    { toast: true, reach: 650, drink: 1800 },
    { talk: 2200, say: 'STO WEEKEND\nVADO A VOGUERA' },
    { fake: 1200 },
    { toast: true, reach: 600, drink: 900, half: true, say: 'A JAVI!' },
    { talk: 700, say: '...E A LOLLO,\nSENNÒ SI OFFENDE!' },
    { toast: true, reach: 500, drink: 1000, half: true },
    { talk: 2000, say: 'DAI ANDIAMO AL MOSSO,\nSTASERA' },
    { toast: true, reach: 500, drink: 1600 },
    { talk: 1800, say: 'JAUVI!' },
    { fake: 1300 },
    { talk: 800 },
    { toast: true, reach: 450, drink: 1600 },
    { talk: 1600, say: 'SE CIAO CUMBÉ!' },
    { toast: true, reach: 450, drink: 1500 },
    { talk: 1500, say: 'ERA IL CUVVY!' },
    { fake: 1100 },
    { toast: true, reach: 450, drink: 1400 },
    { talk: 1200, say: "HO CONOSCIUTO UNA TIPA\nL'ALTRO GIORNO..." },
    { toast: true, reach: 420, drink: 1400 },
    { talk: 1000, say: 'STO WEEKEND\nVADO A VOGUERA' },
    { toast: true, reach: 420, drink: 1400 }
  ],
  // dopo l'ultimo brindisi Francesco continua a chiacchierare (niente più brindisi)
  filler: [
    { talk: 1400, say: 'SE CIAO CUMBÉ!' },
    { fake: 1200 },
    { talk: 1600, say: 'INSOMMA LE HO PRESO\nUN SALAMINO' },
    { fake: 1200 }
  ],
  mancatoLine: 'AURI?! IL CIN!',            // cin sbagliato (in ritardo o mai premuto) - provvisoria
  metaLine: 'AURI, NON SI\nLASCIA A METÀ!', // lasci prima che Francesco finisca di bere - provvisoria
  prestoLine: 'AURI, FAMMI FINIRE.',
  ascoltoLine: 'AURI, MA MI\nSTAI ASCOLTANDO?',
  winLines: ['MA AURELIO?', 'ERA QUI\nUN ATTIMO FA.'],
  loseLines: ['AH PERFETTO,\nSTAI ANCORA BEVENDO!', 'QUATTRO MEDIE!'],
  reward: { points: 300 },                // vinto (Cheers + Burraco): +300 e i free drink diventano birre in arrivo
  sbronzaMs: 8000                          // perso: sbronza nel livello (schermo che ondeggia, comandi imprecisi)
};

// Mini-gioco di Sergio: SOLO DIECI. Area calisthenics: Sergio fa handstand push-up dando le spalle
// ad Aurelio e ogni tanto si gira a controllare. Aurelio (tieni premuto = flessioni) deve farsi
// contare 10 flessioni facendone il meno possibile: ogni flessione VERA riempie i DOMS.
export const SOLODIECI = {
  // 29/11: Sergio fa la SUA serie e conta ad alta voce le sue ripetizioni, convinto che Aurelio lo segua.
  // Aurelio deve farne il meno possibile: quando Sergio si gira deve essere in movimento, sennò è beccato.
  serie: 16,              // ripetizioni di Sergio (la serie finisce al primo controllo dopo la 16ª; era 14, +2 girate dal 04/12)
  maxBeccato: 3,          // alla terza volta che Sergio lo becca fermo: perso
  domsMax: 15,            // flessioni reali che riempiono la barra "DOMS" (= sconfitta). 04/12: era 13; con finte e girate lunghe il bot perfetto ne fa 11-13
  repMs: 800,             // durata di una flessione di Aurelio (discesa + risalita)
  bottomAt: 0.45,         // a che punto della flessione Aurelio tocca giù (lì la flessione conta come fatta)
  graceMs: 120,           // tolleranza: Sergio "vede" ancora per tanto dopo essersi girato
  // Ritmo di Sergio, per fase (i controlli contano dall'inizio della partita, anche dopo un azzeramento)
  //   rep = handstand push-up normale; slow = l'ultimo, rallentato (inizio del segnale);
  //   sway = oscillazione in verticale; turn = la testa ruota; look = guarda Aurelio; back = torna a guardare il muro
  //   fake = probabilità di una FINTA (04/12): rallenta e oscilla come prima di girarsi, ma la testa NON ruota e riparte.
  //          Il segnale vero è solo la testa che ruota. Chi parte all'oscillazione spreca una flessione.
  //   long = probabilità di una GIRATA LUNGA (04/12): Sergio resta a guardare (lookLong ms) e Aurelio deve
  //          continuare a fare flessioni finché non si rigira (se si ferma mentre lo guarda = beccato).
  fasi: [
    { daControllo: 0, reps: [1, 1], repMs: 750, slow: 950,  sway: 300, turn: 250, look: 500, back: 200, hold: 0, double: 0, pausa: [0, 0], fake: 0, long: 0 },
    { daControllo: 2, reps: [0, 1], repMs: 720, slow: 900,  sway: 280, turn: 240, look: 480, back: 200, hold: 0.3, double: 0.25, pausa: [0, 200], fake: 0.35, long: 0.3 },
    { daControllo: 5, reps: [0, 1], repMs: 700, slow: 850,  sway: 260, turn: 220, look: 450, back: 180, hold: 0.25, double: 0, pausa: [0, 450], fake: 0.4, long: 0.35 }
  ],
  lookLong: [1400, 2100],  // durata di una girata lunga (= 2-3 flessioni da fare mentre guarda)
  longMax: 2,              // girate lunghe al massimo per partita
  fakeMax: 4,              // finte al massimo per partita
  longMin: 2,              // girate lunghe almeno per partita (se il caso non le ha fatte, arrivano verso la fine)
  longLine: '...',         // Sergio mentre guarda a lungo (provvisoria)
  holdMs: [500, 900],     // breve tenuta in verticale (fase 2 e 3)
  // una volta per partita Sergio si gira di scatto: segnale molto più corto (controllo scelto a caso tra questi)
  scatto: { controlli: [3, 5], slow: 600, sway: 150, turn: 140 },
  // Frasi
  numeri: ['UNO!', 'DUE!', 'TRE!', 'QUATTRO!', 'CINQUE!', 'SEI!', 'SETTE!', 'OTTO!', 'NOVE!', 'DIECI!',
           'UNDICI!', 'DODICI!', 'TREDICI!', 'QUATTORDICI!', 'QUINDICI!', 'SEDICI!', 'DICIASSETTE!', 'DICIOTTO!', 'DICIANNOVE!', 'VENTI!'],
  beccatoLines: ['EH NO, QUESTA\nNON VALE.', 'TI HO VISTO FERMO.', 'NON BARARE.'],
  beccatoLose: 'TERZA VOLTA.\nTI HO BECCATO!',   // provvisoria
  ludoDai: 'Dai Aurelito!',
  ludoDaiMax: 3,          // al massimo tante volte per partita
  catan: ['IO NON PARLO…', 'MA TU MI AIUTI\nAL CATAN.'],
  catanDopo: 2,           // il patto sul Catan può scattare dopo questo numero di controlli
  startLine: 'Vedi che Fra\nne ha fatte 10!',   // all'inizio: "guarda che stai facendo peggio di lui"
  winLines: ['Visto? Con la musica\nrussa è tutto\npiù facile.'],
  loseDue: 'Ne mancavano\nsolo due.',
  losePoche: 'Dai, ne mancavano\npoche.',
  voti: [[10, 'DOMS CONTENUTI'], [13, 'DOMS DEVASTANTI'], [99, 'DOMANI NON SI ALZA']],
  reward: { points: 300, domsMs: 6000 },  // vinto: +300 e DOMS corti nel livello
  domsMs: 15000                           // perso: DOMS lunghi nel livello (cibo e drink rimbalzano, più lento)
};

// Mini-gioco di Sergio, FASE 2: IL SAGGIO (si arriva qui solo se Aurelio ha vinto "Solo sette").
// Sfida ritmica: Ludo balla la sua coreografia, Sergio la segue da solo, Aurelio lo controlla il giocatore.
// 4 pulsanti (corsie): 0 SCIMMIONE (tieni), 1 SPINTA (tocca), 2 SALTO (tocca: salto della foto + arcobaleno), 3 QUADRATO (tieni: si disegna un quadrato a terra coi piedi).
// Tutti i numeri sono provvisori: si cambiano qui durante le prove.
export const SAGGIO = {
  beatMs: 500,            // 120 BPM
  countIn: 4,             // battute di "5, 6, 7, 8!" prima della prima nota
  leadMs: 1500,           // quanto tempo un segnale impiega a scendere fino alla linea
  perfectMs: 70,          // finestra PERFETTO (± ms)
  goodMs: 140,            // finestra BENE (± ms); oltre è MANCATO
  releaseTolMs: 160,      // si può lasciare una nota lunga fino a tanto prima della fine senza perdere punti
  emptyPenalty: 20,       // tocco a vuoto (nessun segnale vicino): punti tolti, si azzera la serie
  winAt: 0.6,             // applausi minimi per vincere (60% dei punti possibili)
  ovationAt: 0.85,        // da qui: STANDING OVATION
  // Sequenza fissa: [battuta, corsia, durata in battute (solo note lunghe)]. Mai due note insieme.
  sequenza: [
    [0, 1], [2, 1], [4, 2], [6, 2], [8, 1], [10, 2], [12, 3, 2],
    [16, 1], [17, 1], [18, 2], [20, 0, 4],
    [26, 2], [27, 2], [28, 1], [30, 3, 2], [33, 1], [34, 2], [35, 1], [36, 0, 4],
    [42, 1], [43, 2], [44, 1], [45, 2], [46, 3, 2], [49, 1], [50, 2], [51, 1], [52, 2], [54, 0, 4],
    [60, 2]
  ],
  mosse: ['SCIMMIONE', 'SPINTA', 'SALTO', 'QUADRATO'],
  // Transizione (stanza di Aurelio)
  javierLine: 'AURELIO, IL SAGGIO!',
  conto: ['5!', '6!', '7!', '8!'],                 // Ludo conta prima di partire
  // reward/malus nel livello: gli stessi di SOLODIECI (vinto: +300 e DOMS corti; perso: DOMS lunghi)
};

// Mini-gioco di Francesco, FASE 2: IL TORNEO DI BURRACO (si arriva qui solo se Aurelio è fuggito dal Cheers).
// Fruit Ninja al contrario: dall'alto cadono oggetti; con uno swipe si tagliano SOLO quelli dannosi.
// Tutti i numeri sono provvisori: si cambiano qui durante le prove.
export const BURRACO = {
  durationMs: 45000,
  // fasi: da quando (ms), ogni quanto nasce un oggetto, velocità di caduta (px/s), probabilità di un gruppo di 2
  phases: [
    { from: 0,     every: 900, speed: 98,  group: 0 },      // velocità +25% (29/11, era troppo facile)
    { from: 12000, every: 700, speed: 119, group: 0.25 },
    { from: 32000, every: 560, speed: 148, group: 0.35 }
  ],
  // pesi di comparsa. cut = va tagliato
  weights: { pinella: 31, jolly: 6, ticket: 9, certificato: 6, numero: 26, mail: 11, specchietto: 8 },
  cut: { numero: true, mail: true, specchietto: true },
  // punti per NOI
  pinellaPts: 20, jollyPts: 50, cutPts: 10, comboPts: 100, comboLen: 5,
  // punti per LORO (le avversarie)
  oppBasePerSec: 5,                     // fanno punti anche da sole, piano piano
  oppPinella: 30, oppJolly: 80,         // carte tagliate per sbaglio
  oppNumero: 30, oppMail: 30, oppSpecchietto: 40,   // oggetti dannosi lasciati cadere
  // Francesco: al 3° numero non tagliato va a rimorchiare
  distrMax: 3, awayMs: 5000, oppAwayPerSec: 12,
  // power-up FREE DRINK TIME (ogni 3 ticket salvati)
  freeEvery: 3, freeMs: 5000, freeSlow: 0.6, freeMult: 2,
  // power-down MALATTIA REVOCATA (certificato tagliato)
  callMs: 5000, callFast: 1.4, oppCallPerSec: 12,
  callLines: ['SÌ, SÌ, TI CONDIVIDO\nLO SCHERMO.', 'MA AVETE APERTO\nUN TICKET?', 'FACCIAMO UN\nALLINEAMENTO LUNEDÌ.', 'SCUSATE,\nERO IN MUTE.', 'SÌ, SONO OPERATIVO.'],
  bothPhoneLine: 'MA SIETE VENUTI A GIOCARE\nO A TELEFONARE?',
  wakeLine: 'AURELIO, ABBIAMO IL\nTORNEO DI BURRACO!',
  // battute provvisorie (da confermare)
  awayLine: 'TORNO SUBITO...',            // Francesco va a rimorchiare
  callFraLine: 'MA DAI, AURI!',          // Francesco esasperato per la call
  mirrorLine: 'MA COME SI PERMETTE!',    // la signora smascherata con lo specchietto
  mirrorSeenLine: 'HO VISTO TUTTO!',     // lo specchietto arriva in fondo: ha sbirciato
  ticketLine: 'NOOO, IL MIO DRINK!',     // Aurelio taglia un ticket
  pinellaLine: 'LA PINELLA NO!',         // Francesco quando tagli una pinella
  jollyLine: 'IL JOLLYYY!',              // Francesco disperato per il jolly
  loseLines: {
    carte:  { title: 'PINELLE TAGLIATE', fra: 'MA COME LE TAGLI\nLE PINELLE?!' },
    numeri: { title: 'FRANCESCO DISTRATTO', fra: 'ME LO DAI\nIL TUO NUMERO?' },
    lavoro: { title: 'MALATTIA REVOCATA', aur: 'SÌ, SONO OPERATIVO.' }
  },
  maxBirre: 8                             // free drink salvati -> birre in arrivo nel livello (massimo)
};

// L'assedio dell'Hashimuri (Carlos): il pentolone compare nel livello dopo il 4° amico battuto.
// Se non lo prendi o perdi il mini-gioco, torna come EPILOGO prima del Finale (lì non si perde mai).
export const HASHIMURI = {
  pourMs: 3300,          // tenendo premuto, quanto ci vuole per versare un litro
  sugarTaps: 22,         // tocchi sul sacchetto per una quantità "spropositata" di zucchero
  mintSugar: 6,          // tocchi di zucchero in più dopo la vodka alla menta ("MÁS AZÚCAR!")
  sipLoss: 0.45,         // un sorso di un Barbaro toglie il 45% dell'ultimo litro versato
  maxErrori: 3,          // al terzo errore si perde (solo nel livello)
  // eventi a copione, sempre uno alla volta: B = Barbaro, S = Sergio
  // dal 03/12 sera: 14 attacchi (10 Barbari, 4 Sergio) che si possono SOVRAPPORRE (max 2 insieme):
  // con una mano si versa, con l'altra si cacciano. Ogni attacco è più veloce del precedente.
  events: ['francesco', 'antonio', 'sergio', 'francesco', 'antonio', 'sergio', 'francesco', 'antonio', 'francesco', 'sergio', 'antonio', 'francesco', 'antonio', 'sergio'],
  firstAt: 4000,         // primo attacco (ms dopo la partenza)
  gapMs: 2600,           // tempo tra l'INIZIO di un attacco e l'inizio del successivo...
  gapMinMs: 1000,        // ...che scende fino a questo verso la fine
  maxTogether: 2,        // attacchi contemporanei al massimo
  hintGapMs: 4200,       // il primo attacco dei Barbari e il primo di Sergio arrivano da soli (c'è il suggerimento)
  ramp: 0.06,            // ogni attacco il 6% più veloce del precedente (l'ultimo ~1,8 volte il primo)
  firstSlow: 0.8,        // il primo attacco di ogni tipo va un po' più piano
  carlosEvery: 6500,     // ogni quanto Carlos scende in picchiata col bicchiere ad assaggiare
  carlosSip: 0.15,       // quanto toglie l'assaggio di Carlos (dell'ultimo litro versato; non è un errore)
  rushGapMs: 900,        // a ingredienti finiti gli eventi rimasti arrivano di fila ("ULTIMO ASSALTO!")
  windupMs: 1500,        // Barbaro: carica comica (gambe a ruota sul posto) prima di partire
  approachMs: 2600,      // Barbaro: corsa verso il pentolone (si può respingere fino all'ultimo)
  sneakMs: 3200,         // Sergio: camminata in punta di piedi fino al pentolone
  revealMs: 1100,        // Sergio: mostra la bottiglia prima di versare
  points: 300,           // vinto nel livello
  malusMs: 8000,         // perso: Carlos ruba i drink nel livello per 8 s
  carlosSpeed: 260,      // velocità di Carlos ladro nel livello (px/s)
  fall: 0.55,            // il pentolone nel livello cade più lento degli oggetti normali
  appearAfterMs: 4000,   // dopo il ritorno dal 4° amico
  lines: {
    carlos: 'PIÙ TARDI\nFACCIAMO UN DRINK',
    francesco: ['FAMMI SENTIRE SOLO\nSE È BUONO'],
    antonio: ['HYYY HA!', 'STO DA DIO!'],
    sergioReveal: ['SECONDO ME MANCA\nUN PO\' DI MENTA'],
    sergioCaught: 'MA È SEMPRE VODKA!',
    respinto: ['¡FUERA!', '¡QUE NO!'],
    sergioStop: '¡SERGIO,\nLA MENTA NO!',
    azucar: '¡MÁS AZÚCAR!'
  }
};

// Easter egg "OPERAZIONE UNIQLO" (05/12): dopo il 3° amico battuto un corteo invade viale Lombardia,
// poi Aurelio accompagna Antonio dalla Rinascente a Uniqlo. Una volta per partita, fuori leggenda:
// non conta come amico battuto e non ridà vite. Vinto (almeno 3 acquisti salvati) = occhiali da sole
// su Aurelio per il resto della partita (+ punti). Le battute segnate "prov." sono provvisorie (da confermare con Sergio).
export const UNIQLO = {
  appearAfterMs: 6000,   // nel livello: dopo il ritorno dal 3° amico
  points: 300,           // vinto (occhiali da sole)
  tiers: [5, 7, 8],      // acquisti salvati per: occhiali da sole / occhiali d'oro / abbraccio di Antonio
  tierPoints: [300, 450, 600],
  winItems: 5,           // acquisti da salvare (su 8: 5 in mano ad Antonio + 3 persi per strada) per vincere
  corteo: {              // invasione del livello (ms dall'inizio dell'evento)
    soundAt: 0, walkersAt: 1200, flagsAt: 3000, denseAt: 4500,
    slowFrom: 2500, stopAt: 7000,      // Aurelio rallenta fino a fermarsi
    controlUntil: 6000,                // poi il giocatore perde il controllo
    puzzledAt: 7600, wipeAt: 9200       // "?!" e poi la bandiera che copre lo schermo
  },
  // mini-gioco
  scroll: 105,           // velocità della strada (px/s)
  pace: [1, 1, 1.18, 1.38],   // la strada accelera nelle tre fasi (0-20 s, 20-40 s, dopo 40 s di copione)
  squeeze: 0.45,         // dalla 2a fase: probabilità che un gruppo arrivi con le transenne dall'altro lato (strada stretta)
  thief: { delay: 250, roadDelay: 700, margin: 14 },   // il maranza arriva sull'acquisto quando è a 'margin' px sopra Aurelio   // maranza ladri: partono dal bordo verso l'acquisto per terra
  distract: { reach: 34, maxMs: 3200 },   // Antonio davanti alla vetrina: vai a prenderlo entro ~3 s
  aurY: 300, antY: 354,  // Aurelio davanti, Antonio un passo dietro
  aurSpeed: 260,
  followDelayMs: 380,    // Antonio segue Aurelio con un po' di ritardo
  antSpeed: 210,
  // livello centro sociale (0-100): sale SOLO con i manifestanti innocui, non con il caos vero
  // a metà barra (tremble) gli scivola un acquisto, al 100% ne lancia due; per tremare di nuovo deve scendere sotto rearm
  meter: { near: 58, rate: 40, decay: 8, tremble: 50, rearm: 35, panicDrop: 40, ragazza: 45, tocco: 30, silvio: -60 },
  // copione (ms di "storia": durante le gag il tempo rallenta)
  script: { tutorial: 1500, road1: 6000, road2: 21000, road3: 39500, distrai1: 19000, distrai2: 34500, distrai3: 46500, lollo1: 10000, ragazza: 16000, tocco: 25000, lollo2: 31500, silvio: 37500, bidone: 43500, lollo3: 50000, fine: 56000 },
  lines: {
    sgradevole: 'SGRADEVOLE.',
    poliziotto: 'SIGNORE,\nVADA A SINISTRA!',
    mai: 'VOLGARE.',
    incontro: 'AURELIO! MENO MALE\nCHE CI SEI! DOBBIAMO\nANDARE DA UNIQLO!',
    paura: ['AURELIO, MA DOVE\nSIAMO FINITI?', 'AURELIO, QUESTI SI\nSTANNO AVVICINANDO!', 'SILVIO,\nPROTEGGIMI!', 'CON SILVIO NON\nSAREBBE SUCCESSO.', 'MA ALMENO UNIQLO\nÈ APERTO?'],
    // caos vero: Antonio non si scompone (prov.)
    calmo: ['MILANO VIVACE,\nOGGI', 'CHE BEL\nFUOCHINO', 'UN PO\' DI\nMOVIMENTO', 'TUTTO\nNORMALE'],
    ragazza: 'NON MI TOCCARE!',
    tocco: 'MI HA TOCCATO!\nMI HA TOCCATO!',
    disinfettante: 'AURELIO,\nDISINFETTANTE!',
    silvio: 'SILVIO...',
    hyyyha: 'HYYY HA!',
    lollo1: 'SCUSI, MI HANNO\nRUBATO LE AIRPODS.',
    cop: 'INDIETRO!\nINDIETRO!',          // prov.
    lollo2: 'LE MIE AIRPODS!\nMA CHE #@!%&...',
    lollo3: 'MI DICE CHE SONO\nANCORA QUA!',
    fine: 'STO DA DIO!',
    affare: 'GUARDA CHE\nAFFARE!',
    andiamo: 'ANTONIO,\nANDIAMO!',     // prov.
    aspetta: 'ASPETTAMI!',             // prov.
    rubato: ['SGRADEVOLE!', 'BRUTTO GESTO', 'LORDI'],   // quando un maranza gli ruba un acquisto
    abbraccio: 'ABBRACCIO!'           // prov.
  }
};
