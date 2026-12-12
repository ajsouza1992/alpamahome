// Painel do acorde: nome, diagrama da mão esquerda, mão direita e instruções.
import { obterAcorde } from './acordes.js';
import { svgDiagrama, descreverPosicao, descreverMaoDireita } from './diagrama.js';
import { CORDAS, corDaCorda, rotuloCorda } from './cordas.js';
import { nomeEmPortugues } from './teoria.js';

export const CONHECIDOS = ['Em', 'Am']; // acordes que você já sabe

const tema = () => document.documentElement.dataset.tema || 'escuro';

export function htmlMaoDireita(pos) {
  return CORDAS.map((c, i) => {
    const cor = corDaCorda(i, tema());
    if (pos.casas[i] < 0) {
      return `<div class="corda-pilula corda-pilula--muda" title="Não tocar"><span class="x">✕</span><small>${rotuloCorda(i)}</small></div>`;
    }
    return `<div class="corda-pilula" style="background:${cor.fundo};color:${cor.texto};border-color:${cor.borda}">${c.numero}ª<small>${rotuloCorda(i)}</small></div>`;
  }).join('');
}

/**
 * Cria o painel dentro de `el`. Retorna { mostrar(nome, { facil, rotulo }) }.
 * onFacil(valor) é chamado quando a pessoa liga/desliga a versão fácil.
 */
export function criarPainelAcorde(el, { onFacil } = {}) {
  el.innerHTML = `
    <div class="painel-topo">
      <div class="cabecalho-acorde">
        <div>
          <div class="nome-acorde" data-ref="nome"></div>
          <div class="nome-pt" data-ref="pt"></div>
        </div>
        <span class="selo" data-ref="selo" hidden>✓ já sei</span>
      </div>
      <div class="caixa-diagrama" data-ref="diagrama"></div>
      <label class="chave" data-ref="linhaFacil" hidden>
        <input type="checkbox" data-ref="chkFacil">
        <span>Versão fácil (só 4 cordas)</span>
      </label>
    </div>
    <div class="painel-extra">
      <h2 class="titulo">Mão direita</h2>
      <div class="mao-direita" role="img" data-ref="mao"></div>
      <p class="texto-pequeno" data-ref="textoMao"></p>
      <h2 class="titulo">Mão esquerda</h2>
      <ul class="instrucoes" data-ref="instrucoes"></ul>
    </div>`;
  const ref = (n) => el.querySelector(`[data-ref="${n}"]`);
  let ultimo = null;

  ref('chkFacil').addEventListener('change', (e) => onFacil && onFacil(e.target.checked));

  function mostrar(nome, { facil = false, rotulo = '' } = {}) {
    ultimo = { nome, facil, rotulo };
    const pos = obterAcorde(nome, { facil });
    if (!pos) {
      ref('nome').textContent = nome;
      ref('pt').textContent = 'Acorde não reconhecido';
      ref('diagrama').innerHTML = '';
      return;
    }
    ref('nome').textContent = pos.nome;
    const partes = [nomeEmPortugues(pos.nome)];
    if (pos.nomeTocado !== pos.nome && !pos.facil) partes.push(`mostrado como ${pos.nomeTocado}`);
    if (pos.facil) partes.push('versão fácil');
    if (rotulo) partes.push(rotulo);
    ref('pt').textContent = partes.join(' · ');
    ref('selo').hidden = !CONHECIDOS.includes(pos.nome);
    ref('diagrama').innerHTML = svgDiagrama(pos, { tema: tema() });
    ref('linhaFacil').hidden = !pos.temVersaoFacil;
    ref('chkFacil').checked = facil;
    ref('mao').innerHTML = htmlMaoDireita(pos);
    ref('mao').setAttribute('aria-label', descreverMaoDireita(pos));
    ref('textoMao').textContent = descreverMaoDireita(pos);
    ref('instrucoes').innerHTML = descreverPosicao(pos).map((t) => `<li>${t}</li>`).join('');
  }

  return { mostrar, redesenhar: () => ultimo && mostrar(ultimo.nome, ultimo) };
}
