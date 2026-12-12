// Aba "Acordes": todos os acordes do banco, para estudar um por um.
import { GRUPOS } from './acordes.js';
import { CORDAS, corDaCorda, rotuloCorda } from './cordas.js';
import { criarPainelAcorde, CONHECIDOS } from './painel-acorde.js';

const $ = (id) => document.getElementById(id);
const tema = () => document.documentElement.dataset.tema || 'escuro';

export function iniciarTelaAcordes() {
  const estado = { acorde: 'Em', facil: localStorage.getItem('cordia.facil') === '1' };
  const painel = criarPainelAcorde($('painelAcordes'), {
    onFacil(v) {
      estado.facil = v;
      localStorage.setItem('cordia.facil', v ? '1' : '0');
      desenhar();
    },
  });

  function desenhar() {
    painel.mostrar(estado.acorde, { facil: estado.facil });
    document.querySelectorAll('#grupos .botao-acorde').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.acorde === estado.acorde));
    });
  }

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
    if (matchMedia('(orientation: portrait)').matches) $('painelAcordes').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function montarLegenda() {
    const nomesCor = { amarelo: 'Amarelo', vermelho: 'Vermelho', preto: 'Preto', verde: 'Verde', roxo: 'Roxo', cinza: 'Cinza' };
    $('legenda').innerHTML = CORDAS.map((c, i) => {
      const cor = corDaCorda(i, tema());
      return `<li><span class="num">${c.numero}ª</span><span class="amostra" style="background:${cor.fundo};outline:2px solid ${cor.borda}"></span><strong>${rotuloCorda(i, { longo: true })}</strong><span class="texto-pequeno" style="margin:0">${nomesCor[c.cor]}</span></li>`;
    }).join('');
  }

  montarLegenda();
  desenhar();
  return { aoTrocarTema() { montarLegenda(); painel.redesenhar(); } };
}
