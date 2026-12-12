// Transposição (subir/descer semitons) e simplificação de acordes.
import { lerAcorde, notaParaNumero, nomeDoAcorde, ehMenor } from './teoria.js';

// Grafia mais comum nas cifras brasileiras quando a nota original não tem acidente.
const GRAFIA_PADRAO = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
const SUSTENIDOS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BEMOIS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function transporNota(nota, semitons) {
  const n = (notaParaNumero(nota) + semitons + 120) % 12;
  if (nota.includes('b')) return BEMOIS[n];
  if (nota.includes('#')) return SUSTENIDOS[n];
  return GRAFIA_PADRAO[n];
}

/** "G/B" +2 → "A/C#"; "Bb7M" −1 → "A7M". Nome inválido volta igual. */
export function transporAcorde(nome, semitons) {
  const a = lerAcorde(nome);
  if (!a || !semitons) return nome;
  // Mantém a grafia original da qualidade (ex.: "7/9", "maj7").
  const qualidadeOriginal = nome.trim().slice(a.raiz.length).replace(/\/[A-G][#b]?$/, '');
  return transporNota(a.raiz, semitons) + qualidadeOriginal + (a.baixo ? '/' + transporNota(a.baixo, semitons) : '');
}

/** Transpõe todas as ocorrências de acordes numa lista de nomes. */
export function transporLista(nomes, semitons) {
  return nomes.map((n) => transporAcorde(n, semitons));
}

/**
 * Versão básica do acorde: só maior ou menor, sem baixo invertido nem extensões.
 * F7M → F, G/B → G, Bm7 → Bm, Dsus4 → D, Bdim → Bm.
 */
export function simplificarAcorde(nome) {
  const a = lerAcorde(nome);
  if (!a) return nome;
  const menor = ehMenor(a.qualidade) || a.qualidade.startsWith('dim');
  return nomeDoAcorde({ raiz: a.raiz, qualidade: menor ? 'm' : '' });
}

/** Normaliza a soma de semitons para −11..+11 mostrando o menor caminho. */
export function normalizarSemitons(s) {
  let n = ((s % 12) + 12) % 12;
  if (n > 6) n -= 12;
  return n;
}
