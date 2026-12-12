// Aba "Música": colar link ou cifra, ver os acordes, simplificar e transpor.
import { lerCifra, MUSICA_TESTE } from './cifra.js';
import { lerLinkCifraClub } from './link.js';
import { transporAcorde, simplificarAcorde, normalizarSemitons } from './transposicao.js';
import { obterAcorde, temPestanaGrande } from './acordes.js';
import { svgDiagrama } from './diagrama.js';
import { criarPainelAcorde, CONHECIDOS } from './painel-acorde.js';

const $ = (id) => document.getElementById(id);
const tema = () => document.documentElement.dataset.tema || 'escuro';
const CHAVE = 'cordia.atual';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function iniciarTelaMusica() {
  const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
  const estado = {
    nome: salvo?.nome ?? MUSICA_TESTE.nome,
    texto: salvo?.texto ?? MUSICA_TESTE.texto,
    link: salvo?.link ?? null,
    semitons: salvo?.semitons ?? 0,
    simples: salvo?.simples ?? false,
    selecionado: 0, // índice na sequência
  };
  let cifra = lerCifra(estado.texto);

  const painel = criarPainelAcorde($('painelMusica'), {
    onFacil(v) { estado.simples = v; salvar(); desenhar(); },
  });

  function salvar() {
    const { nome, texto, link, semitons, simples } = estado;
    localStorage.setItem(CHAVE, JSON.stringify({ nome, texto, link, semitons, simples }));
  }

  /** Nome que aparece na tela (depois de transpor e, se pedido, simplificar). */
  function exibido(nome) {
    const t = transporAcorde(nome, estado.semitons);
    return estado.simples ? simplificarAcorde(t) : t;
  }

  function mostrarAjudaLink() {
    const link = estado.link && lerLinkCifraClub(estado.link);
    $('ajudaLink').hidden = !link;
    if (!link) return;
    $('ajudaLinkTitulo').textContent = link.titulo;
    $('btnAbrirCifra').href = link.url;
  }

  function desenharSelecao() {
    const item = cifra.acordes[estado.selecionado];
    document.querySelectorAll('#sequencia .chip').forEach((c) => {
      c.setAttribute('aria-pressed', String(Number(c.dataset.i) === estado.selecionado));
    });
    if (!item) return;
    const proximo = cifra.acordes[estado.selecionado + 1];
    const rotulo = `${estado.selecionado + 1} de ${cifra.acordes.length}` + (proximo ? ` · próximo: ${exibido(proximo.nome)}` : '');
    painel.mostrar(exibido(item.nome), { facil: estado.simples, rotulo });
  }

  function desenhar() {
    $('nomeMusica').value = estado.nome;
    mostrarAjudaLink();
    const tem = cifra.acordes.length > 0;
    $('resultado').hidden = !tem;
    $('painelMusica').hidden = !tem;
    $('semAcordes').hidden = tem || !estado.texto.trim();
    if (!tem) return;

    $('tituloMusica').textContent = estado.nome || 'Sem nome';
    const info = [];
    if (cifra.tom) info.push(`Tom original: ${cifra.tom}` + (estado.semitons ? ` → ${exibido(cifra.tom)}` : ''));
    if (cifra.capo) info.push(`Capotraste na ${cifra.capo}ª casa`);
    info.push(`${cifra.unicos.length} acordes diferentes, ${cifra.acordes.length} trocas`);
    $('infoMusica').textContent = info.join(' · ');

    const s = normalizarSemitons(estado.semitons);
    $('valorTom').textContent = s === 0 ? 'Original' : (s > 0 ? `+${s}` : `${s}`);
    $('btnSimplificar').setAttribute('aria-pressed', String(estado.simples));

    // Acordes diferentes, com mini diagrama
    const unicos = [];
    for (const n of cifra.unicos) { const e = exibido(n); if (!unicos.includes(e)) unicos.push(e); }
    $('listaUnicos').innerHTML = unicos.map((n) => {
      const pos = obterAcorde(n, { facil: estado.simples });
      if (!pos) return `<button type="button" class="mini" data-nome="${esc(n)}"><strong>${esc(n)}</strong><span class="texto-pequeno">?</span></button>`;
      const marcas = [];
      if (CONHECIDOS.includes(n)) marcas.push('<span class="etiqueta etiqueta--ok">já sei</span>');
      else if (temPestanaGrande(pos)) marcas.push('<span class="etiqueta">pestana</span>');
      return `<button type="button" class="mini" data-nome="${esc(n)}"><strong>${esc(n)}</strong>${svgDiagrama(pos, { tema: tema(), mostrarRotulos: false })}${marcas.join('')}</button>`;
    }).join('');

    // Avisos: acordes desenhados com uma posição aproximada
    const avisos = [];
    for (const n of unicos) {
      const pos = obterAcorde(n, { facil: estado.simples });
      if (!pos) avisos.push(`${n}: não reconhecido`);
      else if (!pos.facil && pos.nomeTocado !== n) avisos.push(`${n} aparece como ${pos.nomeTocado}`);
    }
    $('avisos').hidden = !avisos.length;
    $('avisos').textContent = avisos.length ? `Posição aproximada: ${avisos.join('; ')}. Use “Simplificar” para deixar tudo no básico.` : '';

    // Sequência, por seção, com a letra embaixo
    let i = 0;
    const partes = [];
    for (const l of cifra.linhas) {
      if (l.tipo === 'secao') partes.push(`<h4 class="secao">${esc(l.secao)}</h4>`);
      else if (l.tipo === 'acordes') {
        const chips = [];
        for (let r = 0; r < l.repetir; r++) {
          for (const a of l.acordes) {
            chips.push(`<button type="button" class="chip" data-i="${i}" aria-pressed="false">${esc(exibido(a.nome))}</button>`);
            i++;
          }
        }
        partes.push(`<div class="linha-seq"><div class="chips">${chips.join('')}${l.repetir > 1 ? `<span class="rep">${l.repetir}×</span>` : ''}</div>${l.letra ? `<div class="letra">${esc(l.letra.trim())}</div>` : ''}</div>`);
      } else if (l.tipo === 'letra') partes.push(`<div class="letra letra--solta">${esc(l.texto.trim())}</div>`);
    }
    $('sequencia').innerHTML = partes.join('');
    if (estado.selecionado >= cifra.acordes.length) estado.selecionado = 0;
    desenharSelecao();
  }

  function carregarTexto(texto, { rolar = false } = {}) {
    estado.texto = texto;
    cifra = lerCifra(texto);
    estado.selecionado = 0;
    salvar();
    desenhar();
    if (rolar && cifra.acordes.length) {
      $('caixaColar').open = false;
      $('resultado').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /** Se o texto for um link do Cifra Club, prepara a ajuda e devolve true. */
  function tratarLink(texto) {
    const link = lerLinkCifraClub(texto);
    if (!link) return false;
    estado.link = link.url;
    estado.nome = link.titulo;
    estado.semitons = 0;
    $('textoCifra').value = '';
    carregarTexto('');
    $('textoCifra').placeholder = 'Agora cole aqui a cifra que você copiou do Cifra Club';
    return true;
  }

  // ---------- eventos ----------
  $('textoCifra').value = estado.texto;
  $('textoCifra').addEventListener('input', (e) => {
    if (tratarLink(e.target.value)) return;
    carregarTexto(e.target.value);
  });
  $('textoCifra').addEventListener('paste', () => {
    setTimeout(() => {
      const v = $('textoCifra').value;
      if (!tratarLink(v)) carregarTexto(v, { rolar: true });
    }, 0);
  });
  $('nomeMusica').addEventListener('input', (e) => {
    if (tratarLink(e.target.value)) return;
    estado.nome = e.target.value;
    $('tituloMusica').textContent = estado.nome || 'Sem nome';
    salvar();
  });

  $('btnColar').addEventListener('click', async () => {
    try {
      const texto = await navigator.clipboard.readText();
      if (!texto.trim()) throw new Error('vazio');
      if (tratarLink(texto)) return;
      $('textoCifra').value = texto;
      carregarTexto(texto, { rolar: true });
    } catch {
      $('caixaColar').open = true;
      $('textoCifra').focus();
      alert('Não consegui ler a área de transferência. Toque e segure no campo de texto e escolha “Colar”.');
    }
  });
  $('btnColarLink').addEventListener('click', () => $('btnColar').click());

  $('btnTeste').addEventListener('click', () => {
    estado.nome = MUSICA_TESTE.nome;
    estado.link = null;
    estado.semitons = 0;
    $('textoCifra').value = MUSICA_TESTE.texto;
    carregarTexto(MUSICA_TESTE.texto, { rolar: true });
  });
  $('btnLimpar').addEventListener('click', () => {
    estado.nome = '';
    estado.link = null;
    estado.semitons = 0;
    $('textoCifra').value = '';
    $('textoCifra').placeholder = 'Cole aqui a cifra (ou o link do Cifra Club)';
    carregarTexto('');
    $('caixaColar').open = true;
    $('textoCifra').focus();
  });

  $('btnMenos').addEventListener('click', () => { estado.semitons = normalizarSemitons(estado.semitons - 1); salvar(); desenhar(); });
  $('btnMais').addEventListener('click', () => { estado.semitons = normalizarSemitons(estado.semitons + 1); salvar(); desenhar(); });
  $('btnSimplificar').addEventListener('click', () => { estado.simples = !estado.simples; salvar(); desenhar(); });

  $('sequencia').addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (!c) return;
    estado.selecionado = Number(c.dataset.i);
    desenharSelecao();
  });
  $('listaUnicos').addEventListener('click', (e) => {
    const b = e.target.closest('.mini');
    if (!b) return;
    const i = cifra.acordes.findIndex((a) => exibido(a.nome) === b.dataset.nome);
    if (i >= 0) { estado.selecionado = i; desenharSelecao(); }
    if (matchMedia('(orientation: portrait)').matches) $('painelMusica').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('caixaColar').open = !cifra.acordes.length;
  desenhar();
  return { aoTrocarTema: desenhar };
}
