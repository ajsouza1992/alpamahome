/* Miga Promo · 50 músicas instrumentais novas, tocadas pelo próprio app.
   Melodias famosas que já são livres (clássicas, folclore e Natal), em arranjos novos, e músicas originais.
   Escrita: "E5:2" = nota Mi 5 durando 2 passinhos (16 passinhos = 1 compasso de 4 tempos; 4 = 1 tempo). "-:4" = pausa.
   Acordes: um por compasso ("Am F C G"). */
(function () {
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (n) => { const m = n.match(/^([A-G])([#b]?)(-?\d)$/); if (!m) throw new Error("nota " + n); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
  /** melodia → um número por passinho (nota começa, 0 = continua, -1 = pausa) */
  const mel = (s, tr = 0) => { const out = []; s.replace(/\|/g, " ").trim().split(/\s+/).forEach((t) => { const [n, d] = t.split(":"), len = +(d || 2); out.push(n === "-" ? -1 : midi(n) + tr); for (let i = 1; i < len; i++) out.push(0); }); return out; };
  const QUAL = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], sus4: [0, 5, 7], "6": [0, 4, 7, 9] };
  /** acordes por compasso → { acordes, raiz } (acordes perto do Dó central, baixo na região grave) */
  const H = (s) => { const acordes = [], raiz = []; s.trim().split(/\s+/).forEach((c) => { const m = c.match(/^([A-G][#b]?)(.*)$/), q = QUAL[m[2]]; if (!q) throw new Error("acorde " + c); const pc = ((midi(m[1] + "4") % 12) + 12) % 12, r = 55 + ((pc - 7 + 12) % 12); acordes.push(q.map((i) => r + i)); raiz.push(31 + ((pc - 7 + 12) % 12)); }); return { acordes, raiz }; };
  const rep = (s, n) => Array(n).fill(s).join(" ");
  const L = (inst, s, o = {}) => ({ inst, entra: 0, longo: true, notas: mel(s, o.tr || 0), ...(o.vol != null ? { vol: o.vol } : {}), ...(o.entra != null ? { entra: o.entra } : {}) });

  // Batidas prontas
  const SEM = { kit: "room", prato: false };
  const POP = { kit: "dance", pump: true, k: "x...x...x...x...", s: "....x.......x...", p: "....x.......x...", h: "x.x.x.x.x.x.x.x.", o: "..o...o...o...o.", b: "..x-..x-..x-..x-", bx: "synbaixo" };
  const DEMBOW = { kit: "808", k: "x...x...x...x...", s: "...x..x....x..x.", h: "x.x.x.x.x.x.x.x.", b: "x...x...x...x...", bx: "808" };
  const FORRO = { kit: "std", k: "x..x....x..x....", aro: "....x.......x...", tri: "xxoxxxoxxxoxxxox", b: "x..x....x..x....", bx: "baixo", cp: "..x...x...x...x.", ac: "orgao", vol: { ac: 0.14, ld: 0.34 } };
  const XOTE = { kit: "std", k: "x.......x.x.....", aro: "....x.......x...", tri: "x.o.x.o.x.o.x.o.", b: "x.......x.x.....", bx: "baixo", cp: "x...x...x...x...", ac: "orgao", vol: { ac: 0.14, ld: 0.34 } };
  const VALSA = { np: 12, kit: "room", k: "x...........", s: "....x...x...", b: "x...........", bx: "baixo", cp: "....x...x...", ac: "piano", vol: { s: 0.35, ac: 0.2 } };

  const M = [];
  const S = (id, nome, desc, grupo, e, base) => M.push({ id: "nv_" + id, nome, desc, grupo, base: base || null, e });

  /* ================= Comemorar (seguidores, conquistas, empoderamento) — originais ================= */
  S("poderosa", "Poderosa", "original · hino de empoderamento, pop de pista", "comemorar", { ganho: 1.8, kit: "dance", pump: true, bpm: 122, k: "x...x...x...x...", p: "....x.......x...", s: "....x.......x...", h: "..x...x...x...x.", o: "..o...o...o...o.", b: "x..x..x.x..x..x.", bx: "synbaixo2", cp: "x..x..x...x..x..", ac: "piano", cp2: "x---------------", ac2: "pad", oh: "x...............", vol: { ac: 0.24, ac2: 0.12, ld: 0.26, ld2: 0.11 }, ...H("Gm Eb Bb F"),
    ld: L("voz", "D5:3 D5:3 Bb4:2 C5:4 D5:4 | Eb5:3 Eb5:3 D5:2 Bb4:8 | F5:3 F5:3 D5:2 Bb4:4 F5:4 | G5:4 F5:4 C5:8", { vol: 0.26 }),
    ld2: L("super", "G5:4 D5:2 G5:2 Bb5:4 A5:4 | G5:4 Eb5:2 G5:2 Bb5:8 | F5:4 D5:2 F5:2 Bb5:4 A5:4 | A5:4 F5:4 C5:8", { entra: 64, vol: 0.11 }) });
  S("rainha", "Rainha", "original · pop com 808, atitude de diva", "comemorar", { kit: "808", bpm: 104, k: "x.....x...x.....", s: "....x.......x...", p: "....x.......x...", h: "x.x.x.xxx.x.x.xx", b: "x-----x---x-----", bx: "808", cp: "x---------------", ac: "pad", cp2: "...x..x....x..x.", ac2: "ep", vol: { h: 0.26, ac: 0.12, ac2: 0.16, ld: 0.3 }, ...H("Fm Db Ab Eb"),
    ld: L("piano", "C5:2 -:2 C5:2 Eb5:2 F5:4 -:4 | Db5:2 -:2 Db5:2 F5:2 Ab5:4 -:4 | C5:2 -:2 C5:2 Eb5:2 Ab5:4 G5:4 | Eb5:4 F5:4 G5:8", { vol: 0.3 }) });
  S("conquista", "Conquista", "original · drop de festival para comemorar meta batida", "comemorar", { b: "..x-..x-..x-..x-", bx: "synbaixo2", vol: { ld: 0.13 }, ...H("Am F C G"),
    ld: L("super", "E5:2 E5:2 A5:2 E5:2 C6:2 B5:2 A5:2 G5:2 | A5:2 A5:2 F5:2 A5:2 C6:4 A5:4 | G5:2 G5:2 E5:2 G5:2 C6:2 B5:2 G5:2 E5:2 | D5:2 G5:2 B5:4 D6:4 B5:4", { vol: 0.13 }) }, "festival");
  S("diva", "Diva", "original · disco pop com baixo e metais", "comemorar", { ganho: 1.65, cp: "x.......x..x....", ac: "synbrass", ck: "..x...x...x...x.", cp2: "x---------------", ac2: "cordas", vol: { ac: 0.24, ac2: 0.12, ld: 0.26 }, ...H("Am7 Dm7 G7 Cmaj7"), bx: "slap", b: "x.xX..x.x..X.x..",
    ld: L("voz", "-:2 E5:2 G5:2 A5:4 G5:2 E5:4 | -:2 F5:2 A5:2 C6:4 A5:2 F5:4 | -:2 D5:2 G5:2 B5:4 A5:2 G5:4 | E5:4 G5:4 E5:8", { vol: 0.26 }) }, "disco");
  S("seguidores", "Mil seguidores", "original · house de comemoração com palmas e coro", "comemorar", { ganho: 1.7, cp: "x..x..x...x..x..", ac: "piano", cp2: "x---------------", ac2: "coro", vol: { ac: 0.24, ac2: 0.1, ld: 0.26 }, ...H("C G Am F"),
    ld: L("voz", "E5:2 -:2 G5:2 -:2 C6:4 G5:4 | D5:2 -:2 G5:2 -:2 B5:4 G5:4 | C5:2 -:2 E5:2 -:2 A5:4 E5:4 | F5:2 A5:2 C6:4 A5:8", { vol: 0.26 }) }, "housepiano");
  S("brilhamulher", "Brilha, mulher", "original · afrobeat leve e confiante", "comemorar", { ganho: 1.7, cp: "x..x....x..x....", ac: "ep", cp2: "x---------------", ac2: "pad", vol: { ac: 0.22, ac2: 0.12, ld: 0.28 }, ...H("C F G Am"),
    ld: L("voz", "G5:2 -:2 E5:2 G5:2 -:2 A5:2 G5:4 | F5:2 -:2 A5:2 C6:2 -:2 A5:2 F5:4 | G5:2 -:2 B5:2 D6:2 -:2 B5:2 G5:4 | E5:2 G5:2 A5:4 C6:4 A5:4", { vol: 0.28 }) }, "afrobeats");
  S("vitoria", "Rap de vitória", "original · rap orquestrado, cordas e piano", "comemorar", { ganho: 2.2, kit: "room", bpm: 88, k: "x.....x.x.......", s: "....x.......x...", h: "x.x.x.x.x.x.x.x.", b: "x.....x.x.......", bx: "synbaixo", cp: "x.x.x.x.x.x.x.x.", ac: "cordas", oh: "x...............", vol: { h: 0.26, ac: 0.14, ld: 0.32 }, ...H("Dm Dm Bb A"),
    ld: L("piano", "D5:2 F5:2 A5:2 D5:2 F5:2 A5:2 D6:2 A5:2 | D5:2 F5:2 A5:2 D5:2 F5:2 A5:2 E5:4 | D5:2 F5:2 Bb5:2 D5:2 F5:2 Bb5:2 D6:2 Bb5:2 | C#5:2 E5:2 A5:2 C#5:2 E5:2 A5:2 E5:4", { vol: 0.32 }) });

  /* ================= Suspense ================= */
  S("gruta", "Na Gruta do Rei da Montanha", "Grieg · suspense que acelera", "suspense", { ganho: 1.5, ...SEM, prato: true, bpm: 128, kit: "room", k: "x...x...x...x...", b: "x...x...x...x...", bx: "baixo", vol: { k: 0.6, ld: 0.34 }, ...H("Bm F# Bm D"),
    ld: L("piano", "B3:2 C#4:2 D4:2 E4:2 F#4:2 D4:2 F#4:4 | E#4:2 C#4:2 E#4:4 E4:2 C4:2 E4:4 | B3:2 C#4:2 D4:2 E4:2 F#4:2 D4:2 F#4:2 B4:2 | A4:2 F#4:2 D4:2 F#4:2 A4:8", { tr: 12 }) });
  S("tocata", "Tocata e Fuga", "Bach · órgão de filme de terror", "suspense", { ganho: 4, ...SEM, bpm: 72, cp: "x---------------", ac: "orgao", vol: { ac: 0.2, ld: 0.4 }, ...H("Dm A Dm A"),
    ld: L("orgao", "A5:1 G5:1 A5:14 | G5:1 F5:1 E5:1 D5:1 C#5:4 D5:8 | A4:1 G4:1 A4:14 | E4:2 F4:2 C#4:4 D4:8") });
  S("drillnoturno", "Drill noturno", "original · suspense pesado com 808", "suspense", { cp: "x---------------", ac: "cordas", cp2: "x---------------", ac2: "pad", vol: { ac: 0.16, ac2: 0.12, ld: 0.3, ld2: 0.2 }, ...H("Cm Ab Fm G"),
    ld: L("piano", "G5:3 Eb5:3 C5:2 D5:4 Eb5:4 | Ab5:3 Eb5:3 C5:2 Bb4:4 C5:4 | F5:3 C5:3 Ab4:2 G4:4 Ab4:4 | G4:3 B4:3 D5:2 F5:4 G5:4"),
    ld2: L("coro", "C5:16 | C5:16 | Ab4:16 | B4:16", { entra: 64 }) }, "drill");
  S("diesirae", "Dies Irae", "canto antigo · clima de mistério", "suspense", { ganho: 1.8, ...SEM, prato: true, bpm: 96, k: "x.......x.......", cp: "x---------------", ac: "cordas", oh: "x...............", vol: { k: 0.7, ac: 0.22, ld: 0.3 }, ...H("Dm Dm F C Dm Dm"),
    ld: L("coro", "F4:4 E4:4 F4:4 D4:4 | E4:4 C4:4 D4:4 D4:4 | F4:4 F4:4 G4:4 F4:4 | E4:4 D4:4 C4:4 E4:4 | F4:4 E4:4 D4:8 | -:16") });
  S("trailer", "Trailer épico", "original · tensão de filme com tambores", "suspense", { kit: "room", prato: true, bpm: 90, virada: true, k: "x.....x.x.....x.", s: "....x.......x...", oh: "x...............", b: "x---------------", bx: "reese", cp: "x.......x.......", ac: "synbrass", cp2: "x---------------", ac2: "cordas", vol: { ac: 0.22, ac2: 0.14, b: 0.4 }, ...H("Dm Bb Gm A"),
    ld: L("cordas", rep("D5:1 A4:1 F4:1 A4:1", 4) + " " + rep("D5:1 Bb4:1 F4:1 Bb4:1", 4) + " " + rep("D5:1 Bb4:1 G4:1 Bb4:1", 4) + " " + rep("E5:1 C#5:1 A4:1 C#5:1", 4), { vol: 0.26 }),
    ld2: L("metais", "D4:12 F4:4 | Bb3:16 | G3:12 Bb3:4 | A3:16", { tr: 12, entra: 64, vol: 0.3 }) });
  S("revelacao", "Revelação", "original · suspense com grave", "suspense", { kit: "808", bpm: 140, k: "x.........x.....", s: "........x.......", h: "x.x.x.x.x.x.x.x.", b: "x---------x-----", bx: "808", cp: "x---------------", ac: "cordas", vol: { h: 0.26, ac: 0.2, ld: 0.3 }, ...H("Am F Dm E"),
    ld: L("piano", "A5:2 E5:2 C5:2 E5:2 A5:2 E5:2 C5:2 E5:2 | F5:2 C5:2 A4:2 C5:2 F5:2 C5:2 A4:2 C5:2 | D5:2 A4:2 F4:2 A4:2 D5:2 A4:2 F4:2 A4:2 | E5:2 B4:2 G#4:2 B4:2 E5:2 B4:2 G#4:2 B4:2") });

  /* ================= Festa eletrônica (clássicos famosos) ================= */
  S("cancan", "Can-Can eletrônico", "Offenbach · a dança do cabaré na pista", "eletronica", { bpm: 140, ...H("C C G7 C"),
    ld: L("super", "C5:4 C5:4 D5:2 F5:2 E5:2 D5:2 | G5:4 G5:4 G5:2 A5:2 E5:2 F5:2 | D5:4 D5:4 D5:2 F5:2 E5:2 D5:2 | C5:2 C6:2 B5:2 A5:2 G5:2 F5:2 E5:2 D5:2", { vol: 0.12 }), vol: { ld: 0.12 } }, "eurodance");
  S("guilhermetell", "Guilherme Tell funk", "Rossini · o galope famoso no grave", "eletronica", { bpm: 130, ...H("A E A A"),
    ld: L("metais", "E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 E4:1 A4:2 B4:2 C#5:2 | E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 E4:1 A4:2 C#5:2 B4:2 | E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 E4:1 A4:2 B4:2 C#5:2 | A4:2 C#5:2 B4:2 G#4:2 E4:8", { tr: 12, vol: 0.3 }) }, "funkautomotivo");
  S("furelise", "Für Elise house", "Beethoven · piano de balada", "eletronica", { bpm: 122, ...H("Am Am E Am Am Am"),
    ld: L("piano", "E5:2 D#5:2 E5:2 D#5:2 E5:2 B4:2 D5:2 C5:2 | A4:4 C4:2 E4:2 A4:2 B4:6 | E4:2 G#4:2 B4:2 C5:8 E4:2 | E5:2 D#5:2 E5:2 D#5:2 E5:2 B4:2 D5:2 C5:2 | A4:4 C4:2 E4:2 A4:2 B4:6 | E4:2 C5:2 B4:2 A4:10", { vol: 0.36 }) }, "housepiano");
  S("odealegria", "Ode à Alegria EDM", "Beethoven · hino de festival", "eletronica", { bpm: 128, ...H("C G C G C G C C"),
    ld: L("super", "E5:4 E5:4 F5:4 G5:4 | G5:4 F5:4 E5:4 D5:4 | C5:4 C5:4 D5:4 E5:4 | E5:6 D5:2 D5:8 | E5:4 E5:4 F5:4 G5:4 | G5:4 F5:4 E5:4 D5:4 | C5:4 C5:4 D5:4 E5:4 | D5:6 C5:2 C5:8", { vol: 0.12 }) }, "festival");
  S("danubio", "Danúbio Azul dance", "Strauss · a valsa virou dance", "eletronica", { bpm: 124, ...H("D D D D G G"),
    ld: L("piano", "D4:4 D4:4 F#4:4 A4:4 | A4:8 A5:4 A5:4 | -:4 F#5:4 F#5:4 -:4 | D4:4 D4:4 F#4:4 A4:4 | A4:8 B5:4 B5:4 | -:4 G5:4 G5:4 -:4", { vol: 0.34 }) }, "dancepop");
  S("carmen", "Carmen reggaeton", "Bizet · a Habanera com batida latina", "eletronica", { ...DEMBOW, bpm: 96, cp: "x-------x-------", ac: "cordas", vol: { ac: 0.18, ld: 0.32 }, ...H("Dm Dm A7 Dm"),
    ld: L("metais", "D5:6 C#5:2 C5:2 C5:2 B4:4 | Bb4:6 A4:2 A4:2 Ab4:2 G4:4 | F4:2 E4:2 F4:2 E4:2 -:8 | F4:2 G4:2 A4:2 Bb4:2 A4:8") });
  S("primavera", "Primavera trance", "Vivaldi · As Quatro Estações na pista", "eletronica", { bpm: 136, ...H("E E B E"),
    ld: L("super", "E5:2 G#5:2 G#5:2 G#5:2 F#5:1 E5:1 B5:6 | B5:1 A5:1 G#5:2 G#5:2 G#5:2 F#5:1 E5:1 B5:6 | B5:1 A5:1 G#5:2 A5:2 B5:2 A5:2 G#5:2 F#5:4 | E5:2 G#5:2 G#5:2 G#5:2 F#5:1 E5:1 B5:6", { tr: -12, vol: 0.12 }) }, "trance");
  S("marchaturca", "Marcha Turca eletrônica", "Mozart · rapidinha e alegre", "eletronica", { bpm: 126, ...H("Am Am E Am"),
    ld: L("serra", "B4:1 A4:1 G#4:1 A4:1 C5:4 D5:1 C5:1 B4:1 C5:1 E5:4 | F5:1 E5:1 D#5:1 E5:1 B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1 C6:4 | A5:2 B5:2 C6:2 B5:2 A5:2 G#5:2 A5:2 E5:2 | F5:2 D5:2 C5:2 B4:2 A4:8", { vol: 0.22 }) }, "popeletronico");

  /* ================= Forró (originais) ================= */
  S("pedeserra", "Forró pé de serra", "original · sanfona, zabumba e triângulo", "forro", { ...FORRO, bpm: 112, ...H("G C D7 G"),
    ld: L("orgao", "D5:2 E5:2 G5:2 E5:2 D5:4 B4:4 | C5:2 E5:2 G5:2 F5:2 E5:4 C5:4 | D5:2 F#5:2 A5:2 F#5:2 E5:2 D5:2 C5:4 | B4:2 D5:2 G5:4 -:8") });
  S("pisadinha", "Pisadinha", "original · teclado de paredão, pra estourar o som do carro", "forro", { kit: "808", bpm: 152, k: "x...x...x...x...", p: "....x.......x...", h: "..x...x...x...x.", oh: "x...............", tri: "..x...x...x...x.", b: "x..x..x.x..x..x.", bx: "808", cp: "x---------------", ac: "pad", vol: { tri: 0.06, ac: 0.12, k: 1, ld: 0.3, ld2: 0.16 }, ...H("Em C G D"),
    ld: L("metais", "B4:6 E5:2 G5:4 F#5:4 | E5:6 D5:2 C5:4 B4:4 | D5:6 G5:2 B5:4 A5:4 | G5:4 F#5:4 D5:8", { vol: 0.3 }),
    ld2: L("serra", "-:8 E4:2 G4:2 B4:4 | -:8 C5:2 B4:2 G4:4 | -:8 B4:2 D5:2 G5:4 | -:8 A4:2 D5:2 F#5:4", { tr: 12, vol: 0.16 }) });
  S("baiao", "Baião arretado", "original · nordestino de verdade", "forro", { ...FORRO, bpm: 118, ...H("D D C D"),
    ld: L("orgao", "A4:2 D5:2 F#5:2 A5:2 G5:2 F#5:2 E5:4 | D5:2 F#5:2 A5:2 C6:2 B5:2 A5:2 G5:4 | E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C5:4 | D5:4 A4:4 D5:8") });
  S("forrohouse", "Forró house", "original · triângulo e zabumba na batida de balada", "forro", { ganho: 2.1, kit: "dance", pump: true, bpm: 124, k: "x...x...x...x...", p: "....x.......x...", h: "..x...x...x...x.", tri: "xxoxxxoxxxoxxxox", aro: "...x..x....x..x.", b: "x..x..x.x..x..x.", bx: "synbaixo2", cp: "x..x..x...x..x..", ac: "ep", cp2: "x---------------", ac2: "pad", vol: { tri: 0.07, ac: 0.18, ac2: 0.12, ld: 0.24 }, ...H("Dm Bb F C"),
    ld: L("voz", "A5:2 -:2 A5:2 G5:2 F5:2 -:2 D5:4 | -:4 F5:2 G5:2 A5:4 Bb5:4 | C6:2 -:2 A5:2 G5:2 F5:2 -:2 C5:4 | -:4 E5:2 F5:2 G5:4 E5:4", { vol: 0.24 }) });
  S("forroeletro", "Forró eletrônico", "original · forró com batida de paredão", "forro", { ...FORRO, bpm: 124, k: "x...x...x...x...", b: "x..x..x.x..x..x.", bx: "synbaixo", cp2: "x---------------", ac2: "pad", vol: { ac: 0.12, ac2: 0.12, ld: 0.32 }, ...H("Am F C G"),
    ld: L("orgao", "E5:2 E5:2 E5:2 D5:2 C5:2 D5:2 E5:4 | F5:2 F5:2 F5:2 E5:2 D5:2 C5:2 A4:4 | C5:2 C5:2 C5:2 B4:2 A4:2 B4:2 C5:4 | D5:2 D5:2 D5:2 C5:2 B4:2 G4:2 G4:4") });
  S("saojoaoeletro", "São João eletrônico", "original · quadrilha com drop de festival", "forro", { tri: "x.o.x.o.x.o.x.o.", b: "..x-..x-..x-..x-", bx: "synbaixo2", vol: { tri: 0.07, ld: 0.13 }, ...H("G Em C D"),
    ld: L("super", "D5:2 G5:2 B5:2 G5:2 A5:2 G5:2 E5:4 | E5:2 G5:2 B5:2 G5:2 A5:2 B5:2 G5:4 | C5:2 E5:2 G5:2 E5:2 F#5:2 E5:2 C5:4 | D5:2 F#5:2 A5:4 C6:4 B5:4", { vol: 0.13 }) }, "festival");

  /* ================= Festa e infantis (melodias livres) ================= */
  S("parabens", "Parabéns pra Você", "a mais cantada do mundo, em festa", "festa", { ganho: 1.6, ...VALSA, kit: "dance", bpm: 110, s: "....x...x...", p: "....x...x...", h: "x.x.x.x.x.x.", vol: { ac: 0.2, ld: 0.36 }, ...H("C G7 G7 C C F G7 C"),
    ld: L("piano", "A4:4 G4:4 C5:4 | B4:8 G4:3 G4:1 | A4:4 G4:4 D5:4 | C5:8 G4:3 G4:1 | G5:4 E5:4 C5:4 | B4:4 A4:4 F5:3 F5:1 | E5:4 C5:4 D5:4 | C5:8 G4:3 G4:1") });
  S("brilha", "Brilha, Brilha Estrelinha", "fofinha, com caixinha de música", "festa", { ...POP, kit: "room", pump: false, bpm: 104, k: "x.......x.......", p: "", s: "....x.......x...", o: "", vol: { h: 0.2, ld: 0.4 }, ...H("C F C G C G C G C F C C"),
    ld: L("glock", "C5:4 C5:4 G5:4 G5:4 | A5:4 A5:4 G5:8 | F5:4 F5:4 E5:4 E5:4 | D5:4 D5:4 C5:8 | G5:4 G5:4 F5:4 F5:4 | E5:4 E5:4 D5:8 | G5:4 G5:4 F5:4 F5:4 | E5:4 E5:4 D5:8 | C5:4 C5:4 G5:4 G5:4 | A5:4 A5:4 G5:8 | F5:4 F5:4 E5:4 E5:4 | D5:4 D5:4 C5:8") });
  S("funkrave", "Funk rave", "original · funk eletrônico que ferve", "festa", { bpm: 130, cp: "x..x..x.........", ac: "synbrass", vol: { ac: 0.26, ld: 0.12 }, ...H("Em Em C D"),
    ld: L("super", "E5:1 -:1 E5:1 -:1 G5:2 E5:2 -:2 B5:2 -:4 | E5:1 -:1 E5:1 -:1 G5:2 E5:2 -:2 D5:2 -:4 | C5:1 -:1 C5:1 -:1 E5:2 C5:2 -:2 G5:2 -:4 | D5:1 -:1 D5:1 -:1 F#5:2 D5:2 A5:4 F#5:4", { vol: 0.12 }) }, "funkautomotivo");
  S("axetrio", "Axé de trio", "original · tambores baianos, metais e trio elétrico", "festa", { ganho: 1.7, kit: "std", bpm: 118, k: "x.......x.......", tm: "m...g..gm...g.g.", aro: "x..x..x...x.x...", s: "..g..g.g..g..g.g", tb: "x.xxx.xxx.xxx.xx", cg: "X..x..X.x..X.x..", b: "x...x.x.x...x.x.", bx: "baixo", cp: "..x...x...x...x.", ac: "ep", cp2: "x---------------", ac2: "synbrass", vol: { tm: 0.75, ac: 0.18, ac2: 0.12, ld: 0.32 }, ...H("C F G C"),
    ld: L("metais", "-:2 G4:2 C5:2 E5:2 -:2 G5:4 E5:2 | -:2 A4:2 C5:2 F5:2 -:2 A5:4 F5:2 | -:2 B4:2 D5:2 G5:2 -:2 B5:2 A5:2 G5:2 | E5:2 G5:2 C6:4 G5:2 E5:2 C5:4", { vol: 0.32 }) });
  S("reggaetonfesta", "Reggaeton de festa", "original · perreo com piano e vozes", "festa", { ...DEMBOW, bpm: 96, p: "...x..x....x..x.", sh: "x.x.x.x.x.x.x.x.", b: "x..x..x.x..x..x.", cp: "x..x..x...x..x..", ac: "piano", cp2: "x---------------", ac2: "pad", vol: { ac: 0.2, ac2: 0.12, ld: 0.26 }, ...H("Am F C G"),
    ld: L("voz", "E5:3 E5:3 C5:2 D5:4 -:4 | C5:3 C5:3 A4:2 C5:4 -:4 | E5:3 E5:3 G5:2 E5:4 -:4 | D5:3 D5:3 B4:2 D5:4 -:4", { vol: 0.26 }) });
  S("korobeiniki", "Korobeiniki", "dança russa · a famosa do videogame", "festa", { bpm: 140, ...H("E Am E Am Dm C E Am"),
    ld: L("super", "E5:4 B4:2 C5:2 D5:4 C5:2 B4:2 | A4:4 A4:2 C5:2 E5:4 D5:2 C5:2 | B4:6 C5:2 D5:4 E5:4 | C5:4 A4:4 A4:8 | -:2 D5:4 F5:2 A5:4 G5:2 F5:2 | E5:6 C5:2 E5:4 D5:2 C5:2 | B4:4 B4:2 C5:2 D5:4 E5:4 | C5:4 A4:4 A4:8", { vol: 0.13 }) }, "eurodance");

  /* ================= Natal e Ano Novo ================= */
  S("noitefeliz", "Noite Feliz", "Natal · calma e emocionante", "natal", { ganho: 1.8, ...VALSA, bpm: 92, s: "", k: "", ac: "cordas", cp: "x-----------", tri: "", vol: { ac: 0.16, ld: 0.38 }, ...H("C C C C G7 G7 C C F F C C"),
    ld: L("piano", "G4:6 A4:2 G4:4 | E4:12 | G4:6 A4:2 G4:4 | E4:12 | D5:8 D5:4 | B4:12 | C5:8 C5:4 | G4:12 | A4:8 A4:4 | C5:6 B4:2 A4:4 | G4:6 A4:2 G4:4 | E4:12") });
  S("wewish", "We Wish You a Merry Christmas", "Natal · alegre, com sininhos", "natal", { ganho: 1.6, ...VALSA, kit: "dance", bpm: 132, h: "x.x.x.x.x.x.", vol: { ac: 0.2, ld: 0.32 }, ...H("G C A D B C D G"),
    ld: L("glock", "G4:4 G4:2 A4:2 G4:2 F#4:2 | E4:4 E4:4 E4:4 | A4:4 A4:2 B4:2 A4:2 G4:2 | F#4:4 D4:4 D4:4 | B4:4 B4:2 C5:2 B4:2 A4:2 | G4:4 E4:4 D4:2 D4:2 | E4:4 A4:4 F#4:4 | G4:8 D4:4", { tr: 12 }) });
  S("deckhalls", "Deck the Halls", "Natal · festa em casa", "natal", { bpm: 120, ...H("G G D G"),
    ld: L("piano", "D5:6 C5:2 B4:4 A4:4 | G4:4 A4:4 B4:4 G4:4 | A4:2 B4:2 C5:2 A4:2 B4:6 A4:2 | G4:4 F#4:4 G4:8", { vol: 0.36 }) }, "dancepop");
  S("carolbells", "Carol of the Bells", "Natal · sinos com clima de mistério", "natal", { ganho: 1.7, ...VALSA, bpm: 150, k: "x...........", s: "", cp: "x...........", ac: "cordas", vol: { k: 0.5, ac: 0.16, ld: 0.36 }, ...H("Gm Gm Gm Gm Gm Gm Gm Gm"),
    ld: L("glock", rep("Bb4:4 A4:2 Bb4:2 G4:4", 4) + " " + rep("D5:4 C5:2 D5:2 Bb4:4", 4)) });
  S("joyedm", "Joy to the World EDM", "Natal · o hino de Natal com drop de festival", "natal", { b: "..x-..x-..x-..x-", bx: "synbaixo2", vol: { ld: 0.12 }, ...H("D D G D"),
    ld: L("super", "D6:4 C#6:3 B5:1 A5:6 G5:2 | F#5:4 E5:4 D5:6 A5:2 | B5:6 B5:2 C#6:6 C#6:2 | D6:14 -:2", { tr: -12, vol: 0.12 }) }, "festival");
  S("auldlang", "Auld Lang Syne", "Ano Novo · a da virada do ano", "natal", { ganho: 1.5, bpm: 84, kit: "room", k: "x.......x.......", s: "....x.......x...", h: "x.x.x.x.x.x.x.x.", b: "x.......x.......", bx: "baixo", cp: "x-------x-------", ac: "cordas", vol: { h: 0.2, ac: 0.18, ld: 0.36 }, ...H("F C7 F Bb F C7 Dm F"),
    ld: L("piano", "F4:6 F4:2 F4:4 A4:4 | G4:6 F4:2 G4:4 A4:4 | F4:6 F4:2 A4:4 C5:4 | D5:12 D5:4 | C5:6 A4:2 A4:4 F4:4 | G4:6 F4:2 G4:4 A4:4 | F4:6 D4:2 D4:4 C4:4 | F4:12 C4:4") });

  /* ================= Chique e romântico ================= */
  S("canone", "Cânone em Ré", "Pachelbel · casamento e elegância", "chique", { ...SEM, np: 8, bpm: 72, b: "x-------", bx: "baixo", cp: "x---....", ac: "piano", cp2: "x-------", ac2: "cordas", vol: { ac: 0.16, ac2: 0.12, ld: 0.32 }, ...H("D A Bm F#m G D G A"),
    ld: L("cordas", "F#5:8 E5:8 D5:8 C#5:8 B4:8 A4:8 B4:8 C#5:8") });
  S("deepchique", "Deep house chique", "original · elegante, de vitrine", "chique", { ganho: 1.7, vol: { ld: 0.24 }, ...H("Am7 Dm7 G Cmaj7"),
    ld: L("voz", "-:4 E5:2 G5:2 A5:4 G5:4 | -:4 F5:2 A5:2 C6:4 A5:4 | -:4 D5:2 G5:2 B5:4 A5:4 | G5:6 E5:2 E5:8", { vol: 0.24 }) }, "deephouse");
  S("gymnopedie", "Gymnopédie", "Satie · piano delicado", "chique", { ganho: 3.6, ...SEM, np: 12, bpm: 70, b: "x...........", bx: "piano", cp: "....x-------", ac: "piano", vol: { b: 0.3, ac: 0.18, ld: 0.32 }, ...H("Gmaj7 Dmaj7"),
    ld: L("piano", "F#5:4 A5:4 G5:4 | F#5:4 C#5:4 B4:4 | C#5:4 D5:4 A4:4 | A4:12 | -:24", { entra: 24 }) });
  S("afrochique", "Afro house elegante", "original · percussão africana e piano", "chique", { ganho: 1.8, vol: { ld: 0.28 }, ...H("Am Am F G"),
    ld: L("piano", "A5:2 -:2 E5:2 -:2 C5:2 E5:2 A5:2 B5:2 | C6:2 -:2 B5:2 A5:2 E5:4 -:4 | F5:2 -:2 A5:2 C6:2 B5:2 A5:2 F5:4 | G5:2 -:2 B5:2 D6:2 C6:2 B5:2 G5:4", { vol: 0.28 }) }, "afrohouse");
  S("tropicalhouse", "Tropical house", "original · verão, leve e alegre", "chique", { ganho: 2.2, kit: "dance", pump: true, bpm: 104, k: "x...x...x...x...", p: "....x.......x...", h: "..x...x...x...x.", sh: "x.x.x.x.x.x.x.x.", b: "x..x....x.x.....", bx: "synbaixo", cp: "x..x..x...x..x..", ac: "piano", cp2: "x---------------", ac2: "pad", vol: { ac: 0.18, ac2: 0.12, ld: 0.28 }, ...H("F C Dm Bb"),
    ld: L("voz", "A5:2 C6:2 A5:2 G5:2 -:2 F5:2 G5:4 | E5:2 G5:2 E5:2 C5:2 -:2 D5:2 E5:4 | F5:2 A5:2 F5:2 D5:2 -:2 E5:2 F5:4 | D5:2 F5:2 G5:4 A5:8", { vol: 0.28 }) });
  S("brahms", "Canção de Ninar", "Brahms · suave, de fundo", "chique", { ganho: 1.8, ...VALSA, bpm: 84, k: "", s: "", ac: "ep", vol: { ac: 0.14, ld: 0.34 }, ...H("C C F C G7 G7 G7 C"),
    ld: L("kalimba", "G4:8 E4:2 E4:2 | G4:8 E4:2 G4:2 | C5:4 B4:6 A4:2 | A4:4 G4:4 D4:2 E4:2 | F4:4 D4:4 D4:2 E4:2 | F4:8 D4:2 F4:2 | B4:2 A4:2 G4:4 B4:4 | C5:8 E4:2 E4:2", { tr: 12 }) });

  /* ================= Atuais (originais) ================= */
  S("funkmiga", "Funk da Miga", "original · funk de paredão", "atuais", { ...H("Em Em C D"),
    ld: L("voz", "E5:2 -:2 E5:2 -:2 G5:2 E5:2 -:4 | D5:2 -:2 D5:2 -:2 E5:2 B4:2 -:4", { vol: 0.26 }) }, "funkautomotivo");
  S("trapluxo", "Trap luxo", "original · 808 e piano", "atuais", { kit: "808", bpm: 140, k: "x.........x..x..", s: "........x.......", h: "x.x.x.x.xrx.x.rr", b: "x---------x--x--", bx: "808", cp: "x---------------", ac: "pad", vol: { h: 0.28, ac: 0.14, ld: 0.3 }, ...H("Cm Ab Eb G"),
    ld: L("piano", "G5:4 Eb5:4 C5:4 Eb5:4 | Ab5:4 Eb5:4 C5:4 Eb5:4 | G5:4 Eb5:4 Bb4:4 Eb5:4 | G5:4 D5:4 B4:4 D5:4") });
  S("phonkmiga", "Phonk da Miga", "original · cowbell e grave sujo", "atuais", { ...H("Fm Eb"),
    ld: L("cowbell", "F5:2 F5:2 Ab5:2 F5:2 C6:2 Bb5:2 Ab5:2 F5:2 | Eb5:2 Eb5:2 G5:2 Eb5:2 Bb5:2 Ab5:2 G5:2 Eb5:2") }, "phonkdrift");
  S("sertanejopop", "Sertanejo pop", "original · bateria, piano e cordas de modão moderno", "atuais", { ganho: 1.8, kit: "std", bpm: 90, virada: true, k: "x.......x.x.....", s: "....x.......x...", h: "x.x.x.x.x.x.x.x.", b: "x.....x.x.......", bx: "baixo", cp: "x..x..x...x..x..", ac: "piano", cp2: "x---------------", ac2: "cordas", vol: { h: 0.22, ac: 0.2, ac2: 0.12, ld: 0.32 }, ...H("G D Em C"),
    ld: L("ep", "B4:2 D5:2 G5:3 F#5:1 F#5:4 D5:4 | A4:2 D5:2 F#5:3 E5:1 E5:4 D5:4 | B4:2 E5:2 G5:3 F#5:1 G5:4 B5:4 | A5:4 G5:2 E5:2 D5:8", { vol: 0.32 }) });
  S("pagode", "Pagode", "original · pandeiro e suingue", "atuais", { kit: "std", bpm: 96, balanco: 0.1, k: "x.......x.......", tb: "x.xxx.xxx.xxx.xx", cg: "..X...x...X..x..", sh: "x.x.x.x.x.x.x.x.", b: "x..x...xx..x...x", bx: "baixo", cp: "x..x..x...x..x..", ac: "ep", vol: { ac: 0.2, ld: 0.3 }, ...H("Dm7 G7 Cmaj7 A7"),
    ld: L("ep", "A4:2 C5:2 F5:3 E5:1 D5:4 -:4 | B4:2 D5:2 F5:3 E5:1 D5:4 -:4 | G4:2 B4:2 E5:3 D5:1 C5:4 -:4 | C#5:2 E5:2 G5:3 F5:1 E5:4 -:4") });
  S("piseiro", "Piseiro", "original · teclado de paredão", "atuais", { kit: "808", bpm: 120, k: "x...x...x...x...", s: "....x.......x...", h: "..x...x...x...x.", b: "x..x..x.x..x..x.", bx: "808", vol: { h: 0.26, ld: 0.2 }, ...H("Am F C G"),
    ld: L("serra", "A5:2 A5:2 G5:2 A5:2 C6:2 A5:2 G5:2 E5:2 | F5:2 F5:2 E5:2 F5:2 A5:2 F5:2 E5:2 C5:2 | G5:2 G5:2 F5:2 G5:2 C6:2 G5:2 F5:2 E5:2 | D5:2 E5:2 G5:2 E5:2 D5:4 B4:4") });
  S("bregafunk", "Brega funk", "original · batida quebrada do Recife", "atuais", { kit: "808", bpm: 85, k: "x...x..x..x.x...", s: "....x.......x...", p: "....x.......x...", h: "x.x.x.x.x.x.x.x.", b: "x...x..x..x.x...", bx: "808", vol: { h: 0.26, ld: 0.26 }, ...H("Em C G D"),
    ld: L("voz", "B4:2 -:2 E5:2 -:2 G5:2 -:2 F#5:2 E5:2 | -:4 C5:2 E5:2 G5:4 E5:4 | D5:2 -:2 G5:2 -:2 B5:2 -:2 A5:2 G5:2 | -:4 F#5:2 D5:2 A4:8") });
  S("axe", "Axé", "original · metais e percussão baiana", "atuais", { kit: "std", bpm: 124, k: "x...x...x...x...", s: "..x...x...x..xx.", cg: "X.x.X.x.X.x.X.x.", tb: "x.x.x.x.x.x.x.x.", b: "x..x..x.x..x..x.", bx: "baixo", cp: "..x...x...x...x.", ac: "ep", vol: { ac: 0.16, ld: 0.3 }, ...H("D G A D"),
    ld: L("metais", "A4:2 D5:2 F#5:2 A5:2 -:2 A5:2 F#5:2 A5:2 | B5:2 G5:2 D5:2 B4:2 -:2 G5:2 B5:2 G5:2 | C#6:2 A5:2 E5:2 C#5:2 -:2 E5:2 G5:2 E5:2 | D5:4 F#5:4 A5:8", { tr: -12 }) });
  S("tropical", "Tropical", "original · marimba de verão", "atuais", { bpm: 108, ...H("F C G Am"),
    ld: L("piano", "A5:2 G5:2 F5:2 C5:2 -:2 C5:2 D5:2 F5:2 | G5:2 E5:2 C5:2 G4:2 -:2 C5:2 E5:2 G5:2 | B5:2 G5:2 D5:2 B4:2 -:2 D5:2 G5:2 B5:2 | C6:2 A5:2 E5:2 C5:2 -:2 E5:2 A5:4", { vol: 0.4 }) }, "dancepop");
  S("lofi", "Lo-fi", "original · relaxante, de fundo", "atuais", { ganho: 1.4, ...H("Fmaj7 Em7 Dm7 Cmaj7"),
    ld: L("ep", "A5:4 G5:2 E5:2 -:8 | G5:4 E5:2 D5:2 -:8 | F5:4 E5:2 C5:2 -:8 | E5:4 D5:2 B4:2 C5:8", { vol: 0.34 }) }, "chill");
  S("suspensetiktok", "Suspense de TikTok", "original · pizzicato de \"o que será?\"", "atuais", { kit: "808", bpm: 100, k: "x.......x.......", s: "", h: "", b: "x.......x.......", bx: "808", cp: "x---------------", ac: "pad", vol: { k: 0.7, ac: 0.12, ld: 0.36 }, ...H("Cm Cm"),
    ld: L("piano", "C5:1 -:1 Eb5:1 -:1 C5:1 -:1 Eb5:1 -:1 G5:2 -:2 F#5:2 -:2 | C5:1 -:1 Eb5:1 -:1 C5:1 -:1 Eb5:1 -:1 Ab5:2 -:2 G5:4") });
  S("cinema", "Trilha de cinema", "original · épica, para grandes revelações", "atuais", { kit: "room", bpm: 90, virada: true, k: "x.....x.x.......", s: "....x.......x...", b: "x-------x-------", bx: "baixo", cp: "x-------x-------", ac: "cordas", cp2: "x...............", ac2: "metais", oh: "x...............", vol: { ac: 0.22, ac2: 0.2, ld: 0.32 }, ...H("Dm Bb F C"),
    ld: L("metais", "D5:6 A4:2 D5:4 F5:4 | F5:6 D5:2 Bb4:8 | C5:6 F5:2 A5:8 | G5:6 E5:2 C5:8") });

  window.MIGA_MUSICAS = M;
  // músicas trocadas: quem já tinha escolhido a antiga ganha a nova no lugar
  window.MIGA_MUSICAS_ALIAS = {"nv_funebre": "nv_drillnoturno", "nv_luar": "nv_trailer", "nv_xote": "nv_pisadinha", "nv_arrastape": "nv_forrohouse", "nv_saojoao": "nv_saojoaoeletro", "nv_freimartinho": "nv_funkrave", "nv_santos": "nv_axetrio", "nv_cucaracha": "nv_reggaetonfesta", "nv_tannenbaum": "nv_joyedm", "nv_nupcial": "nv_deepchique", "nv_greensleeves": "nv_afrochique", "nv_minueto": "nv_tropicalhouse", "nv_sertanejo": "nv_sertanejopop"};
  window.MIGA_MUSICAS_GRUPOS = [["comemorar", "Comemorar"], ["suspense", "Suspense"], ["eletronica", "Festa eletrônica"], ["forro", "Forró"], ["festa", "Festa e infantis"], ["natal", "Natal"], ["chique", "Chique"], ["atuais", "Atuais"]];
})();

/* Batida própria de cada música (2 compassos = 32 passinhos). x = toca, X = forte, g = caixa fantasma, r = rufo de chimbal, o = chimbal aberto.
   rolo = subida de caixa antes do refrão · virada = virada de tons. Vale para as músicas novas e as antigas do app. */
(function () {
  const B = {
    // house
    housepiano: { k: "x...x...x...x...x...x...x...x..x", p: "....x.......x.......x.......x...", h: "..x...x...x...x...x...x...x.xx.x", rolo: true },
    deephouse: { balanco: 0.12, k: "x...x...x...x...x...x...x...x...", p: "....x.......x.......x.......x.x.", h: "..x.x.x...x.x.x...x.x.x...x.x.xx", aro: "...x......x....x" },
    basshouse: { k: "x...x...x...x...x...x...x...x.x.", s: "....x.......x...", p: "", h: "x.xxx.xxx.xxx.xxx.xxx.xxx.xxx.xx", o: "..o...o...o...o." },
    seguidores: { k: "x...x...x...x...x...x...x..xx...", p: "....x.......x.x.....x.......x.x.", h: "..x...x...x...x.", sh: "xxxxxxxxxxxxxxxx", tb: "....x.......x...", rolo: true },
    furelise: { k: "x...x...x...x...x...x...x...xxxx", h: "xx.xxx.xxx.xxx.x", o: "..o...o...o...o.", p: "....x.......x..." },
    pisadinha: { s: "....x.......x.......x.......x.xx", p: "", h: "x.xxx.xxx.xxx.xx", oh: "", virada: true },
    deepchique: { balanco: 0.15, k: "x...x...x...x...x...x...x...x.x.", aro: "..x..x....x..x..", h: "..x...x...x...x.", sh: "x.x.x.x.x.x.x.x." },
    // festival e EDM
    festival: { k: "x...x...x...x...x...x...x...xxxx", rolo: true },
    treinoedm: { p: "....x.......x.......x.......x.x.", h: "x.x.x.x.x.x.x.x.", rolo: true },
    conquista: { s: "....x.......x...", p: "....x.......x...", o: "..o...o...o...o.", h: "xxxxxxxxxxxxxxxx", rolo: true },
    odealegria: { h: "xxxxxxxxxxxxxxxx", o: "", r: "x.x.x.x.x.x.x.x.", rolo: true },
    saojoaoeletro: { k: "x..x....x..x....", aro: "....x.......x...", h: "..x...x...x...x.", o: "", virada: true },
    joyedm: { h: "x.x.x.x.x.x.x.x.", tb: "xxxxxxxxxxxxxxxx", o: "", rolo: true },
    poderosa: { k: "x...x...x...x...x...x...x...x...", s: "....x.......x.......x.......x.xx", h: "xxxxxxxxxxxxxxxx", o: "", rolo: true },
    // dance
    slaphouse: { h: "..x.x.x...x.x.xx", aro: "...x..x...x..x.." },
    popeletronico: { k: "x.....x...x.....x.....x...x..x..", s: "....x.......x...", p: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
    marchaturca: { k: "x...x...x...x...x...x...x.x.x.x.", h: "x.xxx.xxx.xxx.xx", o: "" },
    forrohouse: { h: "", sh: "x.xxx.xxx.xxx.xx" },
    tropicalhouse: { k: "x.......x.......x.......x.x.....", h: "..x...x...x...x." },
    danubio: { h: "x.xxx.xxx.xxx.xx", o: "", rolo: true },
    deckhalls: { tb: "xxxxxxxxxxxxxxxx", h: "", o: "..o...o...o...o." },
    tropical: { s: "...x..x....x..x.", p: "", h: "x.x.x.x.x.x.x.x.", o: "" },
    cancan: { s: "..x...x...x...x.", p: "", o: "", rolo: true },
    korobeiniki: { h: "x.x.x.x.x.x.x.x.", tb: "....x.......x...", rolo: true },
    primavera: { h: "..x...x...x...x.", o: "", r: "x.x.x.x.x.x.x.x.", rolo: true },
    // funk brasileiro
    funkrave: { s: "", p: "....x.......x...", h: "xxxxxxxxxxxxxxxx", o: "..o...o...o...o." },
    funkmiga: { k: "x..x..x...x..x..", s: "....x..x....x...", p: "", aro: "..x...x..x...x.." },
    guilhermetell: { k: "x..x...x..x.x...", s: "...x..x....x..x.", p: "" },
    funkphonk: { k: "x..x..x...x.x...x..x..x...x..xx." },
    // disco, afro, forró e outros
    diva: { h: "xxxxxxxxxxxxxxxx", o: "..o...o...o...o.", p: "....x.......x...", tb: "x.x.x.x.x.x.x.x." },
    brilhamulher: { k: "x...x..x..x.x...", aro: "..x..x...x..x...", sh: "x.xxx.xxx.xxx.xx", cg: "X..x..x.X..x..x.", s: "....x.......x..." },
    afrochique: { aro: "x..x..x...x..x..", cg: "..X..x..X...x.x.", sh: "x.xxx.xxx.xxx.xx" },
    baiao: { k: "x..x...x..x.....x..x...x..x.x...", virada: true },
    pedeserra: { k: "x.......x..x...." },
    auldlang: { h: "", r: "x.x.x.x.x.x.x.x." },
    phonkmiga: { k: "x..x..x...x..x..", h: "x.xxx.xxx.xxx.xx" },
    lofi: { k: "x......x.x......", h: "x.xx.xx.x.xx.xxx" },
    treinotrap: { k: "x.....x...x..x..", h: "x.x.xrx.x.x.xrr." },
    liquiddnb: { s: "....x..g.g..x...", h: "x.x.xx.x.x.xx.x." },
    drillnoturno: { k: "x.....x....x.x..", s: "........x.......", h: "x..x..x...x..x.r" },
    trance: { rolo: true },
    eurodance: { rolo: true }
  };
  window.MIGA_BATIDAS = B;
})();
