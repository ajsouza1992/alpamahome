import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerCifra, analisarLinha, MUSICA_TESTE } from '../js/cifra.js';
import { lerAcorde } from '../js/teoria.js';
import { lerLinkCifraClub } from '../js/link.js';

const CIFRA = `Cifra Club
Músicas  Artistas  Escola
A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
Canção de Teste
Artista Inventado
Tom: G
Capotraste na 2ª casa

[Intro] G  D/F#  Em7  C7M(9)  (2x)

[Tab - Intro]

Parte 1 de 2
E|-----------------3-|
B|-------3---------0-|
G|---0-------0-------|
D|-------------------|

[Primeira Parte]

G                D/F#
Saí cedo de casa, peguei o caminho
      Em7           C7M(9)
E a estrada me disse que eu não tô sozinho
   Am7         D4  D
Vou devagar, vou devagar

[Refrão]

C        G/B       Am
  Ê, ê, a vida segue
F         C       G
Bb7M    Eb   F#m7(b5)   B7
E o resto a gente aprende

G  D  Em  C ( 2x )

Composição de Fulano de Tal.
Colaboração e revisão: alguém`;

test('reconhece linhas de acordes, letra, seção e tablatura', () => {
  assert.equal(analisarLinha('G                D/F#').tipo, 'acordes');
  assert.equal(analisarLinha('Saí cedo de casa, peguei o caminho').tipo, 'letra');
  assert.equal(analisarLinha('[Refrão]').tipo, 'secao');
  assert.equal(analisarLinha('E|-----------------3-|').tipo, 'tab');
  assert.equal(analisarLinha('e|--0--2--3--|').tipo, 'tab');
  assert.equal(analisarLinha('   ').tipo, 'vazia');
  // Letra que começa com "E" ou "A" não vira acorde
  assert.equal(analisarLinha('E a estrada me disse').tipo, 'letra');
  assert.equal(analisarLinha('A vida é boa').tipo, 'letra');
  assert.equal(analisarLinha('Em cada canto').tipo, 'letra');
});

test('linha de acordes guarda colunas e repetição', () => {
  const l = analisarLinha('[Intro] G  D/F#  Em7  (2x)');
  assert.equal(l.tipo, 'acordes');
  assert.equal(l.secao, 'Intro');
  assert.equal(l.repetir, 2);
  assert.deepEqual(l.acordes.map((a) => a.nome), ['G', 'D/F#', 'Em7']);
  assert.equal(l.acordes[0].coluna, 8);
});

test('aceita todos os tipos de acorde pedidos', () => {
  const nomes = ['C', 'Am', 'G7', 'Dm7', 'F7M', 'Gmaj7', 'Dsus2', 'Asus4', 'Cadd9', 'G/B', 'F#m', 'Bb', 'Eb7M', 'C#m7(b5)', 'E7(9)', 'D4', 'A7(4)', 'E7/9', 'Bº', 'G6(9)'];
  for (const n of nomes) assert.ok(lerAcorde(n), n);
  const l = analisarLinha(nomes.join('  '));
  assert.equal(l.tipo, 'acordes');
  assert.equal(l.acordes.length, nomes.length);
});

test('lê a cifra inteira na ordem certa, ignorando tablatura e menus', () => {
  const c = lerCifra(CIFRA);
  assert.equal(c.tom, 'G');
  assert.equal(c.capo, 2);
  const seq = c.acordes.map((a) => a.nome);
  assert.deepEqual(seq, [
    'G', 'D/F#', 'Em7', 'C7M(9)', 'G', 'D/F#', 'Em7', 'C7M(9)', // intro 2x
    'G', 'D/F#', 'Em7', 'C7M(9)', 'Am7', 'D4', 'D',             // primeira parte
    'C', 'G/B', 'Am', 'F', 'C', 'G', 'Bb7M', 'Eb', 'F#m7(b5)', 'B7', // refrão
    'G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C',                   // final 2x
  ]);
  assert.deepEqual(c.unicos.slice(0, 4), ['G', 'D/F#', 'Em7', 'C7M(9)']);
});

test('cada acorde sabe a seção e a letra que acompanha', () => {
  const c = lerCifra(CIFRA);
  const primeiro = c.acordes.find((a) => a.secao === 'Primeira Parte');
  assert.equal(primeiro.letra, 'Saí cedo de casa, peguei o caminho');
  const refrao = c.acordes.filter((a) => a.secao === 'Refrão');
  assert.equal(refrao[0].nome, 'C');
  assert.equal(refrao[0].letra, '  Ê, ê, a vida segue');
  assert.equal(c.acordes[0].secao, 'Intro');
  assert.equal(c.acordes[0].letra, null);
  // "F C G" seguido de outra linha de acordes: não tem letra
  assert.equal(refrao.find((a) => a.nome === 'F').letra, null);
});

test('não pega nada depois de "Composição de"', () => {
  const c = lerCifra(CIFRA);
  assert.ok(!c.linhas.some((l) => l.texto && /Colaboração/.test(l.texto)));
});

test('música de teste tem só Em e Am', () => {
  const c = lerCifra(MUSICA_TESTE.texto);
  assert.deepEqual(c.unicos, ['Em', 'Am']);
  assert.ok(c.acordes.length >= 10);
});

test('texto vazio ou sem acordes', () => {
  assert.equal(lerCifra('').acordes.length, 0);
  assert.equal(lerCifra('só uma letra\nsem acordes').acordes.length, 0);
});

test('reconhece link do Cifra Club sem baixar nada', () => {
  const l = lerLinkCifraClub('https://www.cifraclub.com.br/joao-gustavo-e-murilo/postinho-de-gasolina-part-grelo/principal.html#instrument=guitar&key=11');
  assert.equal(l.musica, 'Postinho de Gasolina (part. Grelo)');
  assert.equal(l.artista, 'Joao Gustavo e Murilo');
  assert.equal(lerLinkCifraClub('https://m.cifraclub.com.br/legiao-urbana/tempo-perdido/').musica, 'Tempo Perdido');
  assert.equal(lerLinkCifraClub('https://exemplo.com/a/b'), null);
  assert.equal(lerLinkCifraClub('Em  Am'), null);
});
