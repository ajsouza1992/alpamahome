// Teoria básica: leitura de nomes de acordes, notas e qualidades.

export const NOTAS_SUSTENIDO = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTAS_BEMOL     = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Classe de altura (0–11) de uma nota como "C#", "Bb", "E". */
export function notaParaNumero(nota) {
  const m = /^([A-G])([#b]?)$/.exec(nota);
  if (!m) return null;
  let n = BASE[m[1]];
  if (m[2] === '#') n += 1;
  if (m[2] === 'b') n -= 1;
  return (n + 12) % 12;
}

export function numeroParaNota(n, preferirBemol = false) {
  const i = ((n % 12) + 12) % 12;
  return (preferirBemol ? NOTAS_BEMOL : NOTAS_SUSTENIDO)[i];
}

// Raiz, qualidade (tudo entre a raiz e a barra) e baixo invertido opcional.
const RE_ACORDE = /^([A-G])([#b]?)([^/\s]*)(?:\/([A-G][#b]?))?$/;

// Qualidades/extensões aceitas depois da raiz (já normalizadas, ver normalizarQualidade).
const RE_QUALIDADE = /^(m|dim|aug|sus2|sus4|5)?(6|7|7M|9|11|13)?(7M)?(sus2|sus4|add9|add11|b5|#5|b9|#9|b13|-|\+)*(\((?:[#b+-]?\d+(?:M)?[,/]?)+\))*$/;

/** Normaliza variações comuns de escrita da qualidade do acorde. */
export function normalizarQualidade(q) {
  let s = q.replace(/\s+/g, '');
  // Escrita antiga "E7/9" = "E7(9)"
  s = s.replace(/^(m?7M?|m?6)\/(\d+)$/, '$1($2)');
  s = s.replace(/maj7|Maj7|M7|7\+|Δ7?/g, '7M');
  s = s.replace(/^min/, 'm').replace(/^-(?=\d|$)/, 'm');
  s = s.replace(/^(°|º|o)(?=7?$)/, 'dim');
  s = s.replace(/^\+$/, 'aug');
  s = s.replace(/ø7?/, 'm7(b5)').replace(/m7b5/, 'm7(b5)');
  s = s.replace(/^sus$/, 'sus4');
  s = s.replace(/^\(add9\)$|^\(9\)$/, 'add9');
  // Notação brasileira: D4 = Dsus4, D2 = Dsus2, C9 = Cadd9
  s = s.replace(/^4(?=\(|$)/, 'sus4').replace(/^2(?=\(|$)/, 'sus2');
  if (s === '9') s = 'add9';
  s = s.replace(/^7sus4$/, '7(4)');
  return s;
}

/**
 * Lê um nome de acorde. Retorna { raiz, qualidade, baixo, original } ou null.
 * Ex.: "G/B" → { raiz:'G', qualidade:'', baixo:'B' }; "F7M" → { raiz:'F', qualidade:'7M' }.
 */
export function lerAcorde(nome) {
  if (typeof nome !== 'string') return null;
  const texto = nome.trim();
  const m = RE_ACORDE.exec(texto.replace(/(\d)\/(\d+)$/, '$1($2)'));
  if (!m) return null;
  const qualidade = normalizarQualidade(m[3]);
  if (!RE_QUALIDADE.test(qualidade)) return null;
  return { raiz: m[1] + m[2], qualidade, baixo: m[4] || null, original: texto };
}

export function ehAcorde(token) {
  return lerAcorde(token) !== null;
}

/** Monta o nome a partir das partes. */
export function nomeDoAcorde({ raiz, qualidade = '', baixo = null }) {
  return raiz + qualidade + (baixo ? '/' + baixo : '');
}

export function ehMenor(qualidade) {
  return /^m(?!aj)/.test(qualidade) && !qualidade.startsWith('maj');
}

/**
 * Lista de qualidades a tentar no banco, da mais fiel à mais simples.
 * Ex.: "m7(9)" → ["m7(9)", "m7", "m"].
 */
export function qualidadesCandidatas(qualidade) {
  const lista = [qualidade];
  const add = (q) => { if (!lista.includes(q)) lista.push(q); };
  // "7(4)" e "7sus4": o 4 substitui a terça, então sus4 soa mais perto que 7.
  if (/\(4\)|7sus4/.test(qualidade) && !ehMenor(qualidade)) add('sus4');
  const semParenteses = qualidade.replace(/\(.*?\)/g, '');
  add(semParenteses);
  const menor = ehMenor(semParenteses);
  if (/^dim/.test(semParenteses)) add('dim');
  if (/sus4/.test(semParenteses)) add('sus4');
  if (/sus2/.test(semParenteses)) add('sus2');
  if (/add9/.test(semParenteses)) add('add9');
  if (/7M/.test(semParenteses)) add(menor ? 'm' : '7M');
  else if (/7|9|11|13/.test(semParenteses)) add(menor ? 'm7' : '7');
  add(menor ? 'm' : '');
  return lista;
}

// Intervalos (em semitons a partir da raiz) de cada qualidade conhecida.
export const INTERVALOS = {
  '':     [0, 4, 7],
  m:      [0, 3, 7],
  '7':    [0, 4, 7, 10],
  m7:     [0, 3, 7, 10],
  '7M':   [0, 4, 7, 11],
  sus2:   [0, 2, 7],
  sus4:   [0, 5, 7],
  add9:   [0, 2, 4, 7],
  dim:    [0, 3, 6],
};

const NOMES_PT = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };
const QUALIDADES_PT = {
  '': 'maior', m: 'menor', '7': 'com sétima', m7: 'menor com sétima', '7M': 'com sétima maior',
  sus2: 'com segunda suspensa', sus4: 'com quarta suspensa', add9: 'com nona', dim: 'diminuto',
};

/** "Am" → "Lá menor"; "F#7" → "Fá sustenido com sétima"; "G/B" → "Sol maior com baixo em Si". */
export function nomeEmPortugues(nome) {
  const a = lerAcorde(nome);
  if (!a) return '';
  const nota = (n) => NOMES_PT[n[0]] + (n[1] === '#' ? ' sustenido' : n[1] === 'b' ? ' bemol' : '');
  const q = QUALIDADES_PT[a.qualidade];
  let texto = nota(a.raiz) + (q ? ' ' + q : ` (${a.qualidade})`);
  if (a.baixo) texto += ` com baixo em ${nota(a.baixo)}`;
  return texto;
}
