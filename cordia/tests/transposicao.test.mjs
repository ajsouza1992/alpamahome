import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transporAcorde, transporLista, simplificarAcorde, normalizarSemitons } from '../js/transposicao.js';

test('sobe e desce um semitom', () => {
  assert.equal(transporAcorde('C', 1), 'C#');
  assert.equal(transporAcorde('C#', -1), 'C');
  assert.equal(transporAcorde('Am', 1), 'Bbm');
  assert.equal(transporAcorde('Em', -1), 'Ebm');
  assert.equal(transporAcorde('B', 1), 'C');
  assert.equal(transporAcorde('C', -1), 'B');
});

test('mantém qualidade, extensões e baixo invertido', () => {
  assert.equal(transporAcorde('G/B', 2), 'A/C#');
  assert.equal(transporAcorde('F7M', 2), 'G7M');
  assert.equal(transporAcorde('C#m7(b5)', 1), 'Dm7(b5)');
  assert.equal(transporAcorde('E7(9)', -2), 'D7(9)');
  assert.equal(transporAcorde('D/F#', 1), 'Eb/G');
  assert.equal(transporAcorde('Gmaj7', 1), 'G#maj7');
});

test('respeita sustenido ou bemol do original', () => {
  assert.equal(transporAcorde('Bb', 1), 'B');
  assert.equal(transporAcorde('Bb', 2), 'C');
  assert.equal(transporAcorde('Db', 2), 'Eb');
  assert.equal(transporAcorde('F#', 2), 'G#');
  assert.equal(transporAcorde('Ab', 1), 'A');
});

test('12 semitons volta ao mesmo acorde; 0 não muda', () => {
  for (const n of ['C', 'F#m', 'Bb7M', 'G/B', 'Am7']) {
    assert.equal(transporAcorde(n, 12), n.replace('Bb', 'Bb'));
    assert.equal(transporAcorde(n, 0), n);
  }
  let x = 'Em';
  for (let i = 0; i < 12; i++) x = transporAcorde(x, 1);
  assert.equal(x, 'Em');
});

test('transpõe lista e ignora o que não é acorde', () => {
  assert.deepEqual(transporLista(['Em', 'Am', 'xyz'], 2), ['F#m', 'Bm', 'xyz']);
});

test('simplificar troca acordes difíceis pela versão básica', () => {
  assert.equal(simplificarAcorde('F7M'), 'F');
  assert.equal(simplificarAcorde('G/B'), 'G');
  assert.equal(simplificarAcorde('Bm7'), 'Bm');
  assert.equal(simplificarAcorde('C7M(9)'), 'C');
  assert.equal(simplificarAcorde('Dsus4'), 'D');
  assert.equal(simplificarAcorde('D4'), 'D');
  assert.equal(simplificarAcorde('Cadd9'), 'C');
  assert.equal(simplificarAcorde('F#m7(b5)'), 'F#m');
  assert.equal(simplificarAcorde('Bº'), 'Bm');
  assert.equal(simplificarAcorde('Em'), 'Em');
  assert.equal(simplificarAcorde('Gmaj7'), 'G');
});

test('normaliza semitons para o caminho mais curto', () => {
  assert.equal(normalizarSemitons(11), -1);
  assert.equal(normalizarSemitons(-7), 5);
  assert.equal(normalizarSemitons(12), 0);
});
