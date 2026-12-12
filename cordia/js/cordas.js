// Cordas do violão, na ordem da pista: da 6ª (Mi grave, esquerda) à 1ª (Mi agudo, direita).
// As cores são as dos limpadores coloridos do violão do usuário.

export const CORDAS = [
  { numero: 6, nome: 'Mi grave', curto: 'Mi', letra: 'E', cor: 'amarelo', midi: 40 },
  { numero: 5, nome: 'Lá',       curto: 'Lá', letra: 'A', cor: 'vermelho', midi: 45 },
  { numero: 4, nome: 'Ré',       curto: 'Ré', letra: 'D', cor: 'preto',    midi: 50 },
  { numero: 3, nome: 'Sol',      curto: 'Sol', letra: 'G', cor: 'verde',   midi: 55 },
  { numero: 2, nome: 'Si',       curto: 'Si', letra: 'B', cor: 'roxo',     midi: 59 },
  { numero: 1, nome: 'Mi agudo', curto: 'Mi', letra: 'E', cor: 'cinza',    midi: 64 },
];

// Afinação padrão em classes de altura (0 = Dó): E A D G B E
export const AFINACAO = CORDAS.map((c) => c.midi % 12);

const PALETA = {
  claro: {
    amarelo:  { fundo: '#f2c200', texto: '#1b1b1b', borda: '#b08c00' },
    vermelho: { fundo: '#e0312b', texto: '#ffffff', borda: '#a51f1a' },
    preto:    { fundo: '#151515', texto: '#ffffff', borda: '#000000' },
    verde:    { fundo: '#1f9d48', texto: '#ffffff', borda: '#14703a' },
    roxo:     { fundo: '#8a3fc7', texto: '#ffffff', borda: '#62288f' },
    cinza:    { fundo: '#9a9a9a', texto: '#111111', borda: '#6e6e6e' },
  },
  escuro: {
    amarelo:  { fundo: '#ffd21f', texto: '#1b1b1b', borda: '#ffe680' },
    vermelho: { fundo: '#ff4a3d', texto: '#ffffff', borda: '#ff9a92' },
    // Preto no tema escuro: cinza-escuro com borda clara para não sumir no fundo.
    preto:    { fundo: '#2e2e2e', texto: '#ffffff', borda: '#d9d9d9' },
    verde:    { fundo: '#2fc463', texto: '#0d1a12', borda: '#8fe8ad' },
    roxo:     { fundo: '#a95cf0', texto: '#ffffff', borda: '#d4b0f7' },
    cinza:    { fundo: '#b5b5b5', texto: '#111111', borda: '#e6e6e6' },
  },
};

/** Cores de uma corda (índice 0 = 6ª corda) para o tema 'claro' ou 'escuro'. */
export function corDaCorda(indice, tema = 'escuro') {
  const p = PALETA[tema] || PALETA.escuro;
  return p[CORDAS[indice].cor];
}

/** "Lá / A" — nome em português sempre junto da letra. */
export function rotuloCorda(indice, { longo = false } = {}) {
  const c = CORDAS[indice];
  return `${longo ? c.nome : c.curto} / ${c.letra}`;
}

export const NOMES_DEDOS = { 1: 'indicador', 2: 'médio', 3: 'anelar', 4: 'mínimo' };
