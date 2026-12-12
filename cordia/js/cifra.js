// Parser de cifra em texto puro (formato do Cifra Club: acordes numa linha, letra embaixo).
import { lerAcorde } from './teoria.js';

const RE_SECAO = /^\s*\[([^\]]+)\]\s*/;                       // [Intro], [Refrão], [Tab - Solo]
const RE_TAB = /^\s*[EADGBe]\s*[|:]?[-|0-9hpbr\/\\~x()\s.]*[-|]{3,}/; // E|---0---|
const RE_REPETICAO = /^\(?\s*(?:(\d+)\s*[xX]|[xX]\s*(\d+))\s*\)?$/; // (2x) 2x x2
const SEPARADORES = new Set(['|', '||', '-', '–', '—', '/', '...', '…', '%', '(', ')']);
const RE_TOM = /^\s*tom\s*:\s*([A-G][#b]?m?)\b/i;
const RE_CAPO = /capotraste\s+na\s+(\d+)/i;
const RE_FIM = /^\s*(composi[cç][aã]o de|colabora[cç][aã]o e revis[aã]o|enviada por|adicionar [àa] playlist)/i;

function limparToken(t) {
  // "(Am)" → "Am", mas "Am7(9)" fica igual.
  if (/^\(.*\)$/.test(t) && lerAcorde(t.slice(1, -1))) return t.slice(1, -1);
  return t.replace(/[,;*]+$/, '');
}

/**
 * Analisa uma linha. Retorna { tipo: 'vazia'|'secao'|'tab'|'acordes'|'letra', ... }.
 * Linhas de acordes trazem { acordes: [{ nome, coluna }], repetir }.
 */
export function analisarLinha(linha) {
  const texto = linha.replace(/\t/g, '    ').replace(/\s+$/, '');
  if (!texto.trim()) return { tipo: 'vazia' };
  if (RE_TAB.test(texto)) return { tipo: 'tab' };

  let resto = texto;
  let secao = null;
  const m = RE_SECAO.exec(resto);
  if (m) {
    secao = m[1].trim();
    // Mantém as colunas: troca a marcação por espaços.
    resto = ' '.repeat(m[0].length) + resto.slice(m[0].length);
  }

  const acordes = [];
  let repetir = 1;
  let palavras = 0;
  const re = /\S+/g;
  let t;
  while ((t = re.exec(resto))) {
    const bruto = t[0];
    if (SEPARADORES.has(bruto)) continue;
    const rep = RE_REPETICAO.exec(bruto);
    if (rep) { repetir = parseInt(rep[1] || rep[2], 10); continue; }
    const token = limparToken(bruto);
    if (lerAcorde(token)) acordes.push({ nome: token, coluna: t.index });
    else palavras++;
  }

  if (acordes.length && palavras === 0) return { tipo: 'acordes', secao, acordes, repetir };
  if (secao) return { tipo: 'secao', secao: secao, ehTab: /^tab\b/i.test(secao) };
  return { tipo: 'letra', texto };
}

/** Linha com o alfabeto (A B C D E F G…) vinda de menus copiados junto: não é música. */
function pareceAlfabeto(acordes) {
  const nomes = acordes.map((a) => a.nome).join(' ');
  return /A B C D E F G/.test(nomes);
}

/**
 * Lê a cifra inteira.
 * Retorna {
 *   acordes: [{ nome, secao, letra, coluna, linha }],  // na ordem em que se toca (com repetições)
 *   linhas:  [{ tipo, ... }],                           // para mostrar a cifra com a letra
 *   unicos:  ['Em', 'Am', ...],                         // na ordem em que aparecem
 *   tom, capo
 * }
 */
export function lerCifra(texto) {
  const brutas = String(texto || '').replace(/\r\n?/g, '\n').split('\n');
  const linhas = [];
  const acordes = [];
  let secaoAtual = null;
  let dentroDeTab = false;
  let tom = null;
  let capo = null;

  for (let i = 0; i < brutas.length; i++) {
    const original = brutas[i];
    if (RE_FIM.test(original)) break;
    const mt = RE_TOM.exec(original);
    if (mt && !tom) { tom = mt[1]; continue; }
    const mc = RE_CAPO.exec(original);
    if (mc) { capo = parseInt(mc[1], 10); continue; }

    const info = analisarLinha(original);
    if (info.tipo === 'secao' || (info.tipo === 'acordes' && info.secao)) {
      secaoAtual = info.secao;
      dentroDeTab = /^tab\b/i.test(info.secao);
    }
    if (info.tipo === 'vazia') { linhas.push(info); continue; }
    if (info.tipo === 'tab' || (dentroDeTab && info.tipo !== 'secao')) {
      // Tablaturas e "Parte 1 de 2" dentro de [Tab - ...] são ignoradas.
      continue;
    }
    if (info.tipo === 'secao') { linhas.push({ tipo: 'secao', secao: info.secao }); continue; }
    if (info.tipo === 'letra') { linhas.push(info); continue; }

    // Linha de acordes
    if (pareceAlfabeto(info.acordes)) continue;
    const proxima = brutas[i + 1] !== undefined ? analisarLinha(brutas[i + 1]) : { tipo: 'vazia' };
    const letra = proxima.tipo === 'letra' && !RE_FIM.test(brutas[i + 1]) ? proxima.texto : null;
    if (info.secao) linhas.push({ tipo: 'secao', secao: info.secao });
    linhas.push({ tipo: 'acordes', acordes: info.acordes, repetir: info.repetir, letra });
    if (letra !== null) i++; // a letra já foi usada junto com os acordes
    for (let r = 0; r < info.repetir; r++) {
      for (const a of info.acordes) {
        acordes.push({ nome: a.nome, secao: secaoAtual, letra, coluna: a.coluna, linha: linhas.length - 1 });
      }
    }
  }

  const unicos = [];
  for (const a of acordes) if (!unicos.includes(a.nome)) unicos.push(a.nome);
  return { acordes, linhas, unicos, tom, capo };
}

export const MUSICA_TESTE = {
  nome: 'Treino: Em e Am',
  texto: `[Intro] Em  Am  Em  Am

[Parte 1]
Em                    Am
Primeiro o Mi menor, depois o Lá menor
Em                    Am
Troca devagar, sem pressa de chegar

[Refrão]
Em          Am
Dedo dois, dedo três
Em          Am
Agora mais uma vez

[Final] Em  Am  Em`,
};
