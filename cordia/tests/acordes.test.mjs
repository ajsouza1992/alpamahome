import { test } from 'node:test';
import assert from 'node:assert/strict';
import { obterAcorde, notasDaPosicao, NOMES_NA_TABELA, GRUPOS, temPestanaGrande, INTERVALOS } from '../js/acordes.js';
import { lerAcorde, notaParaNumero, NOTAS_SUSTENIDO } from '../js/teoria.js';

function qualidadeBase(nome) {
  const { qualidade } = lerAcorde(nome);
  return qualidade;
}

/** Confere se a posição soa como o acorde: só notas do acorde, com raiz e terça/sétima. */
function conferirSom(nome, pos, { exigirSetima = true } = {}) {
  const { raiz } = lerAcorde(nome);
  const q = qualidadeBase(pos.nomeTocado);
  const r = notaParaNumero(raiz);
  const esperadas = new Set(INTERVALOS[q].map((i) => (r + i) % 12));
  const soam = new Set(notasDaPosicao(pos));
  for (const n of soam) assert.ok(esperadas.has(n), `${pos.nomeTocado}: nota ${NOTAS_SUSTENIDO[n]} não pertence ao acorde`);
  assert.ok(soam.has(r), `${pos.nomeTocado}: falta a raiz`);
  const caracteristicas = INTERVALOS[q].filter((i) => i !== 0 && i !== 7 && (exigirSetima || i < 10));
  for (const i of caracteristicas) {
    assert.ok(soam.has((r + i) % 12), `${pos.nomeTocado}: falta o intervalo ${i}`);
  }
}

/** Confere se a digitação é possível: dedos coerentes, pestana coerente, abertura de mão. */
function conferirDedos(nome, pos) {
  const presas = [];
  pos.casas.forEach((c, i) => {
    if (c <= 0) assert.equal(pos.dedos[i], 0, `${nome}: corda solta/abafada com dedo`);
    else {
      assert.ok(pos.dedos[i] >= 1 && pos.dedos[i] <= 4, `${nome}: corda presa sem dedo`);
      presas.push({ corda: 6 - i, casa: c, dedo: pos.dedos[i] });
    }
  });
  // Um mesmo dedo não pode estar em duas casas diferentes.
  const casaDoDedo = {};
  for (const p of presas) {
    if (casaDoDedo[p.dedo] !== undefined) assert.equal(casaDoDedo[p.dedo], p.casa, `${nome}: dedo ${p.dedo} em duas casas`);
    casaDoDedo[p.dedo] = p.casa;
  }
  // Dedos mais altos ficam em casas iguais ou mais altas (mão não cruza).
  for (const a of presas) for (const b of presas) {
    if (a.dedo < b.dedo) assert.ok(a.casa <= b.casa, `${nome}: dedo ${a.dedo} depois do dedo ${b.dedo}`);
  }
  if (presas.length) {
    const casas = presas.map((p) => p.casa);
    assert.ok(Math.max(...casas) - Math.min(...casas) <= 3, `${nome}: abertura maior que 4 casas`);
  }
  if (pos.pestana) {
    const { casa, de, ate } = pos.pestana;
    assert.ok(de > ate, `${nome}: pestana invertida`);
    for (let corda = ate; corda <= de; corda++) {
      const i = 6 - corda;
      if (pos.casas[i] >= 0) assert.ok(pos.casas[i] >= casa, `${nome}: corda ${corda} abaixo da pestana`);
    }
    // A pestana tem que segurar ao menos as cordas das pontas.
    assert.equal(pos.casas[6 - de], casa, `${nome}: pestana não prende a corda ${de}`);
    assert.equal(pos.casas[6 - ate], casa, `${nome}: pestana não prende a corda ${ate}`);
  }
}

test('Em e Am (os que você já sabe) estão certos', () => {
  const em = obterAcorde('Em');
  assert.deepEqual(em.casas, [0, 2, 2, 0, 0, 0]);
  assert.deepEqual(em.dedos, [0, 2, 3, 0, 0, 0]);
  const am = obterAcorde('Am');
  assert.deepEqual(am.casas, [-1, 0, 2, 2, 1, 0]);
  assert.deepEqual(am.dedos, [0, 0, 2, 3, 1, 0]);
});

