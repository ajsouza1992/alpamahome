// Tela da Etapa 1: banco de acordes + diagrama da mão esquerda.
import { obterAcorde, GRUPOS } from './acordes.js';
import { svgDiagrama, descreverPosicao, descreverMaoDireita } from './diagrama.js';
import { CORDAS, corDaCorda, rotuloCorda } from './cordas.js';
import { nomeEmPortugues } from './teoria.js';

const $ = (id) => document.getElementById(id);
const CONHECIDOS = ['Em', 'Am']; // acordes que você já sabe

const estado = {
  acorde: 'Em',
  facil: localStorage.getItem('cordia.facil') === '1',
};

const tema = () => document.documentElement.dataset.tema || 'escuro';

function desenhar() {
  const pos = obterAcorde(estado.acorde, { facil: estado.facil });
  if (!pos) return;
  $('nomeAcorde').textContent = pos.nome;
  $('nomePt').textContent = nomeEmPortugues(pos.nome) + (pos.facil ? ' · versão fácil' : '');
  $('seloSei').hidden = !CONHECIDOS.includes(pos.nome);
  $('diagrama').innerHTML = svgDiagrama(pos, { tema: tema() });

  $('linhaFacil').hidden = !pos.temVersaoFacil;
  $('chkFacil').checked = estado.facil;

  // Mão direita: pílulas coloridas nas cordas que soam, X apagado nas outras.
  $('maoDireita').innerHTML = CORDAS.map((c, i) => {
    const cor = corDaCorda(i, tema());
    if (pos.casas[i] < 0) {
      return `<div class="corda-pilula corda-pilula--muda" title="Não tocar"><span class="x">✕</span><small>${rotuloCorda(i)}</small></div>`;
    }
    return `<div class="corda-pilula" style="background:${cor.fundo};color:${cor.texto};border-color:${cor.borda}">${c.numero}ª<small>${rotuloCorda(i)}</small></div>`;
  }).join('');
  $('maoDireita').setAttribute('aria-label', descreverMaoDireita(pos));
  $('textoMaoDireita').textContent = descreverMaoDireita(pos);

  $('instrucoes').innerHTML = descreverPosicao(pos).map((t) => `<li>${t}</li>`).join('');

  document.querySelectorAll('.botao-acorde').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.acorde === estado.acorde));
  });
}

function montarGrupos() {
  $('grupos').innerHTML = GRUPOS.map((g) => `
    <div class="grupo">
      <h3>${g.titulo}</h3>
      <div class="botoes-acordes">
        ${g.nomes.map((n) => `<button type="button" class="botao botao-acorde" data-acorde="${n}" aria-pressed="false">${n}${CONHECIDOS.includes(n) ? '<span class="sei" aria-label="já sei">✓</span>' : ''}</button>`).join('')}
      </div>
    </div>`).join('');
  $('grupos').addEventListener('click', (e) => {
    const b = e.target.closest('.botao-acorde');
    if (!b) return;
    estado.acorde = b.dataset.acorde;
    desenhar();
    if (matchMedia('(orientation: portrait)').matches) {
      document.querySelector('.painel-diagrama').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

function montarLegenda() {
  const nomesCor = { amarelo: 'Amarelo', vermelho: 'Vermelho', preto: 'Preto', verde: 'Verde', roxo: 'Roxo', cinza: 'Cinza' };
  $('legenda').innerHTML = CORDAS.map((c, i) => {
    const cor = corDaCorda(i, tema());
    return `<li><span class="num">${c.numero}ª</span><span class="amostra" style="background:${cor.fundo};outline:2px solid ${cor.borda}"></span><strong>${rotuloCorda(i, { longo: true })}</strong><span class="texto-pequeno" style="margin:0">${nomesCor[c.cor]}</span></li>`;
  }).join('');
}

function atualizarBotaoTema() {
  $('btnTema').textContent = tema() === 'escuro' ? '☀️' : '🌙';
}

$('btnTema').addEventListener('click', () => {
  const novo = tema() === 'escuro' ? 'claro' : 'escuro';
  document.documentElement.dataset.tema = novo;
  localStorage.setItem('cordia.tema', novo);
  atualizarBotaoTema();
  montarLegenda();
  desenhar();
});

$('chkFacil').addEventListener('change', (e) => {
  estado.facil = e.target.checked;
  localStorage.setItem('cordia.facil', estado.facil ? '1' : '0');
  desenhar();
});

montarGrupos();
montarLegenda();
atualizarBotaoTema();
desenhar();
