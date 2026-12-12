// Cordia: abas e tema.
import { iniciarTelaMusica } from './tela-musica.js';
import { iniciarTelaAcordes } from './tela-acordes.js';

const $ = (id) => document.getElementById(id);
const tema = () => document.documentElement.dataset.tema || 'escuro';

const telas = { musica: iniciarTelaMusica(), acordes: iniciarTelaAcordes() };

function abrirAba(nome) {
  document.querySelectorAll('.tela').forEach((t) => { t.hidden = t.dataset.tela !== nome; });
  document.querySelectorAll('.aba').forEach((a) => a.setAttribute('aria-selected', String(a.dataset.aba === nome)));
  localStorage.setItem('cordia.aba', nome);
  window.scrollTo(0, 0);
}
document.querySelectorAll('.aba').forEach((a) => a.addEventListener('click', () => abrirAba(a.dataset.aba)));
abrirAba(localStorage.getItem('cordia.aba') || 'musica');

function atualizarBotaoTema() { $('btnTema').textContent = tema() === 'escuro' ? '☀️' : '🌙'; }
$('btnTema').addEventListener('click', () => {
  const novo = tema() === 'escuro' ? 'claro' : 'escuro';
  document.documentElement.dataset.tema = novo;
  localStorage.setItem('cordia.tema', novo);
  atualizarBotaoTema();
  Object.values(telas).forEach((t) => t.aoTrocarTema());
});
atualizarBotaoTema();
