// Diagrama do braço do violão (mão esquerda) em SVG.
// Cordas na vertical, da 6ª (Mi grave, esquerda) à 1ª (Mi agudo, direita) — igual à pista.

import { CORDAS, corDaCorda, rotuloCorda, NOMES_DEDOS } from './cordas.js';

const PASSO = 46;          // distância entre cordas
const X0 = 64;             // x da 6ª corda
const Y_PESTANA = 62;      // y do topo do braço (pestana do violão / primeira casa)
const ALTURA_CASA = 58;
const LARGURA = X0 + PASSO * 5 + 40;
const ESPESSURA = [4.6, 4, 3.4, 2.8, 2.3, 1.8];

const xCorda = (i) => X0 + PASSO * i;
const iCorda = (numero) => 6 - numero;

const TEMA_DIAGRAMA = {
  claro:  { traste: '#9a9a9a', pestanaViolao: '#2b2b2b', texto: '#1d1d1f', fraco: '#b9b9b9', barra: '#222222', barraTexto: '#ffffff', madeira: '#f6efe4', marcador: '#d9cdb8' },
  escuro: { traste: '#6f6f78', pestanaViolao: '#e8e8ea', texto: '#f2f2f4', fraco: '#5c5c66', barra: '#ececee', barraTexto: '#111111', madeira: '#1e1b17', marcador: '#3a342c' },
};

/** Primeira casa mostrada e quantas casas desenhar. */
export function janelaDeCasas(pos) {
  const presas = pos.casas.filter((c) => c > 0);
  if (!presas.length) return { inicio: 1, quantidade: 4 };
  const max = Math.max(...presas);
  const min = Math.min(...presas);
  const inicio = max <= 4 ? 1 : min;
  return { inicio, quantidade: Math.max(4, max - inicio + 1) };
}

function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Gera o SVG do diagrama. tema: 'claro' | 'escuro'. */
export function svgDiagrama(pos, { tema = 'escuro', mostrarRotulos = true } = {}) {
  const t = TEMA_DIAGRAMA[tema] || TEMA_DIAGRAMA.escuro;
  const { inicio, quantidade } = janelaDeCasas(pos);
  const yFim = Y_PESTANA + ALTURA_CASA * quantidade;
  const altura = yFim + (mostrarRotulos ? 44 : 14);
  const yCentroCasa = (casa) => Y_PESTANA + ALTURA_CASA * (casa - inicio) + ALTURA_CASA / 2;
  const partes = [];

  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGURA} ${altura}" class="diagrama" role="img" aria-label="${esc(descricaoCurta(pos))}">`);

  // Madeira do braço
  partes.push(`<rect x="${xCorda(0) - 22}" y="${Y_PESTANA}" width="${PASSO * 5 + 44}" height="${yFim - Y_PESTANA}" rx="6" fill="${t.madeira}"/>`);

  // Marcadores do braço (bolinhas nas casas 3, 5, 7, 9 e 12)
  for (let c = inicio; c < inicio + quantidade; c++) {
    const y = yCentroCasa(c);
    if ([3, 5, 7, 9, 15].includes(c)) partes.push(`<circle cx="${(xCorda(2) + xCorda(3)) / 2}" cy="${y}" r="7" fill="${t.marcador}"/>`);
    if (c === 12) {
      partes.push(`<circle cx="${(xCorda(1) + xCorda(2)) / 2}" cy="${y}" r="7" fill="${t.marcador}"/>`);
      partes.push(`<circle cx="${(xCorda(3) + xCorda(4)) / 2}" cy="${y}" r="7" fill="${t.marcador}"/>`);
    }
  }

  // Trastes e números das casas
  for (let k = 0; k <= quantidade; k++) {
    const y = Y_PESTANA + ALTURA_CASA * k;
    const ehPestanaDoViolao = k === 0 && inicio === 1;
    partes.push(`<line x1="${xCorda(0) - 22}" x2="${xCorda(5) + 22}" y1="${y}" y2="${y}" stroke="${ehPestanaDoViolao ? t.pestanaViolao : t.traste}" stroke-width="${ehPestanaDoViolao ? 8 : 2.5}" stroke-linecap="round"/>`);
  }
  for (let k = 0; k < quantidade; k++) {
    const casa = inicio + k;
    partes.push(`<text x="20" y="${yCentroCasa(casa) + 6}" text-anchor="middle" font-size="17" font-weight="${k === 0 ? 800 : 500}" fill="${k === 0 ? t.texto : t.fraco}">${casa}</text>`);
  }
  partes.push(`<text x="20" y="${Y_PESTANA - 12}" text-anchor="middle" font-size="11" fill="${t.fraco}">casa</text>`);

  // Cordas (coloridas)
  CORDAS.forEach((_, i) => {
    const cor = corDaCorda(i, tema);
    const soa = pos.casas[i] >= 0;
    const opac = soa ? 1 : 0.35;
    if (CORDAS[i].cor === 'preto') {
      partes.push(`<line x1="${xCorda(i)}" x2="${xCorda(i)}" y1="${Y_PESTANA}" y2="${yFim}" stroke="${cor.borda}" stroke-width="${ESPESSURA[i] + 2.4}" opacity="${opac}"/>`);
    }
    partes.push(`<line x1="${xCorda(i)}" x2="${xCorda(i)}" y1="${Y_PESTANA}" y2="${yFim}" stroke="${cor.fundo}" stroke-width="${ESPESSURA[i]}" opacity="${opac}"/>`);
  });

  // O (corda solta que soa) e X (não tocar), acima do braço
  pos.casas.forEach((c, i) => {
    const x = xCorda(i);
    const y = Y_PESTANA - 30;
    if (c === 0) {
      const cor = corDaCorda(i, tema);
      partes.push(`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${CORDAS[i].cor === 'preto' ? cor.borda : cor.fundo}" stroke-width="4"/>`);
    } else if (c < 0) {
      partes.push(`<g stroke="${t.fraco}" stroke-width="3.5" stroke-linecap="round"><line x1="${x - 9}" y1="${y - 9}" x2="${x + 9}" y2="${y + 9}"/><line x1="${x + 9}" y1="${y - 9}" x2="${x - 9}" y2="${y + 9}"/></g>`);
    }
  });

  // Pestana (barra)
  const p = pos.pestana;
  const cobertas = new Set();
  if (p) {
    const y = yCentroCasa(p.casa);
    const xa = xCorda(iCorda(p.de));
    const xb = xCorda(iCorda(p.ate));
    partes.push(`<rect x="${xa - 17}" y="${y - 14}" width="${xb - xa + 34}" height="28" rx="14" fill="${t.barra}" opacity="0.92"/>`);
    for (let n = p.ate; n <= p.de; n++) {
      const i = iCorda(n);
      if (pos.casas[i] === p.casa && pos.dedos[i] === p.dedo) {
        cobertas.add(i);
        if (n !== p.de) partes.push(`<circle cx="${xCorda(i)}" cy="${y}" r="6.5" fill="${corDaCorda(i, tema).fundo}" stroke="${corDaCorda(i, tema).borda}" stroke-width="1.5"/>`);
      }
    }
    const i0 = iCorda(p.de);
    partes.push(bolinha(xCorda(i0), y, p.dedo, corDaCorda(i0, tema)));
  }

  // Dedos
  pos.casas.forEach((c, i) => {
    if (c <= 0 || cobertas.has(i)) return;
    partes.push(bolinha(xCorda(i), yCentroCasa(c), pos.dedos[i], corDaCorda(i, tema)));
  });

  // Nomes das cordas embaixo: "Lá / A"
  if (mostrarRotulos) {
    CORDAS.forEach((c, i) => {
      const soa = pos.casas[i] >= 0;
      partes.push(`<text x="${xCorda(i)}" y="${yFim + 28}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${soa ? t.texto : t.fraco}">${esc(`${c.curto} / ${c.letra}`)}</text>`);
    });
  }

  partes.push('</svg>');
  return partes.join('');
}

