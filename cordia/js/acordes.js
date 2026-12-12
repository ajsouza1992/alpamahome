// Banco de acordes do Cordia.
// Cada posição lista as cordas da 6ª (Mi grave) à 1ª (Mi agudo):
//   casas: número da casa (0 = corda solta, -1 = não tocar)
//   dedos: 1 indicador, 2 médio, 3 anelar, 4 mínimo (0 = nenhum)
//   pestana: { casa, de, ate, dedo } — "de" e "ate" são números de corda (6..1)

import { lerAcorde, notaParaNumero, qualidadesCandidatas, NOTAS_SUSTENIDO, INTERVALOS } from './teoria.js';
import { AFINACAO } from './cordas.js';

function forma(casasTxt, dedosTxt, pestana = null) {
  const casas = [...casasTxt].map((c) => (c === 'x' ? -1 : parseInt(c, 10)));
  const dedos = [...dedosTxt].map((c) => (c === 'x' ? 0 : parseInt(c, 10)));
  return {
    casas,
    dedos,
    pestana: pestana ? { casa: pestana[0], de: pestana[1], ate: pestana[2], dedo: pestana[3] || 1 } : null,
  };
}

// Posições mais comuns para iniciante (padrão Cifra Club / métodos básicos).
const TABELA = {
  // Maiores
  C:   forma('x32010', 'x32010'),
  D:   forma('xx0232', 'xx0132'),
  E:   forma('022100', '023100'),
  F:   forma('133211', '134211', [1, 6, 1]),
  G:   forma('320003', '210003'),
  A:   forma('x02220', 'x01230'),
  B:   forma('x24442', 'x12341', [2, 5, 1]),

  // Menores
  Cm:  forma('x35543', 'x13421', [3, 5, 1]),
  Dm:  forma('xx0231', 'xx0231'),
  Em:  forma('022000', '023000'),
  Fm:  forma('133111', '134111', [1, 6, 1]),
  Gm:  forma('355333', '134111', [3, 6, 1]),
  Am:  forma('x02210', 'x02310'),
  Bm:  forma('x24432', 'x13421', [2, 5, 1]),

  // Com sétima (7)
  C7:  forma('x32310', 'x32410'),
  D7:  forma('xx0212', 'xx0213'),
  E7:  forma('020100', '020100'),
  F7:  forma('131211', '131211', [1, 6, 1]),
  G7:  forma('320001', '320001'),
  A7:  forma('x02020', 'x02030'),
  B7:  forma('x21202', 'x21304'),

  // Menores com sétima (m7)
  Cm7: forma('x35343', 'x13121', [3, 5, 1]),
  Dm7: forma('xx0211', 'xx0211', [1, 2, 1]),
  Em7: forma('022030', '012030'),
  Fm7: forma('131111', '131111', [1, 6, 1]),
  Gm7: forma('353333', '131111', [3, 6, 1]),
  Am7: forma('x02010', 'x02010'),
  Bm7: forma('x20202', 'x10203'),

  // Sétima maior (7M)
  C7M: forma('x32000', 'x32000'),
  D7M: forma('xx0222', 'xx0123'),
  E7M: forma('021100', '031200'),
  F7M: forma('xx3210', 'xx3210'),
  G7M: forma('320002', '320001'),
  A7M: forma('x02120', 'x02130'),
  B7M: forma('x24342', 'x13241', [2, 5, 1]),

  // Outros comuns em cifras
  Asus2: forma('x02200', 'x01200'),
  Asus4: forma('x02230', 'x01230'),
  Dsus2: forma('xx0230', 'xx0130'),
  Dsus4: forma('xx0233', 'xx0134'),
  Esus4: forma('022200', '023400'),
  Cadd9: forma('x32030', 'x21030'),
  Bdim:  forma('x2343x', 'x1243x'),

  // Baixo invertido mais comuns (o dedo vai na corda grave para a nota do baixo)
  'D/F#': forma('2x0232', '1x0243'),
  'G/B':  forma('x20003', 'x10003'),
  'C/E':  forma('032010', '032010'),
};

