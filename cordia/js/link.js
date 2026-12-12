// Reconhece links do Cifra Club. O Cordia NÃO baixa a página (o site bloqueia leitura
// automática): ele só tira o nome da música/artista do endereço e ajuda a copiar a cifra.

const PEQUENAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'as', 'os', 'em', 'no', 'na', 'com', 'pra', 'para']);

function deSlug(slug) {
  const palavras = decodeURIComponent(slug).split('-').filter(Boolean);
  return palavras
    .map((p, i) => (i > 0 && PEQUENAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(' ')
    .replace(/\bPart\b/, '(part.')
    .replace(/\(part\.(.*)$/, '(part.$1)');
}

/**
 * Lê um link do Cifra Club. Retorna { url, artista, musica, titulo } ou null.
 * Ex.: .../joao-gustavo-e-murilo/postinho-de-gasolina-part-grelo/principal.html
 *   → { artista: 'Joao Gustavo e Murilo', musica: 'Postinho de Gasolina (part. Grelo)' }
 */
export function lerLinkCifraClub(texto) {
  const t = String(texto || '').trim();
  if (!/^https?:\/\/\S+$/i.test(t) && !/^(www\.|m\.)?cifraclub\.com\.br\//i.test(t)) return null;
  let url;
  try {
    url = new URL(/^https?:/i.test(t) ? t : 'https://' + t);
  } catch {
    return null;
  }
  if (!/(^|\.)cifraclub\.com\.br$/i.test(url.hostname)) return null;
  const partes = url.pathname.split('/').filter(Boolean);
  if (partes.length < 2) return null;
  const artista = deSlug(partes[0]);
  const musica = deSlug(partes[1]);
  return { url: url.href, artista, musica, titulo: `${musica} — ${artista}` };
}