function bolinha(x, y, dedo, cor) {
  return `<g><circle cx="${x}" cy="${y}" r="17.5" fill="${cor.fundo}" stroke="${cor.borda}" stroke-width="2.5"/>`
    + `<text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="19" font-weight="800" fill="${cor.texto}">${dedo || ''}</text></g>`;
}

function listaCordas(indices) {
  return indices.map((i) => rotuloCorda(i, { longo: true })).join(', ');
}

function descricaoCurta(pos) {
  return `Diagrama do acorde ${pos.nomeTocado}: ${descreverPosicao(pos).join(' ')}`;
}

/** Instruções em texto para a mão esquerda e a direita. */
export function descreverPosicao(pos) {
  const linhas = [];
  const p = pos.pestana;
  if (p) {
    const qtd = p.de - p.ate + 1;
    const dedo = `dedo ${p.dedo} (${NOMES_DEDOS[p.dedo]})`;
    if (qtd <= 3) {
      const cordas = [];
      for (let n = p.de; n >= p.ate; n--) cordas.push(rotuloCorda(iCorda(n), { longo: true }));
      linhas.push(`Pestana pequena: ${dedo} deitado na casa ${p.casa}, apertando juntas as cordas ${cordas.slice(0, -1).join(', ')} e ${cordas[cordas.length - 1]}.`);
    } else {
      linhas.push(`Pestana: ${dedo} deitado na casa ${p.casa}, ${qtd === 6 ? 'em todas as cordas' : `da corda ${rotuloCorda(iCorda(p.de), { longo: true })} até a ${rotuloCorda(iCorda(p.ate), { longo: true })}`}.`);
    }
  }
  const presas = pos.casas
    .map((c, i) => ({ c, i, d: pos.dedos[i] }))
    .filter(({ c, i, d }) => c > 0 && !(p && c === p.casa && d === p.dedo && CORDAS[i].numero <= p.de && CORDAS[i].numero >= p.ate))
    .sort((a, b) => a.d - b.d || a.i - b.i);
  for (const { c, i, d } of presas) {
    linhas.push(`Dedo ${d} (${NOMES_DEDOS[d]}): casa ${c} da corda ${rotuloCorda(i, { longo: true })}.`);
  }
  const soltas = pos.casas.map((c, i) => (c === 0 ? i : null)).filter((i) => i !== null);
  if (soltas.length) linhas.push(`Soltas (sem apertar): ${listaCordas(soltas)}.`);
  const mudas = pos.casas.map((c, i) => (c < 0 ? i : null)).filter((i) => i !== null);
  if (mudas.length) linhas.push(`Não tocar: ${listaCordas(mudas)}.`);
  return linhas;
}

/** Instrução da mão direita: de qual corda até qual corda tocar. */
export function descreverMaoDireita(pos) {
  const soam = pos.casas.map((c, i) => (c >= 0 ? i : null)).filter((i) => i !== null);
  if (!soam.length) return '';
  const primeira = soam[0];
  const ultima = soam[soam.length - 1];
  const continuas = ultima - primeira + 1 === soam.length;
  if (soam.length === 6) return 'Mão direita: toque as 6 cordas.';
  const base = `Mão direita: comece na corda ${rotuloCorda(primeira, { longo: true })} (${CORDAS[primeira].numero}ª) e vá até a ${rotuloCorda(ultima, { longo: true })} (${CORDAS[ultima].numero}ª)`;
  return continuas ? base + '.' : base + ', abafando as marcadas com X.';
}