// ---------- Formas móveis (pestana) para tons que não estão na tabela ----------
// Valores relativos à casa da pestana (null = não tocar).
const FORMA_E = { // raiz na 6ª corda
  '':   { rel: [0, 2, 2, 1, 0, 0], dedos: [1, 3, 4, 2, 1, 1], pestana: [6, 1] },
  m:    { rel: [0, 2, 2, 0, 0, 0], dedos: [1, 3, 4, 1, 1, 1], pestana: [6, 1] },
  '7':  { rel: [0, 2, 0, 1, 0, 0], dedos: [1, 3, 1, 2, 1, 1], pestana: [6, 1] },
  m7:   { rel: [0, 2, 0, 0, 0, 0], dedos: [1, 3, 1, 1, 1, 1], pestana: [6, 1] },
  '7M': { rel: [0, null, 1, 1, 0, null], dedos: [1, 0, 3, 4, 2, 0], pestana: null },
  sus4: { rel: [0, 2, 2, 2, 0, 0], dedos: [1, 2, 3, 4, 1, 1], pestana: [6, 1] },
};
const FORMA_A = { // raiz na 5ª corda
  '':   { rel: [null, 0, 2, 2, 2, 0], dedos: [0, 1, 2, 3, 4, 1], pestana: [5, 1] },
  m:    { rel: [null, 0, 2, 2, 1, 0], dedos: [0, 1, 3, 4, 2, 1], pestana: [5, 1] },
  '7':  { rel: [null, 0, 2, 0, 2, 0], dedos: [0, 1, 3, 1, 4, 1], pestana: [5, 1] },
  m7:   { rel: [null, 0, 2, 0, 1, 0], dedos: [0, 1, 3, 1, 2, 1], pestana: [5, 1] },
  '7M': { rel: [null, 0, 2, 1, 2, 0], dedos: [0, 1, 3, 2, 4, 1], pestana: [5, 1] },
  sus4: { rel: [null, 0, 2, 2, 3, 0], dedos: [0, 1, 2, 3, 4, 1], pestana: [5, 1] },
  sus2: { rel: [null, 0, 2, 2, 0, 0], dedos: [0, 1, 3, 4, 1, 1], pestana: [5, 1] },
};
// Versões fáceis: só as 4 cordas mais finas (no máximo uma pestana pequena).
const FACIL_E = {
  '': { rel: [null, null, 2, 1, 0, 0], dedos: [0, 0, 3, 2, 1, 1] },
  m:  { rel: [null, null, 2, 0, 0, 0], dedos: [0, 0, 3, 1, 1, 1] },
};
const FACIL_A = {
  '': { rel: [null, null, 2, 2, 2, 0], dedos: [0, 0, 2, 3, 4, 1] },
  m:  { rel: [null, null, 2, 2, 1, 0], dedos: [0, 0, 3, 4, 2, 1] },
};

function casaDaRaiz(raizNum, corda) {
  return (raizNum - AFINACAO[corda] + 12) % 12;
}

/** Aplica um molde relativo na casa b. Na casa 0 vira acorde com cordas soltas. */
function aplicarMolde(molde, b) {
  const casas = molde.rel.map((r) => (r === null ? -1 : r + b));
  let dedos = molde.dedos.slice();
  let pestana = null;
  if (b === 0) {
    dedos = dedos.map((d, i) => (casas[i] <= 0 ? 0 : Math.max(1, d - 1)));
  } else {
    // Pestana: todas as cordas tocadas presas na casa b pelo dedo 1.
    const presasNaPestana = casas
      .map((c, i) => (c === b && dedos[i] === 1 ? 6 - i : null))
      .filter((n) => n !== null);
    if (molde.pestana) {
      pestana = { casa: b, de: molde.pestana[0], ate: molde.pestana[1], dedo: 1 };
    } else if (presasNaPestana.length > 1) {
      pestana = { casa: b, de: Math.max(...presasNaPestana), ate: Math.min(...presasNaPestana), dedo: 1 };
    }
  }
  return { casas, dedos, pestana };
}

function gerar(raizNum, qualidade, moldesE, moldesA) {
  const opcoes = [];
  if (moldesE[qualidade]) opcoes.push({ molde: moldesE[qualidade], b: casaDaRaiz(raizNum, 0) });
  if (moldesA[qualidade]) opcoes.push({ molde: moldesA[qualidade], b: casaDaRaiz(raizNum, 1) });
  if (!opcoes.length) return null;
  opcoes.sort((x, y) => x.b - y.b);
  const { molde, b } = opcoes[0];
  return aplicarMolde(molde, b);
}

function chaveTabela(raizNum, qualidade) {
  return NOTAS_SUSTENIDO[raizNum] + qualidade;
}

export function temPestanaGrande(posicao) {
  const p = posicao && posicao.pestana;
  return !!p && p.de - p.ate + 1 >= 4;
}