test('todas as posições da tabela soam certo e têm digitação possível', () => {
  for (const nome of NOMES_NA_TABELA) {
    const pos = obterAcorde(nome);
    assert.equal(pos.origem, 'tabela', nome);
    conferirSom(nome, pos);
    conferirDedos(nome, pos);
  }
});

test('o banco tem C, D, E, F, G, A, B em maior, m, 7, m7 e 7M', () => {
  for (const raiz of ['C', 'D', 'E', 'F', 'G', 'A', 'B']) {
    for (const q of ['', 'm', '7', 'm7', '7M']) {
      assert.equal(obterAcorde(raiz + q)?.origem, 'tabela', raiz + q);
    }
  }
  assert.equal(GRUPOS.flatMap((g) => g.nomes).length, 45);
});

test('qualquer tom é gerado (sustenidos e bemóis) com som e dedos certos', () => {
  for (const raiz of [...NOTAS_SUSTENIDO, 'Db', 'Eb', 'Gb', 'Ab', 'Bb']) {
    for (const q of ['', 'm', '7', 'm7', '7M', 'sus4', 'sus2']) {
      const pos = obterAcorde(raiz + q);
      assert.ok(pos, raiz + q);
      conferirSom(raiz + q, pos);
      conferirDedos(raiz + q, pos);
    }
  }
});

test('versões fáceis: F vira xx3211, B vira xx4442, Bm vira xx4432', () => {
  const casos = { F: [-1, -1, 3, 2, 1, 1], B: [-1, -1, 4, 4, 4, 2], Bm: [-1, -1, 4, 4, 3, 2], Fm: [-1, -1, 3, 1, 1, 1] };
  for (const [nome, casas] of Object.entries(casos)) {
    const pos = obterAcorde(nome, { facil: true });
    assert.deepEqual(pos.casas, casas, nome);
    assert.ok(pos.facil);
    assert.ok(!temPestanaGrande(pos), nome);
    conferirSom(nome, pos);
    conferirDedos(nome, pos);
  }
  const f = obterAcorde('F', { facil: true });
  assert.deepEqual(f.pestana, { casa: 1, de: 2, ate: 1, dedo: 1 });
});

test('toda pestana grande tem versão fácil sem pestana grande', () => {
  for (const raiz of NOTAS_SUSTENIDO) {
    for (const q of ['', 'm', '7', 'm7', '7M']) {
      const normal = obterAcorde(raiz + q);
      if (!temPestanaGrande(normal)) continue;
      assert.ok(normal.temVersaoFacil, raiz + q);
      const facil = obterAcorde(raiz + q, { facil: true });
      assert.ok(!temPestanaGrande(facil), raiz + q);
      conferirSom(raiz + q, facil, { exigirSetima: false });
      conferirDedos(raiz + q, facil);
    }
  }
});

test('Em e Am não têm versão fácil (já são fáceis)', () => {
  assert.equal(obterAcorde('Em').temVersaoFacil, false);
  assert.equal(obterAcorde('Am', { facil: true }).facil, false);
});

test('acordes com extensão caem na posição mais próxima', () => {
  assert.equal(obterAcorde('C7(9)').nomeTocado, 'C7');
  assert.equal(obterAcorde('Am7(11)').nomeTocado, 'Am7');
  assert.equal(obterAcorde('D4').nomeTocado, 'Dsus4');
  assert.equal(obterAcorde('C9').nomeTocado, 'Cadd9');
  assert.equal(obterAcorde('Gmaj7').nomeTocado, 'G7M');
  assert.equal(obterAcorde('G/B').nomeTocado, 'G/B');
  assert.equal(obterAcorde('A/C#').nomeTocado, 'A');
  assert.equal(obterAcorde('E7(4)').nomeTocado, 'Esus4');
  assert.equal(obterAcorde('xyz'), null);
});

test('baixo invertido: a nota mais grave é o baixo', () => {
  for (const nome of ['D/F#', 'G/B', 'C/E']) {
    const pos = obterAcorde(nome);
    const baixo = notaParaNumero(lerAcorde(nome).baixo);
    const grave = notasDaPosicao(pos)[0];
    assert.equal(grave, baixo, nome);
  }
  assert.deepEqual(obterAcorde('Gb/Bb').casas, obterAcorde('F#').casas); // sem posição: usa o acorde sem baixo
});
