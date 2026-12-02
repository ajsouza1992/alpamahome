// Baixa os arquivos que a página pede (vídeo e fotos do anúncio).
// No celular alguns navegadores não têm o gerenciador de downloads: aí a própria página baixa.
chrome.runtime.onMessage.addListener((msg, _de, responder) => {
  if (!msg) return;
  const temDownloads = !!(chrome.downloads && chrome.downloads.download);
  if (msg.tipo === "baixarArquivo") {
    if (!temDownloads) { responder({ ok: false }); return; }
    try {
      chrome.downloads.download({ url: msg.url, filename: `miga-midia/${msg.nome || "arquivo"}`, conflictAction: "uniquify" }, (id) => responder({ ok: !chrome.runtime.lastError && !!id }));
    } catch (e) { responder({ ok: false }); }
    return true; // responde depois
  }
  if (msg.tipo === "baixarVideo" && Array.isArray(msg.urls)) { // versões antigas
    if (!temDownloads) { responder({ ok: 0 }); return; }
    let ok = 0, erros = 0; const n = msg.urls.length;
    msg.urls.forEach((url, i) => chrome.downloads.download({ url, filename: `miga-videos/${msg.nome || "video"}${n > 1 ? "-" + (i + 1) : ""}.mp4`, conflictAction: "uniquify" }, (id) => { if (chrome.runtime.lastError || !id) erros++; else ok++; if (ok + erros === n) responder({ ok, erros }); }));
    return true;
  }
});
