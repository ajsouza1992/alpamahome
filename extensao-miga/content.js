/*
 * Miga Promo · Achadinhos — extensão do Chrome (uso pessoal)
 * Em cada produto do Mercado Livre e da Shopee aparece o botão "+ Miga".
 * Os marcados ficam guardados (mesmo trocando de página ou de aba).
 * "Enviar para a Miga" abre o app com todos os links na Caixa de importação.
 * Nada é lido ou enviado por fora: só os links que você marcou, quando você toca em Enviar.
 */
(() => {
  "use strict";
  // Endereço do app (troque aqui se o app mudar de endereço)
  const APP = "https://www.migapromo.com/app/";
  const CHAVE = "miga_marcados", CHAVE_DADOS = "miga_dados";
  const ehML = /mercadolivre\.com/.test(location.hostname);

  let marcados = [], dados = {};
  const ler = () => new Promise((ok) => chrome.storage.local.get([CHAVE, CHAVE_DADOS], (d) => { dados = d[CHAVE_DADOS] || {}; ok(Array.isArray(d[CHAVE]) ? d[CHAVE] : []); }));
  const gravar = () => { Object.keys(dados).forEach((k) => { if (!marcados.includes(k)) delete dados[k]; }); return new Promise((ok) => chrome.storage.local.set({ [CHAVE]: marcados, [CHAVE_DADOS]: dados }, ok)); };

  /* Copia da própria página (aberta no seu Chrome) o nome, a foto e o preço do produto */
  const numero = (t) => { const m = String(t || "").replace(/\s+/g, " ").match(/R\$\s?([\d.]+)(?:,(\d{1,2}))?/); return m ? Number(m[1].replace(/\./g, "")) + (m[2] ? Number(m[2].padEnd(2, "0")) / 100 : 0) : null; };
  function precoAndes(el) { if (!el) return null; const f = el.querySelector(".andes-money-amount__fraction"), c = el.querySelector(".andes-money-amount__cents"); if (f) return Number(f.textContent.replace(/\D/g, "")) + (c ? Number(c.textContent.replace(/\D/g, "").padEnd(2, "0")) / 100 : 0); const al = el.getAttribute && el.getAttribute("aria-label"); return al ? numero("R$ " + al.replace(/reais?\s*com\s*/i, ",").replace(/[^\d,.]/g, "")) : numero(el.textContent); }
  function dadosDoCartao(card) {
    if (!card) return {};
    const img = [...card.querySelectorAll("img")].map((i) => i.currentSrc || i.getAttribute("data-src") || i.src || "").find((u) => /^https?:/.test(u) && !/\.svg|data:image|placeholder|logo/i.test(u)) || "";
    const tit = card.querySelector("[class*='title'], h2, h3, [class*='name']");
    let nome = (tit && tit.textContent || "").trim();
    if (!nome) nome = ([...card.querySelectorAll("img")].map((i) => i.alt || "").sort((a, b) => b.length - a.length)[0] || "").trim();
    if (!nome) nome = ([...card.querySelectorAll("a")].map((a) => (a.textContent || "").trim()).sort((a, b) => b.length - a.length)[0] || "");
    let preco = null, antes = null;
    const atuais = [...card.querySelectorAll(".andes-money-amount")].filter((e) => !e.closest("s, del") && !/previous/.test(e.className));
    const velhos = [...card.querySelectorAll(".andes-money-amount--previous, s .andes-money-amount, del .andes-money-amount, s, del")];
    if (atuais.length) preco = precoAndes(atuais[0]);
    if (velhos.length) antes = precoAndes(velhos[0]);
    if (!preco) { const txt = [...card.querySelectorAll("*")].filter((e) => !e.children.length && /R\$/.test(e.textContent) && !e.closest("s, del")).map((e) => e.parentElement ? e.parentElement.textContent : e.textContent); preco = numero(txt[0] || card.textContent); }
    return { n: nome.replace(/\s+/g, " ").slice(0, 200), i: img, p: preco || null, a: antes && preco && antes > preco ? antes : null };
  }
  function dadosDaPagina() {
    const nome = (document.querySelector("h1") || {}).textContent || "";
    const img = (document.querySelector("meta[property='og:image']") || {}).content || ((document.querySelector("figure img, .ui-pdp-image") || {}).src || "");
    const preco = precoAndes(document.querySelector(".ui-pdp-price__second-line .andes-money-amount, .andes-money-amount:not(.andes-money-amount--previous)"));
    const antes = precoAndes(document.querySelector(".andes-money-amount--previous"));
    return { n: nome.trim().slice(0, 200), i: img, p: preco || null, a: antes && preco && antes > preco ? antes : null };
  }

  /** Link limpo do produto (sem rastreio), ou "" se não for página de produto */
  function linkProduto(href) {
    let u; try { u = new URL(href, location.href); } catch (e) { return ""; }
    if (ehML) {
      if (/click\d*\.mercadolivre/.test(u.hostname)) return ""; // anúncio patrocinado com link de rastreio
      if (!/mercadolivre\.com/.test(u.hostname)) return "";
      if (!/MLBU?-?\d{6,}/i.test(u.pathname + u.search)) return "";
      if (!/MLBU?-?\d{6,}/i.test(u.pathname)) { const m = /(MLBU?-?\d{6,})/i.exec(u.search); return m ? "https://www.mercadolivre.com.br/p/" + m[1].replace("-", "") : ""; }
      return u.origin + u.pathname.replace(/\/$/, "");
    }
    // Shopee: /nome-do-produto-i.LOJA.ITEM  ou  /product/LOJA/ITEM
    if (/-i\.\d+\.\d+/.test(u.pathname) || /^\/product\/\d+\/\d+/.test(u.pathname)) return u.origin + u.pathname;
    return "";
  }

  /** Cartão (quadradinho) do produto na página de busca */
  function cartaoDe(a, link) {
    let el = a;
    for (let i = 0; i < 10; i++) {
      const p = el.parentElement; if (!p || p === document.body || p === document.documentElement) break;
      const outros = [...p.querySelectorAll("a[href]")].some((x) => { const l = linkProduto(x.getAttribute("href")); return l && l !== link; });
      if (outros) break; el = p;
    }
    return el;
  }

  function pintarBotao(bt, link) {
    const on = marcados.includes(link);
    bt.classList.toggle("miga-on", on);
    bt.setAttribute("aria-pressed", String(on));
    bt.title = on ? "Desmarcar (tirar da Miga)" : "Marcar para mandar para a Miga Promo";
  }

  async function alternar(link, card) {
    if (!marcados.includes(link)) { try { const d = card ? dadosDoCartao(card) : dadosDaPagina(); if (d && (d.n || d.i || d.p)) dados[link] = d; } catch (e) { /* segue sem os dados */ } }
    marcados = marcados.includes(link) ? marcados.filter((x) => x !== link) : [...marcados, link];
    await gravar(); atualizarTudo();
  }

  /** Põe o botão "+ Miga" em cada produto que aparecer na tela */
  function marcarCartoes() {
    document.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest(".miga-barra")) return;
      const link = linkProduto(a.getAttribute("href")); if (!link) return;
      if (link === produtoDaPagina()) return; // o link do próprio produto aberto: não é um cartão
      const card = cartaoDe(a, link); if (!card) return;
      // Segurança: só cartões pequenos (nunca um pedaço grande da página: isso quebrava o site da Shopee no celular)
      const r = card.getBoundingClientRect();
      if (card.querySelector("h1") || card.querySelectorAll("img").length > 8 || r.height > innerHeight * 0.9 || r.width * r.height > innerWidth * innerHeight * 0.6 || card.id === "main" || card.matches("main, [role=main], #app, #root, #__next")) return;
      // Já tem bolinha neste cartão (mesmo que o site tenha refeito o cartão): não cria outra
      if (card.querySelector(".miga-bt") || card.closest("[data-miga]") || card.querySelector("[data-miga]")) { if (!card.dataset.miga && card.querySelector(":scope > .miga-bt")) { card.dataset.miga = link; card.classList.add("miga-card"); } return; }
      card.dataset.miga = link; card.classList.add("miga-card");
      const bt = document.createElement("button"); bt.type = "button"; bt.className = "miga-bt"; bt.dataset.migaLink = link; bt.setAttribute("aria-label", "Marcar para a Miga");
      card.appendChild(bt); pintarBotao(bt, link);
    });
  }

  /** Página de um produto (não de busca): o próprio produto */
  function produtoDaPagina() { return linkProduto(location.href); }

  // O clique no quadradinho é tratado antes do site (o site não abre o produto nem "engole" o clique)
  // Marca/desmarca já no apertar do mouse: o site do ML redesenha o cartão no clique e o "click" se perdia
  let ultimo = null;
  window.addEventListener("pointerdown", (e) => {
    const bt = e.target.closest && e.target.closest(".miga-bt"); if (!bt) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    const k = bt.dataset.migaLink; if (ultimo && ultimo.k === k && Date.now() - ultimo.t < 300) return; ultimo = { k, t: Date.now() };
    alternar(k, bt.parentElement);
  }, true);
  ["mousedown", "mouseup", "pointerup", "click", "touchstart"].forEach((ev) => window.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest(".miga-bt")) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } }, true));

  /* ---------- Barra de baixo ---------- */
  const barra = document.createElement("div"); barra.className = "miga-barra";
  barra.innerHTML = `<span class="miga-logo">Miga</span><b class="miga-n"></b>
    <button type="button" class="miga-acao miga-este">+ Este produto</button>
    <button type="button" class="miga-acao miga-video" hidden>Baixar mídia</button>
    <button type="button" class="miga-acao miga-todos">Marcar todos da página</button>
    <button type="button" class="miga-acao miga-desfazer">Desfazer</button>
    <button type="button" class="miga-acao miga-limpar">Limpar</button>
    <button type="button" class="miga-enviar">Enviar para a Miga</button>`;
  document.documentElement.appendChild(barra);

  barra.querySelector(".miga-este").addEventListener("click", () => { const l = produtoDaPagina(); if (l) alternar(l, null); });

  /* ---------- Baixar o vídeo do anúncio (o do próprio vendedor) ---------- */
  const ehLoja = (u) => /susercontent\.com|shopee|mlstatic\.com|mercadoli|mercadolibre/i.test(u || "");
  /** O vídeo que está aberto: o que está tocando (ou o maior visível na tela). Só UM. */
  function videoAberto() {
    const vis = (v) => { const r = v.getBoundingClientRect(), w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); return w * h; };
    const vids = [...document.querySelectorAll("video")].map((v) => ({ v, u: v.currentSrc || v.src || (v.querySelector("source") || {}).src || "", nota: (!v.paused ? 1e9 : 0) + vis(v) })).filter((x) => x.nota > 0 || !x.v.paused).sort((a, b) => b.nota - a.nota);
    const top = vids[0];
    if (top && /^https?:\/\//.test(top.u)) return { url: top.u };
    // O player do Mercado Livre (e às vezes o da Shopee) toca em pedaços (blob:): procura o arquivo .mp4 que a página baixou por último
    const mp4 = performance.getEntriesByType("resource").map((e) => e.name).filter((u) => /\.mp4(\?|$)/i.test(u) && ehLoja(u));
    if (mp4.length) return { url: mp4[mp4.length - 1] };
    const hls = performance.getEntriesByType("resource").some((e) => /\.m3u8(\?|$)|\.m4s(\?|$)|\.ts(\?|$)/i.test(e.name));
    return { url: "", pedacos: (top && /^blob:/.test(top.u)) || hls, semVideo: !document.querySelector("video") };
  }
  /** Vídeo em pedacinhos (HLS .m3u8, como no Mercado Livre): baixa os pedaços e junta num MP4 */
  async function baixarPedacos(bt, nome) {
    const lista = performance.getEntriesByType("resource").map((e) => e.name).filter((u) => /\.m3u8(\?|$)/i.test(u));
    if (!lista.length) return "sem-lista";
    const abs = (u, base) => new URL(u, base).href;
    const texto = async (u) => { const r = await fetch(u, { credentials: "omit" }); if (!r.ok) throw new Error("http " + r.status); return r.text(); };
    let url = lista[lista.length - 1], m3u = await texto(url);
    if (/#EXT-X-STREAM-INF/.test(m3u)) { // lista principal: escolhe a melhor qualidade
      const ls = m3u.split(/\r?\n/); let melhor = null, bw = -1;
      ls.forEach((l, i) => { const k = /#EXT-X-STREAM-INF:.*?BANDWIDTH=(\d+)/.exec(l); if (k) { const prox = ls.slice(i + 1).find((x) => x && !x.startsWith("#")); if (prox && +k[1] > bw) { bw = +k[1]; melhor = prox; } } });
      if (!melhor) return "erro"; url = abs(melhor.trim(), url); m3u = await texto(url);
    }
    if (/#EXT-X-KEY:METHOD=(?!NONE)/.test(m3u)) return "protegido";
    // Lê a lista: cada pedaço pode ser um arquivo ou uma faixa (BYTERANGE) de um arquivo só
    const ls = m3u.split(/\r?\n/), segs = []; let faixa = null, fimAnt = {}, mapa = null;
    const lerFaixa = (txt, u) => { const k = /(\d+)(?:@(\d+))?/.exec(txt || ""); if (!k) return null; const len = +k[1], ini = k[2] != null ? +k[2] : (fimAnt[u] || 0); fimAnt[u] = ini + len; return [ini, ini + len - 1]; };
    ls.forEach((l) => {
      const mp = /#EXT-X-MAP:URI="([^"]+)"(?:,BYTERANGE="([^"]+)")?/.exec(l); if (mp) { const u = abs(mp[1], url); mapa = { u, r: mp[2] ? lerFaixa(mp[2], u) : null }; return; }
      const br = /#EXT-X-BYTERANGE:(.+)/.exec(l); if (br) { faixa = br[1]; return; }
      if (l && !l.startsWith("#")) { const u = abs(l.trim(), url); segs.push({ u, r: faixa ? lerFaixa(faixa, u) : null }); faixa = null; }
    });
    if (!segs.length) return "erro";
    const pedaco = async (p) => { const r = await fetch(p.u, { credentials: "omit", headers: p.r ? { Range: `bytes=${p.r[0]}-${p.r[1]}` } : {} }); if (!r.ok) throw new Error("http " + r.status); return new Uint8Array(await r.arrayBuffer()); };
    const unicos = new Set([...(mapa ? [mapa.u] : []), ...segs.map((p) => p.u)]);
    let blob;
    if (unicos.size === 1 && /\.(mp4|m4v|m4s)(\?|$)/i.test([...unicos][0])) { // o vídeo é um arquivo só, em faixas: baixa ele inteiro, uma vez
      bt.textContent = "Baixando…"; blob = new Blob([zerarTempo(await pedaco({ u: [...unicos][0], r: null }))], { type: "video/mp4" });
    } else {
      const partes = [];
      if (mapa) partes.push(await pedaco(mapa));
      for (let i = 0; i < segs.length; i++) { bt.textContent = `Baixando ${Math.round((i / segs.length) * 100)}%`; partes.push(await pedaco(segs[i])); }
      if (mapa || /\.(m4s|mp4)(\?|$)/i.test(segs[0].u)) { // já é MP4 em pedaços: junta e zera o relógio do vídeo (senão o player mostra horas de duração)
        const tot = partes.reduce((t, p) => t + p.length, 0), tudo = new Uint8Array(tot); let o = 0; partes.forEach((p) => { tudo.set(p, o); o += p.length; });
        blob = new Blob([zerarTempo(tudo)], { type: "video/mp4" });
      } else { // pedaços .ts: converte tudo de uma vez para MP4, começando do zero
        if (!window.muxjs) return "erro";
        const tm = new muxjs.mp4.Transmuxer({ keepOriginalTimestamps: false }), saida = []; let ini = null;
        tm.on("data", (seg) => { if (!ini && seg.initSegment) ini = seg.initSegment; saida.push(seg.data); });
        partes.forEach((p) => tm.push(p)); tm.flush();
        if (!ini || !saida.length) return "erro";
        blob = new Blob([ini, ...saida], { type: "video/mp4" });
      }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome + ".mp4"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return "ok";
  }
  /** MP4 em fragmentos: faz o relógio de cada trilha (tfdt) começar em 0, para o vídeo ter a duração certa */
  function zerarTempo(b) {
    try {
      const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), base = {};
      const caixas = (ini, fim, fn) => { let o = ini; while (o + 8 <= fim) { let tam = dv.getUint32(o), cab = 8; const tipo = String.fromCharCode(b[o + 4], b[o + 5], b[o + 6], b[o + 7]);
        if (tam === 1) { tam = Number(dv.getBigUint64(o + 8)); cab = 16; } else if (tam === 0) tam = fim - o; if (tam < 8 || o + tam > fim) break; fn(tipo, o, o + cab, o + tam); o += tam; } };
      caixas(0, b.length, (t, o, c, f) => { if (t !== "moof") return;
        caixas(c, f, (t2, o2, c2, f2) => { if (t2 !== "traf") return; let trilha = 0;
          caixas(c2, f2, (t3, o3, c3) => { if (t3 === "tfhd") trilha = dv.getUint32(c3 + 4);
            if (t3 === "tfdt") { const v = b[c3]; const atual = v === 1 ? dv.getBigUint64(c3 + 4) : BigInt(dv.getUint32(c3 + 4));
              if (base[trilha] == null) base[trilha] = atual; const novo = atual - base[trilha];
              if (v === 1) dv.setBigUint64(c3 + 4, novo); else dv.setUint32(c3 + 4, Number(novo)); } }); }); });
    } catch (e) { /* se der algo errado, entrega como veio */ }
    return b;
  }
  function nomeDoArquivo() {
    const n = (document.querySelector("h1") || {}).textContent || document.title || "video";
    return n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "video";
  }
  /* ---------- Baixar mídia: fotos do anúncio ou o vídeo ---------- */
  const ehFotoLoja = (u) => /mlstatic\.com\/D_|susercontent\.com\/file\//i.test(u || "");
  /** Versão grande da foto (o site mostra miniaturas) */
  const fotoGrande = (u) => String(u).replace(/(mlstatic\.com\/D_[^?#]*?)-[A-Z]\.(webp|jpg|jpeg|png)/i, "$1-O.$2").replace(/(susercontent\.com\/file\/[A-Za-z0-9_-]+?)(_tn)?(@resize[^?#]*)?(\.webp)?([?#].*)?$/i, "$1");
  const chaveFoto = (u) => { const m = String(u).match(/\d{4,}-ML[A-Z]{1,2}\d+_\d+/) || String(u).match(/file\/([A-Za-z0-9-]+?)(?:_tn)?(?:[@.?#_]|$)/); return m ? m[m.length > 1 ? 1 : 0] : u; }; // o mesmo código da foto em tamanhos diferentes conta uma vez só
  function urlsDaImg(img) { const l = [img.currentSrc, img.src, img.getAttribute("data-zoom"), img.getAttribute("data-src")]; (img.getAttribute("srcset") || "").split(",").forEach((x) => l.push(x.trim().split(/\s+/)[0])); return l.filter((u) => u && ehFotoLoja(u)); }
  /** As fotos do anúncio: acha a foto principal (a maior da tela) e pega as do mesmo bloco (a galeria) */
  function fotosDoAnuncio() {
    const imgs = [...document.querySelectorAll("img")].filter((i) => urlsDaImg(i).length);
    if (!imgs.length) return [];
    const area = (i) => { const r = i.getBoundingClientRect(); return r.width * r.height; };
    const principal = imgs.slice().sort((a, b) => area(b) - area(a))[0];
    let bloco = principal.parentElement, lista = [principal];
    for (let k = 0; k < 8 && bloco; k++, bloco = bloco.parentElement) {
      const dentro = imgs.filter((i) => bloco.contains(i));
      if (dentro.length > 25) break;
      lista = dentro;
      if (dentro.length >= 4 && k >= 2) break;
    }
    const vistas = new Set(), fotos = [];
    lista.forEach((i) => urlsDaImg(i).forEach((u) => { const g = fotoGrande(u), c = chaveFoto(u); if (!vistas.has(c)) { vistas.add(c); fotos.push(g); } }));
    return fotos.slice(0, 20);
  }
  /** Baixa um arquivo: pelo gerenciador de downloads do navegador; se não tiver (celular), pelo próprio site */
  function baixarArquivo(url, nome) {
    return new Promise((ok) => {
      const pelaPagina = async () => {
        try { const r = await fetch(url, { credentials: "omit" }); if (!r.ok) throw 0; const b = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); ok(true); }
        catch (e) { window.open(url, "_blank"); ok(false); } // último caso: abre a foto para salvar segurando o dedo
      };
      try { chrome.runtime.sendMessage({ tipo: "baixarArquivo", url, nome }, (r) => { if (chrome.runtime.lastError || !r || !r.ok) pelaPagina(); else ok(true); }); } catch (e) { pelaPagina(); }
    });
  }
  const painel = document.createElement("div"); painel.className = "miga-painel"; painel.hidden = true;
  document.documentElement.appendChild(painel);
  function abrirPainel() {
    const fotos = fotosDoAnuncio(), temVideo = !!document.querySelector("video");
    painel.innerHTML = `<b class="miga-p-tit">Baixar mídia</b>
      <button type="button" class="miga-acao miga-p-fotos"${fotos.length ? "" : " disabled"}>${fotos.length ? `Fotos do anúncio (${fotos.length})` : "Não achei fotos"}</button>
      <button type="button" class="miga-acao miga-p-video"${temVideo ? "" : " disabled"}>${temVideo ? "Vídeo do anúncio" : "Sem vídeo nesta página"}</button>
      <button type="button" class="miga-p-fechar">Fechar</button>`;
    painel.hidden = false;
    painel.querySelector(".miga-p-fechar").onclick = () => { painel.hidden = true; };
    painel.querySelector(".miga-p-fotos").onclick = async (e) => {
      const b = e.currentTarget; b.disabled = true; let ok = 0;
      for (let i = 0; i < fotos.length; i++) { b.textContent = `Baixando ${i + 1} de ${fotos.length}…`; if (await baixarArquivo(fotos[i], `${nomeDoArquivo()}-${i + 1}.${/\.webp/i.test(fotos[i]) ? "webp" : "jpg"}`)) ok++; await new Promise((r) => setTimeout(r, 400)); }
      b.textContent = ok ? `${ok} ${ok === 1 ? "foto baixada" : "fotos baixadas"}` : "Abri as fotos: segure o dedo para salvar"; b.disabled = false;
    };
    painel.querySelector(".miga-p-video").onclick = () => { painel.hidden = true; baixarVideo(); };
  }
  barra.querySelector(".miga-video").addEventListener("click", abrirPainel);
  async function baixarVideo() {
    const v = videoAberto();
    if (!v.url && v.pedacos) {
      const bt = barra.querySelector(".miga-video"); bt.disabled = true; bt.textContent = "Baixando…";
      let r = "erro"; try { r = await baixarPedacos(bt, nomeDoArquivo()); } catch (e) { r = "erro"; }
      bt.disabled = false; bt.textContent = r === "ok" ? "Vídeo baixado" : "Baixar mídia"; setTimeout(() => { bt.textContent = "Baixar mídia"; }, 3000);
      if (r === "ok") return;
      if (r === "sem-lista") { alert("Dê o play no vídeo do produto, espere uns segundos tocando e clique em Baixar vídeo de novo."); return; }
      alert(r === "protegido" ? "Este vídeo é protegido pela loja e não dá para baixar. Use a gravação de tela ou peça o vídeo ao vendedor." : "Não consegui juntar os pedaços deste vídeo. Use a gravação de tela ou peça o vídeo ao vendedor.");
      return;
    }
    if (!v.url) {
      alert(v.pedacos
        ? "Esta loja entrega o vídeo em pedacinhos protegidos e o navegador não deixa baixar (é o caso do Mercado Livre). Use a gravação de tela ou peça o vídeo ao vendedor."
        : v.semVideo ? "Não achei vídeo nesta página. Abra o vídeo nas fotos do produto e dê o play." : "Dê o play no vídeo do produto e clique em Baixar vídeo enquanto ele toca.");
      return;
    }
    const bt = barra.querySelector(".miga-video"); bt.disabled = true; bt.textContent = "Baixando…";
    const ok = await baixarArquivo(v.url, nomeDoArquivo() + ".mp4");
    bt.disabled = false; bt.textContent = ok ? "Vídeo baixado" : "Baixar mídia";
    if (!ok) alert("Abri o vídeo numa aba nova: lá, toque nos 3 pontinhos do vídeo e em Baixar.");
    setTimeout(() => { bt.textContent = "Baixar mídia"; }, 3000);
  }
  barra.querySelector(".miga-todos").addEventListener("click", async () => {
    const cards = [...document.querySelectorAll(".miga-bt")].map((b) => [b.dataset.migaLink, b.parentElement]), l = cards.map(([k]) => k);
    const tudo = l.length && l.every((x) => marcados.includes(x));
    if (!tudo) cards.forEach(([k, c]) => { if (!marcados.includes(k)) { try { const d = dadosDoCartao(c); if (d.n || d.i || d.p) dados[k] = d; } catch (e) { /* segue */ } } });
    marcados = tudo ? marcados.filter((x) => !l.includes(x)) : [...new Set([...marcados, ...l])];
    await gravar(); atualizarTudo();
  });
  barra.querySelector(".miga-desfazer").addEventListener("click", async () => { if (!marcados.length) return; marcados = marcados.slice(0, -1); await gravar(); atualizarTudo(); });
  barra.querySelector(".miga-limpar").addEventListener("click", async () => { if (!marcados.length) return; if (!confirm(`Tirar os ${marcados.length} produtos marcados?`)) return; marcados = []; await gravar(); atualizarTudo(); });
  barra.querySelector(".miga-enviar").addEventListener("click", async () => {
    if (!marcados.length) { alert("Marque no quadradinho os produtos que você quer mandar."); return; }
    // Vai o link e, junto, o nome, a foto e o preço copiados da página
    const pacote = marcados.map((l) => ({ l, ...(dados[l] || {}) }));
    window.open(APP + "#importar=" + encodeURIComponent(JSON.stringify(pacote)), "_blank");
    // Os marcados ficam guardados até você tocar em Limpar (se o app não abrir, nada se perde; a Miga não repete produtos)
  });

  function atualizarTudo() {
    // Pinta TODAS as bolinhas pelo link guardado nelas (o site às vezes refaz o cartão e a bolinha fica em outro lugar)
    document.querySelectorAll(".miga-bt").forEach((bt) => pintarBotao(bt, bt.dataset.migaLink));
    const n = marcados.length, aqui = produtoDaPagina();
    barra.querySelector(".miga-n").textContent = n ? `${n} ${n === 1 ? "produto marcado" : "produtos marcados"}` : "Marque os produtos no quadradinho";
    barra.querySelector(".miga-video").hidden = !aqui;
    const este = barra.querySelector(".miga-este"); este.hidden = !aqui; if (aqui) este.textContent = marcados.includes(aqui) ? "Tirar este produto" : "+ Este produto";
    barra.querySelector(".miga-todos").hidden = !document.querySelector("[data-miga]");
    barra.querySelector(".miga-limpar").hidden = !n; barra.querySelector(".miga-desfazer").hidden = !n;
    barra.querySelector(".miga-enviar").disabled = !n;
    barra.querySelector(".miga-enviar").textContent = n ? `Enviar ${n} para a Miga` : "Enviar para a Miga";
    try { pintarFab(); } catch (e) { /* segue */ }
  }

  /* ---------- Celular: bolinha "Miga" que abre as opções em coluna (no PC fica a barra) ---------- */
  const celular = () => matchMedia("(max-width: 700px), (pointer: coarse) and (max-width: 1000px)").matches;
  const IC = {
    enviar: '<svg viewBox="0 0 24 24"><path d="M4 12 20 4l-6 16-3-7z"/></svg>',
    midia: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    este: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    tirar: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    todos: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>', // redondo, igual ao quadradinho dos produtos e ao Selecionar do app
    desfazer: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/></svg>',
    limpar: '<svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>'
  };
  const fab = document.createElement("button"); fab.type = "button"; fab.className = "miga-fab"; fab.innerHTML = `<img class="miga-fab-img" alt="Miga" src="${chrome.runtime.getURL("logo-miga.png")}"><span class="miga-fab-x">✕</span><span class="miga-fab-pct">%</span><b class="miga-fab-n" hidden></b>`; fab.setAttribute("aria-label", "Miga Promo"); fab.style.setProperty("--miga-logo", `url("${chrome.runtime.getURL("logo-miga.png")}")`);
  const dial = document.createElement("div"); dial.className = "miga-dial"; dial.hidden = true;
  document.documentElement.append(dial, fab);
  try { const pos = JSON.parse(localStorage.getItem("miga_fab_pos") || "null"); if (pos) { fab.style.right = pos.r + "px"; fab.style.bottom = pos.b + "px"; } } catch (e) { /* segue */ }
  function fecharDial() { dial.hidden = true; fab.classList.remove("miga-aberto"); }
  function abrirDial() {
    // As mesmas ações da barra (só as que valem nesta página), de baixo para cima
    const ops = [
      [".miga-todos", "todos"], [".miga-este", null], [".miga-video", "midia"], [".miga-desfazer", "desfazer"], [".miga-limpar", "limpar"], [".miga-enviar", "enviar"]
    ].map(([sel, ic]) => { const b = barra.querySelector(sel); if (!b || b.hidden || b.disabled) return null; const t = b.textContent.trim(); return { b, t, ic: ic || (/Tirar/.test(t) ? "tirar" : "este") }; }).filter(Boolean);
    dial.innerHTML = '<div class="miga-veu"></div><div class="miga-col">' + ops.reverse().map((o, i) => `<button type="button" class="miga-op${o.ic === "enviar" ? " miga-op--rosa" : ""}" data-i="${i}"><span class="miga-op-nome">${o.t.replace(/[<>&]/g, "")}</span><span class="miga-op-bola">${IC[o.ic]}</span></button>`).join("") + "</div>";
    if (!ops.length) dial.querySelector(".miga-col").innerHTML = '<span class="miga-op-nome miga-vazio">Abra um produto ou uma lista de produtos</span>';
    dial.querySelectorAll(".miga-op").forEach((el) => el.addEventListener("click", () => { const o = ops[+el.dataset.i]; fecharDial(); o.b.click(); }));
    dial.querySelector(".miga-veu").addEventListener("click", fecharDial);
    const r = fab.getBoundingClientRect(); dial.style.setProperty("--miga-dir", (innerWidth - r.right) + "px"); dial.style.setProperty("--miga-baixo", (innerHeight - r.top + 12) + "px");
    dial.hidden = false; fab.classList.add("miga-aberto");
  }
  // Toque abre/fecha; segurar e arrastar muda a bolinha de lugar
  let arr = null;
  fab.addEventListener("pointerdown", (e) => { arr = { x: e.clientX, y: e.clientY, r: innerWidth - fab.getBoundingClientRect().right, b: innerHeight - fab.getBoundingClientRect().bottom, moveu: false }; try { fab.setPointerCapture(e.pointerId); } catch (er) { /* segue */ } });
  fab.addEventListener("pointermove", (e) => { if (!arr) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (!arr.moveu && Math.hypot(dx, dy) < 10) return; arr.moveu = true; fecharDial();
    fab.style.right = Math.max(6, Math.min(innerWidth - 66, arr.r - dx)) + "px"; fab.style.bottom = Math.max(6, Math.min(innerHeight - 66, arr.b - dy)) + "px"; });
  fab.addEventListener("pointerup", () => { if (!arr) return; const moveu = arr.moveu; arr = null;
    if (moveu) { try { localStorage.setItem("miga_fab_pos", JSON.stringify({ r: parseInt(fab.style.right, 10), b: parseInt(fab.style.bottom, 10) })); } catch (e) { /* segue */ } return; }
    if (dial.hidden) abrirDial(); else fecharDial(); });
  function modoTela() { const cel = celular(); document.documentElement.classList.toggle("miga-celular", cel); if (!cel) fecharDial(); }
  modoTela(); addEventListener("resize", modoTela);
  function pintarFab() { if (typeof fab === "undefined") return; const n = marcados.length, el = fab.querySelector(".miga-fab-n"); el.hidden = !n; el.textContent = n; }

  // Outras abas marcando: atualiza aqui também
  chrome.storage.onChanged.addListener((m, area) => { if (area === "local" && m[CHAVE]) { marcados = m[CHAVE].newValue || []; atualizarTudo(); } });

  // A página carrega mais produtos ao rolar: procura de novo (sem pesar)
  let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { marcarCartoes(); atualizarTudo(); }, 400); }).observe(document.body, { childList: true, subtree: true });

  ler().then((l) => { marcados = l; marcarCartoes(); atualizarTudo(); });
})();