/** Versão fácil (sem pestana grande) de uma raiz maior/menor. */
function versaoFacil(raizNum, menor) {
  const q = menor ? 'm' : '';
  const daTabela = TABELA[chaveTabela(raizNum, q)];
  if (daTabela && !temPestanaGrande(daTabela)) return daTabela;
  return gerar(raizNum, q, FACIL_E, FACIL_A);
}

/**
 * Procura a posição de um acorde.
 * opcoes.facil = true troca acordes com pestana grande pela versão nas 4 cordas finas.
 * Retorna { nome, nomeTocado, casas, dedos, pestana, origem, facil, temVersaoFacil } ou null.
 *   origem: 'tabela' | 'gerado'; nomeTocado mostra o que foi realmente desenhado
 *   (ex.: "C7(9)" vira "C7" se não houver posição para a extensão).
 */
export function obterAcorde(nome, { facil = false } = {}) {
  const lido = lerAcorde(nome);
  if (!lido) return null;
  const raizNum = notaParaNumero(lido.raiz);
  const sufixoBaixo = lido.baixo ? '/' + NOTAS_SUSTENIDO[notaParaNumero(lido.baixo)] : '';
  for (const q of qualidadesCandidatas(lido.qualidade)) {
    // Primeiro tenta a posição com o baixo invertido (ex.: G/B), depois sem o baixo.
    const comBaixo = sufixoBaixo && !facil ? TABELA[chaveTabela(raizNum, q) + sufixoBaixo] : null;
    if (comBaixo) {
      return {
        nome: lido.original, nomeTocado: lido.raiz + q + '/' + lido.baixo,
        casas: comBaixo.casas.slice(), dedos: comBaixo.dedos.slice(),
        pestana: comBaixo.pestana ? { ...comBaixo.pestana } : null,
        origem: 'tabela', facil: false, temVersaoFacil: false,
      };
    }
    let posicao = TABELA[chaveTabela(raizNum, q)];
    let origem = 'tabela';
    if (!posicao) {
      posicao = gerar(raizNum, q, FORMA_E, FORMA_A);
      origem = 'gerado';
    }
    if (!posicao) continue;
    const menor = q.startsWith('m');
    const facilPosicao = temPestanaGrande(posicao) ? versaoFacil(raizNum, menor) : null;
    const usarFacil = facil && facilPosicao;
    const final = usarFacil ? facilPosicao : posicao;
    return {
      nome: lido.original,
      nomeTocado: lido.raiz + (usarFacil ? (menor ? 'm' : '') : q),
      casas: final.casas.slice(),
      dedos: final.dedos.slice(),
      pestana: final.pestana ? { ...final.pestana } : null,
      origem,
      facil: !!usarFacil,
      temVersaoFacil: !!facilPosicao,
    };
  }
  return null;
}

/** Cordas que soam (índices 0..5, 0 = 6ª corda). */
export function cordasTocadas(posicao) {
  return posicao.casas.map((c, i) => (c >= 0 ? i : null)).filter((i) => i !== null);
}

/** Classes de altura que soam na posição. */
export function notasDaPosicao(posicao) {
  return posicao.casas
    .map((c, i) => (c >= 0 ? (AFINACAO[i] + c) % 12 : null))
    .filter((n) => n !== null);
}

/** Nomes da tabela agrupados, para a tela de escolha. */
export const GRUPOS = [
  { titulo: 'Maiores', nomes: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] },
  { titulo: 'Menores (m)', nomes: ['Cm', 'Dm', 'Em', 'Fm', 'Gm', 'Am', 'Bm'] },
  { titulo: 'Com sétima (7)', nomes: ['C7', 'D7', 'E7', 'F7', 'G7', 'A7', 'B7'] },
  { titulo: 'Menores com sétima (m7)', nomes: ['Cm7', 'Dm7', 'Em7', 'Fm7', 'Gm7', 'Am7', 'Bm7'] },
  { titulo: 'Sétima maior (7M)', nomes: ['C7M', 'D7M', 'E7M', 'F7M', 'G7M', 'A7M', 'B7M'] },
  { titulo: 'Outros', nomes: ['Asus2', 'Asus4', 'Dsus2', 'Dsus4', 'Esus4', 'Cadd9', 'Bdim'] },
  { titulo: 'Com baixo invertido', nomes: ['D/F#', 'G/B', 'C/E'] },
];

export const NOMES_NA_TABELA = Object.keys(TABELA);
export { INTERVALOS };
