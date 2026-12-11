# Dossiê de continuação — Miga Promo

Este arquivo leva todo o contexto da conversa anterior para uma conversa nova.
**Para o novo chat:** leia este arquivo inteiro antes de mexer em qualquer coisa.

---

## 1. Como abrir a conversa nova

Cole isto como primeira mensagem no chat novo (com o repositório `ajsouza1992/alpamahome` conectado):

> Estou continuando o projeto Miga Promo. Leia o arquivo `migapromo/DOSSIE_CONTINUACAO.md` da branch `ccr-7374c7ca-pithl7` do repositório `ajsouza1992/alpamahome` e siga tudo o que está nele. Trabalhe nessa mesma branch. Responda sempre em português simples.

---

## 2. Quem é a usuária e como trabalhar com ela

- Afiliada de achadinhos (Shopee e Mercado Livre), **não é técnica**. Responder **sempre em português simples**, sem termos técnicos.
- Antes de **mudanças grandes de tela**, mostrar um **esboço (imagem)** e esperar a aprovação.
- **Não gosta de ícones emoji** nos botões: usar ícones SVG do padrão do app. Nada de ícone de setinha girando, relógio ou emoji. Nada de "✓" em botões.
- Gosta de **padronização**: mesmos botões, mesmas bolinhas de cor, mesmos filtros em todas as telas.
- Mandar **print/imagem** do que foi feito quando ajudar a conferir.
- Ao terminar cada pedido: testar, salvar no repositório e **mandar o zip novo** (`migapromo_site.zip`).

### Regras fixas
- **Chaves e senhas** só no Cloudflare → projeto → Configurações → **Variáveis e segredos**. Nunca pedir chave no chat.
- **Não colocar os e-mails dela no código** (no chat ou no texto das regras do Firestore pode).
- Commits e push na branch **`ccr-7374c7ca-pithl7`**. **Não abrir PR** sem ela pedir.
- Final de toda mensagem de commit:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  ```
  (mais a linha `Claude-Session:` que o sistema do chat novo indicar). Não citar nome de modelo em commits.

---

## 3. O projeto

- **Miga Promo**: site de achadinhos em **migapromo.com** + app (PWA) para ela montar posts, stories, reels, vídeos e o site.
- **Cloudflare Pages**, projeto **"migapromo"**. **Firebase** novo: `miga-promo-d4f51`.
- **Publicar**: ela sobe o arquivo **`migapromo_site.zip`** no Cloudflare (Implantação manual).
  - Gerar o zip: `cd migapromo && zip -qr <pasta>/migapromo_site.zip .`

### Pastas (repositório `ajsouza1992/alpamahome`, pasta `migapromo/`)
| Arquivo | O que é |
|---|---|
| `index.html` | **O site (vitrine)**, tudo num arquivo só (HTML + CSS + JS) |
| `_worker.js` | Servidor (Cloudflare): `/app/api/...` catálogo Shopee/ML, descrição, afiliado Shopee, IA (Gemini) |
| `_headers`, `_routes.json`, `manifest.json` | Cabeçalhos, rotas e manifesto do site |
| `site-icone-*.png`, `site-favicon.png`, `og-miga.png` | Ícones do site e imagem de compartilhamento do link |
| `app/index.html`, `app/app.js`, `app/style.css` | **O app** (PWA em /app/) |
| `app/sw.js` | Service worker do app |
| `app/firestore.rules` | Regras do Firestore (ela cola no Firebase) |
| `app/sons/` | Amostras de som das músicas dos vídeos |

### Versões (trocar a cada mudança)
- `app/index.html` e `app/sw.js`: `?v=472` → próxima `?v=473`
- `app/sw.js`: `VERSAO = "miga-promo-v475"` → próxima `v476` (e trocar o "versão 475" da assinatura em app/index.html)
- Comando usado: `sed -i 's/?v=472/?v=473/g' app/index.html app/sw.js && sed -i 's/miga-promo-v475/miga-promo-v476/' app/sw.js && sed -i 's/versão 475/versão 476/' app/index.html`

### Segredos esperados no Cloudflare (nomes, nunca valores)
`ML_APP_ID`, `ML_SECRET` (catálogo Mercado Livre) · `SHOPEE_APP_ID`, `SHOPEE_SECRET` · `GEMINI_API_KEY` · `APP_SENHA` · `MIGA_EMAILS`.
> Pendente de confirmar: se `ML_APP_ID`/`ML_SECRET` estão cadastrados no projeto **migapromo** (os Achados vinham só com Shopee).

### Código de afiliado do Mercado Livre (dela)
`matt_word = migapromo` · `matt_tool = 43132738` (fica salvo na nuvem em Ajustes → Afiliados). Shopee: id de afiliado `18309231369`.

---

## 4. Firestore (dados na nuvem)

- `espacos/miga/config/app`: ajustes do app (grupos, cupons, instagram, prompts, **mlMattWord, mlMattTool, ocultarPostados**).
- Lista de produtos do app: guardada pelo `dados.gravarFila` (espaço `espacos/miga`).
- `vitrine/miga`: config do site (`canal`, `grupo`, `instagram`, `tiktok`, `pacotes`, `pacotesEm`, `mlMattWord`…).
- `vitrine/miga/produtos/{id}`: produtos do site. Campos: `id, nome, preco, precoAntigo, cupom, loja, link, imagem, tipo` (categoria principal), **`tipos`** (lista de categorias, novo), `para, descricao, fav, frete, oficial, maisVendido, publicadoEm`.
- `vitrine/miga/pacotes/p{i}`: o site lê os produtos em **pacotes de 150** (menos leituras).
- `acessos/miga/eventos`: contador do site (visitantes só criam: visita, abrir, loja, cupom, compartilhar, whatsapp, instagram, tiktok).
- Regras completas em `app/firestore.rules` (só contas autorizadas gravam; vitrine é leitura pública).

---

## 5. Como o app está organizado (o que ela usa)

### Menu de baixo
**Início** · **Produtos** · **Ajustes**.

### Produtos (3 abas)
- **Minha lista**: só os produtos que ela escolhe (cola link, adiciona à mão, ou manda dos Achados/Site).
- **Achados**: catálogo das lojas (Shopee + Mercado Livre), 100 por página, **intercalado 1 Shopee / 1 ML** em "Todas".
- **No site**: o que está publicado no site.

Cada aba tem: barra de **loja à vista** (Todas · Mercado Livre · Shopee), botão **"Ordenar: …"** e **Selecionar**.

### Regra principal: cada produto fica no seu lugar
Selecionar na aba → botão **"Enviar para…"** → escolher o destino:
| Aba | Destinos |
|---|---|
| Minha lista | Site · Postar agora |
| Achados | Minha lista · Site · Postar agora |
| No site | Minha lista · Postar agora |

- Achados → Site **não** entra na Lista. Postar dos Achados/Site **não** põe na Lista (usa itens temporários: `temporarios` / `itemPorId` / `paraPostarTemp` no app.js).
- Site → Lista usa o mesmo `id` do produto do site (o site acompanha o da Lista).
- **Várias categorias no site**: menu ⋮ do produto no site → Categoria → escolha múltipla (`escolherCategorias`, `tiposDe`). O site mostra o produto em todas (`tiposP` no index.html).

### Criação (Início)
Postar (roteiro), Reels, Carrossel, Vídeo, Cupons, Corre pros Stories, Seguidores, Colagem, **Criação IA** (personagem/modelo).
- **Criação IA**: Criar (Imagem/Vídeo) · Produto (pode ser **"Sem produto"** → vídeo dela chamando a galera, assunto editável + "Sobre o que ela vai falar?") · Formato · Cenário.
- Prompts de vídeo: **limite de 900 caracteres** e **sincronia labial** sempre no começo (`SINC_LABIAL`, `comSincronia`).
- Montar o vídeo: **música ao fundo** logo abaixo do vídeo; prévia com som toca a música baixinha junto (`ctxPrevia`, `tocarMusicaPrevia`).

### Padrões visuais já combinados
- Bolinhas de cor (`.rp-cores`) encolhem para caber em celular estreito.
- Botões pequenos de ação (Copiar, Colar, Baixar, Trocar, Escolher): **um só estilo** (branco, borda fina, sombra; verde quando já copiado).
- Popups: botões do fim (**Fechar, Cancelar, Salvar, Confirmar**) **presos embaixo** (`fixarRodape`, `.folha-pe`).
- Toque: só efeito de apertar (`scale`), **sem cor creme** que fica marcada.
- Teclado só abre quando ela toca no campo (popups não focam campo sozinhos).

### Site (vitrine)
Capa com os 5 maiores descontos, faixa, atalhos de categoria (iguais às do app), Filtros, embaralha a cada hora com favoritos primeiro, selo de compra segura, botão de comprar preso embaixo na janela do produto.

---

## 6. Decisões dos dossiês anteriores
- Dossiê 1 (artifact `https://claude.ai/artifact/Tan2w7JHzv2QxDyw26N9WM`) e Dossiê 2 (`https://claude.ai/artifact/JjfB1xab7BBbCmugAVsego`): aplicados.
- **Recusados por ela**: S1 e S3 (ela troca modelo e cor na mão; manter o rodízio automático de cor), C2 (a escolha fica com ela), T1 (rodízio manual; fazer exclusão em massa e bolinhas de cliques coloridas), A2 (ela quer Salvar fixo e Cancelar quando algo foi editado). **T4 = depois.**

---

## 7. Pendências e ideias em aberto
1. **Mercado Livre nos Achados**: confirmar se as chaves `ML_APP_ID`/`ML_SECRET` estão no projeto migapromo. O app mostra um aviso acima dos Achados explicando o motivo quando o ML não traz nada — pedir para ela dizer o que o aviso mostra.
2. **Busca nas lojas (Achados)**: só a barra de cima (lupa do teclado busca nas lojas). **Shopee** funciona. **Mercado Livre não libera busca por palavra para apps de fora** (testado: /sites/MLB/search 403 com token do app e da conta; página de busca pede verificação de robô; /products/search traz itens errados). Não insistir. Caminho adotado: **Caixa de importação** (`paraCaixa`, `lerCaixa`, `abrirCaixa` no app.js; guarda em localStorage `miga_caixa`) recebe links do **Compartilhar** (share_target), do **Colar vários links** e da **extensão do Chrome** (`extensao-miga/` na raiz do repositório; abre `/app/#importar=<links>`). Links oficiais do Gerador de Links (`mercadolivre.com/sec/…`, `meli.la/…`) ficam como estão (`linkOficialML`); links comuns do ML ganham matt_word/matt_tool (`comCodigoML`). Pendente: ela conferir no Portal do Afiliado se as vendas com matt_word são atribuídas.
   **Colar vários links**: botão "Colar vários links de uma vez" na Minha lista (caixa de texto; usa `adicionarTexto`).
3. **Logo de abertura (splash) do app/site no Android**: ícones refeitos em alta (192/384/512/1024). Se continuar borrado, ela precisa **remover e instalar de novo** o atalho.
4. **Desempenho**: voltar para a Minha lista com ~300 produtos leva ~0,6 s (`renderFila`). Se ela reclamar de travada, otimizar.
5. Logo de Natal criado (perfil e post, com e sem "Feliz Natal") — arquivos ficaram no chat anterior; se precisar, refazer (quadro rosa "Miga", gorro de Papai Noel, azevinho, bolinha amarela %, fundo creme com neve).

---

## 8. Como testar (o que foi usado)
- Servidor local: `cd migapromo && python3 -m http.server 8799` (no mesmo comando do teste, porque o processo pode cair entre chamadas).
- Playwright (já instalado): abrir `http://localhost:8799/app/`, interceptar `**/firebase-config.js*` com `window.FIREBASE_CONFIG=null` (modo local, sem Firebase).
- Para simular o catálogo: registrar **primeiro** a rota genérica `**/api/**` e **depois** `**/api/catalogo*` (no Playwright a última registrada vence). Achados sem foto somem, então use imagem válida.
- Conferir: `node --check app/app.js`, telas a 360 px de largura (nada passando da borda), e prints das telas mexidas.

---

## 9. Últimos commits (mais recentes primeiro)
- Achados em Todas as lojas: Shopee e Mercado Livre intercalados
- Site: produto com várias categorias
- Selecionados: botão "Enviar para…" em cada aba
- Postar direto dos Achados e do Site sem pôr na Lista
- No site: "Pôr na Lista" para os selecionados
- Achados vão para o site sem entrar na Lista
- Filtro de loja à vista + "Ordenar:" com nome completo + aviso do ML
- Botões pequenos de ação padronizados
- Bolinhas de cor que cabem em qualquer celular
- Música na prévia e no seletor (um só motor de som)
- Sincronia labial em todos os prompts de vídeo
- Código do ML e "Ocultar postados" salvos na nuvem; links do site protegidos
- Popups com botões presos embaixo; toque sem cor creme; teclado só ao tocar
- Logo e ícones em alta qualidade
- Criação IA: vídeo sem produto, assunto editável, ícones novos

## Atualização (18/11/2026)
- **Preços automáticos:** `conferirPrecosSite` agora confere, ao abrir o app e a cada 30 min, TODOS os produtos da Minha lista e do Site sem conferência nas últimas 3 h (3 de cada vez). Datas guardadas em `localStorage.miga_precos_conf`.
- **Link direto do ML (`linkML`):** o link `/sec/` abre a página de afiliada (perfil MIGAPROMO), que no app do ML aparece vazia. O worker devolve `linkML` (permalink do anúncio, `/p/` ou `/up/`); o app guarda no item e no produto do site com `matt_word`/`matt_tool` (`linkDiretoML`). O botão "Comprar no Mercado Livre" do site usa `p.linkML` quando existe.
- **Postagens:** `linkPost(it)` usa o link direto (`linkML` + código) em WhatsApp, Telegram, Instagram, story e status; sem `linkML`, usa `it.link`.
- **Situação do anúncio (`statusML`):** o worker devolve active/paused/closed/under_review/inactive/sumiu. `aplicarConferencia`: encerrado (closed/inactive) sai do site; pausado/sumiu fica com `pausado: true` (o site esconde). Cache do worker agora é `produto2`; `fresco: true` ignora o cache. ML sem `linkML` é conferido de novo a cada 1 h. Site › selecionar › "Conferir na loja (preço e link)".
- **Shopee sem afiliado:** itens da extensão (já com nome e preço) não passam pelo worker, então dependem de `garantirAfiliados`. Agora ele continua sozinho (de 25 em 25) até trocar todos, limpa o texto automático e guarda os recusados em `shopeeFalhou`. Na Minha lista, o selo vermelho "Sem link de afiliado" (`semAfiliado`) mostra o que falta.
- **Conferência do afiliado:** `situacaoAfiliado` (ok / falta / outra). A tela do produto mostra o quadro `#ppAf` (verde, vermelho com "Trocar agora", ou bege nas outras lojas). `liberarAfiliado` roda antes de postar (`criarAPartirDaLista`, `postarProdutosNoWhats`, `postarRapido`, `iniciarCriar` com produto): tenta trocar e, se não der, pede confirmação ("Postar mesmo assim").
- **Bolinha de afiliado (`pontoAf`):** canto inferior direito dos cards da Minha lista, Achados e Site; verde = link de afiliado, vermelha = link comum (lojas sem conferência não mostram). O selo de texto "Sem link de afiliado" saiu. Link trocado à mão na tela do produto é afiliado sozinho (`afiliarLinkManual`).
- **Compartilhar do site com a foto do produto:** o botão Compartilhar do site usa `/p/ID`. O worker (`rotaLinkProduto`, rota em `_routes.json`) lê `vitrine/miga/produtos/ID` no Firestore e devolve o index.html com og:title, og:description e og:image do produto; depois troca o endereço para `/#p=ID` e abre o produto. Antes, o link `/#p=ID` mostrava a imagem geral do site no WhatsApp.
- **Compartilhar sem o compartilhar do celular** (navegador dentro do WhatsApp ou do Instagram): copia o link (a folha de opções foi tirada a pedido).
- **Bolinha de afiliado** agora fica no canto inferior direito da FOTO (dentro de `miniLoja`, 3º parâmetro ou `_ponto`). Botão Selecionar preto nas três abas (rosa quando é "Cancelar"). **Carrossel › Postar:** cada imagem com o texto alternativo e Copiar embaixo; a legenda é a última tela do trilho (`.ka-slide--leg`).
- **Limite do site:** `LIMITE_SITE = 500` (só aviso no app). O site desenha os cards com `content-visibility: auto`; testado com 500 produtos (cerca de 1,3 s).
- **Robô (Google Apps Script):** `robo-miga/` (Codigo.gs, appsscript.json, LEIA-robo.md). Roda a cada 30 min com a conta dona do Firebase (REST do Firestore, sem regras) e chama o worker com o cabeçalho `x-robo-chave` (segredo `ROBO_CHAVE` no Cloudflare, 24+ caracteres). Confere o Site e a Minha lista (6 h; ML sem `linkML`, 1 h), põe os links de afiliado, tira os encerrados, esconde os pausados, refaz os pacotes e manda e-mail de queda de preço (≥ QUEDA_MIN %). A memória fica em `espacos/miga/robo/estado`. Teste com Firestore de mentira: scratchpad `robo_teste.js`.
- **Criação IA › Escolha o produto:** barra de busca (`#peBuscaProd`) que filtra por nome, loja e categoria, sem acentos e com várias palavras.
- **Publicar vídeo › Som original do vídeo** (`V.somOriginal`: chave "Sem o som original" (`#vdSemSom`) embaixo da prévia e chave nos Ajustes do vídeo): desligado, o vídeo grava mudo e a música do app toca no volume cheio; a música liga sozinha (`semSomPedeMusica`).
- **Criação IA › Montar o vídeo:** chave "Sem o som original" (`#peSemSom`, `P.semSom`). Ligada, as duas montagens (WebCodecs e ffmpeg) usam só o áudio do app (`audioFechamento`, música em 0,6) e a prévia toca sem o som do vídeo; sem música escolhida, liga a primeira. A classe da chave é `chave-som` (`vd-som` já era o botão de som da prévia).
- **Extensão 1.7.0:** botão **Baixar vídeo** na barra (página de produto com vídeo): pega os `.mp4` das lojas (o `<video>` da página e os endereços no HTML; filtra `susercontent`, `mlstatic`, `mercadoli`) e baixa pelo `fundo.js` (service worker com `chrome.downloads`) em `Downloads/miga-videos/`. Vídeo em `blob:` (em pedaços) não dá para baixar.
- **Extensão 1.7.1:** baixa só o vídeo ABERTO (`videoAberto`: o `<video>` tocando ou o maior visível; senão o último `.mp4` das lojas em `performance`). Vídeo em `blob:`/HLS (Mercado Livre) não dá para baixar: avisa para usar a gravação de tela.
- **Extensão 1.8.0:** vídeo em pedaços (HLS) também baixa: `baixarPedacos` acha o último `.m3u8` em `performance`, escolhe a maior qualidade, baixa os segmentos e junta (fMP4: concatena; `.ts`: converte com `mux.min.js`, Apache-2.0). Com chave de criptografia (`EXT-X-KEY`), avisa que é protegido. Testado com HLS gerado pelo ffmpeg (ts e fmp4).
- **Montar o vídeo › Narração e trecho da música** (`blocoNarracao`): "Inserir áudio" (`P.narr` = {nome, dados, url, ini}), ouvir, tirar e "Narração começa em" (de 0,5 em 0,5 s); "Música começa em" de 0 a 30 s (`P.musIni`, `musicaRenderizada` renderiza a partir do ponto); a música abaixa enquanto a narração fala (no `audioFechamento`). "Copiar a fala" (vai na caixa de texto do AI Studio) e "Copiar o estilo" (prompt `narracao`, editável em Ajustes › Prompts, vai no botão Estilo; o modelo TTS lê tudo o que está na caixa). A prévia com som toca a mistura pronta.
- **Montar o vídeo › bloco "Som do vídeo"** (`.pe-audio`): música, "Música começa em" (`blocoTrecho`, logo abaixo da música), "Sem o som original", narração e "Narração entra em", e os botões de copiar.
- **Computador, logo desalinhado:** o `.topo` (sticky, com backdrop-filter) andava junto com a rolagem lateral quando algo passava da largura, e o menu fixo não. Agora `html, body { overflow-x: clip }`.
- **Arquivos:** a pasta foi tirada do app a pedido (o menu voltou a ter 3 itens). Ficou só o ícone `i-pasta` no sprite.
- **Extensão 1.8.1:** HLS com `EXT-X-BYTERANGE` (um arquivo só, em faixas) agora baixa o arquivo UMA vez (antes repetia o arquivo inteiro a cada pedaço). Em fMP4, `zerarTempo` faz o `tfdt` de cada trilha começar em 0 (antes o player mostrava ~13 h, o relógio de 33 bits do vídeo). Em `.ts`, junta tudo e converte de uma vez (um único flush). Testado com HLS de tempo inicial 47000 s nos três formatos: 8 s e 240 quadros.
- **Criação IA (fluxo novo, aplicado):** os passos dependem do tipo (`passosBase`): foto com produto = Escolher › Foto › Montar › Postar; vídeo com produto = Escolher › Foto › Vídeo › Montar › Postar; vídeo sem produto = Escolher › Vídeo › Montar › Postar. Todas as telas têm o cabeçalho "Passo X de Y" (`cabPasso`). Escolher tem 3 cartões (`data-pe-tipo-card`), o produto com busca e o formato. Foto (`peFoto`) junta o produto com a Miga: cenário e roupa, fundo, enquadramento, quantidade e pose; 1 baixar, 2 copiar o prompt (no vídeo, `promptFotoBase`), 3 anexar (`#peFotoArq`). Na foto com produto, anexar já vai para Montar. No vídeo, a foto vira `P.fotoBase` e o prompt do vídeo passa por `promptVideoDaFoto` ("Anime a foto anexada…"). Vídeo (`pePrompt`): duração (`duracaoChips`), fala editável (`P.falaEd`, usada em `falaPersonagem`) e copiar; 2 ou 3 cenas continuam na `telaCenasPrompt`.
- **Aviso de promoção:** `AVISO_PRECO` ("⚠️ _Preço e promoção podem mudar a qualquer momento._") entra nas mensagens do WhatsApp (`comAviso` dentro de `comConvite`, e no texto editado de `enviarProdutoNoWhats`) e no texto do Status (`textoStatus`). No story/status (arte 1080x1920), `avisoPrecoArte` desenha "Promoção pode mudar a qualquer momento." em H-222, na cor suave do tema (`C.antigo`, a mesma do "antes R$"), sem pílula.

## Atualização (23/11/2026) — carrossel com foto + aviso do story
- **Carrossel: foto na capa e no final** (`blocoFotoCarta`, `cartaComFoto`, `fotoNaCarta`, `lerFotoCarta`, `corBordaFoto`). `tela.foto = {src (JPEG dataURL até 1350 px), z, x, y, auto, fundo}`. O fundo pega a cor da borda da foto (ou uma cor do tema, `auto:false`). Foto "contida" (z=1) com bordas esfumadas; arrastar na prévia (pointer, `.ka2-arrasta`) e slider "Tamanho". Título no topo (900 96px) com cor automática: mede a luz atrás do texto (getImageData) → letra escura + destaque rosa, ou branca + destaque amarelo. Exporta esperando as fotos (`esperarFotosCarta`). `guardarCartas` tenta sem as fotos se faltar espaço.
- **Carrossel: bugs** — "Começar um carrossel novo" (tela Pronto) agora apaga o salvo; Montar zera a legenda antiga; Colar: aceita ```json, vírgula sobrando, aspas curvas dentro do texto; avisa se colou o pedido em vez da resposta ou a resposta do carrossel antigo.
- **Story**: o aviso "Promoção pode mudar…" fica logo abaixo do campo do link (`fimCampoLink`, guardado em `campoCupomLink`).
- **Publicar vídeo (vTema): mudar lugar/tamanho do título, preço/descrição, botão (Link na bio) e logo** — toque no item na prévia `#vdQuadro` e arraste. `quadroVideo` envolve `titulo/infos/pilula/marca` (originais `titulo0/infos0/pilula0/marca0`) com `comAj` (translate+scale) e grava as caixas em `V._bx`; estilos com desenho próprio (selo, story, polaroid, legenda, mínimo) usam `bloco()`/`blocoInfos()`. Ajustes em `V.aj` = {titulo|infos|botao: {dx,dy,s}, logo: {canto "se|sd|ie|id", s}} guardados por estilo em `localStorage miga_vd_aj_<tema>` (valem para os próximos vídeos). Seleção `V.sel = "aj:<k>"`, barra com A−/A+, cantos (logo), "Voltar ao padrão". A logo, ao soltar, vai para o canto mais perto.
- Vídeo: cada item pode ser **tirado** (`aj[k].off`: desenha invisível para manter o layout, sem caixa de toque; "Pôr de volta" na barra padrão via `foraAj`). A **logo não arrasta**: só escolhe o canto.
- Vídeo: **cor do botão Link na bio** (`aj.botao.cor`, paleta `CORES_BOTAO_VD`; "tema" = cor do estilo). **Música**: saiu a chave "Música no vídeo"; na folha Música há "Sem música" (`V.musica=false` → sem trilha nenhuma, nem na abertura/final); a chave "Sem o som original" não liga mais a música sozinha. **Final desligado**: a folga do fim da gravação desenhava `quadroFinal` (tela creme) mesmo com final off → agora segura o último quadro do vídeo. **Capa**: padrão "Igual ao vídeo" (`capaTipo "quadro"` = `quadroVideo` com o estilo); "Título grande" é a antiga.
- Vídeo: ao tocar no botão do link, dá para **escrever o texto** (`#edAjBotao` → `V.botao`) ou escolher "Link na bio / Link na legenda / Link nos comentários / Comenta EU QUERO". Se o texto tiver "legenda", `legendaVideo` troca o `AVISO_BIO` pelo link do produto (`linkPost`, com nome da loja).
- Vídeo: **guias como no Instagram** ao arrastar (itens e camadas): perto do meio (26 px em 1080) encaixa no centro e mostra linha azul (`V._guia {v,h}`, desenhada só na prévia). Botão **Centralizar** na barra (itens: ajusta `dx`; camadas: `x=540`).
- Título (folha `folhaTituloModelo`, `#estTitTxt`): limite 60 → 100 letras (com 60 o título com emojis travava e "não digitava"), contador `#estTitConta`. No vídeo, `quebrarPartesTitulo` quebra linhas compridas (até 5 linhas, 940 px).
- Título do vídeo usa a largura toda: quebra em 1000 px / escala do título (`escT` = `aj.titulo.s`), então ao diminuir (A−) cabem mais palavras por linha (até 7 linhas).
- Vídeo: **"Sumiu algo? Pôr de volta"** no topo da barra (`sumidosAj`: tirado, botão sem texto ou arrastado para fora da tela) + **Restaurar tudo** (`V.aj = {}` do estilo e botão volta a "Link na bio"). Corrigido: "Pronto" não fechava a edição do título/preço/botão/logo (o `data-ed-ok` ficava depois do `if (!cm) return`).
- Publicar vídeo (vTema) no padrão das outras telas (a usuária recusou esboços com blocos/abas: "não fuja do padrão"): etiqueta rosa `rt-etapa` "Vídeo · Reels e Story", botões Texto/Selo/Figurinha/Frases como quadrinhos brancos (`.vd-estudio .ed-add`, igual `.est-btn`), dica curta, botão de som com ícone SVG (sem emoji).
- Vídeo: logo no canto escolhido agora bem no cantinho (margem 6 px + folga do círculo de fundo, antes 50/60).
- Vídeo sem o final: `tM = duracaoMeio()` (sem folga de 0,9 s nem arredondar na batida) e folga final 0,12 s — antes ficava até ~1,5 s parado no último quadro ("travada no final"). Teste: vídeo de 4,0 s gravou 4,04 s.
- Carrossel foto: além de arrastar, barrinhas "Para os lados" e "Para cima ou para baixo" (`data-ka2-pos="i:x|y"`, -100..100 → `foto.x/y`); o arrastar atualiza as barrinhas ao soltar. (A usuária não conseguia arrastar no celular; no teste com toque simulado funcionou.)
- Publicar vídeo "ficou lento": gravação em tempo real agora desenha no máximo 30 quadros/s (telas 90/120 Hz desenhavam até 4x mais), prévia copiada a cada 3 quadros, quebra do título guardada (`V._linhasT`), canvas `alpha:false`. Nova opção em Ajustes "Qualidade do vídeo": Alta (1080x1920) / Rápido (720x1280), guardada em `miga_vd_qual`.
- Folha do produto: ícone do botão Postar (`.fi-principal svg`) sem o quadrado branco: fundo rosa-claro translúcido e ícone branco.
- Carrossel com foto: (1) fundo "cor da foto" agora estica a beirada da própria foto em cada lado (`estenderBordas`, com blur 14px) em vez de uma cor média — some a emenda de cor. (2) As barrinhas mexem o TEXTO, não a foto: `tela.tp = {x (-1..1, ±320px), y (0..1, até 1000px, limitado para caber), s (0,6..1,4)}`; a foto continua no arrastar + "Tamanho da foto".
- Carrossel com foto: cor da letra muda **ponto a ponto** onde o texto passa (máscara de luz do fundo: `(0,62 - luz)/0,12`; camada escura #1d1d1f/rosa com `destination-out`, camada clara branco/amarelo com `destination-in`). O botão amarelo não muda.
- Carrossel com foto: a cor da letra agora muda **por palavra inteira** (a pedido): cada palavra mede a luz atrás dela (`escuroEm`); se 40% ou mais estiver em parte escura → branco/amarelo, senão preto/rosa. Substituiu a máscara ponto a ponto.
- Shopee link curto (s.shopee.com.br) sem dados ("não achei o código do produto no link": a Shopee não deixa o servidor seguir o link curto): botão `#ppLongo` "Puxar pelo link comprido" no produto (aparece quando falta foto/nome/preço e não há código no link). Folha com Abrir → copiar endereço comprido → colar; chama `api("produto")` com o link comprido, preenche nome/preço/foto/extras e mantém o link de afiliado curto. `idsShopeeLink` reconhece -i.loja.item, /product/, /opaanlp/, shopid/itemid.
- **Shopee automático pelo robô:** ao adicionar um produto Shopee sem foto/preço e sem código no link, o app grava `espacos/miga/robo/pendentes {itens:{id:link}}` (`dados.pendenteShopee`) e marca `item.pendenteRobo`. O robô (`completarShopee`, gatilho a cada 5 min, 1 leitura por rodada) segue o link curto pelos servidores do Google (UrlFetchApp sem seguir redirecionamento), acha loja/item, chama `/api/produto` com `shopee.com.br/product/L/I` e faz patch no item da lista (nome, preço, foto, extras, `pendenteRobo:null`). Desiste depois de 6 tentativas. Ao abrir o produto, o app relê o item da nuvem (`listaLerItem` → `puxarDoRobo`). Precisa rodar `instalar()` de novo no Apps Script para criar o gatilho de 5 min.
- Shopee pelo robô na hora: o worker, quando não acha o código no link curto, pergunta ao robô publicado como **App da Web** (`idsPeloRobo`: `ROBO_URL?link=&chave=ROBO_CHAVE`; segredos no Cloudflare: `ROBO_URL` (termina em /exec) e `ROBO_CHAVE`). No robô: `doGet` (só links curtos da Shopee e com a chave), `testarShopee()` para conferir se o Google abre o link, e log de cada redirecionamento em `codigoShopee`.
- Robô: a rodada de 30 min também põe na fila rápida os itens Shopee da lista já sem foto/preço (link curto), até 20 por vez; os que falharam 6 vezes ficam em `desistiu` e não voltam.
- Mercado Livre pelo robô: quando o link curto (meli.la ou /sec/) não traz código MLB, o worker chama `cadeiaPeloRobo` (mesmo App da Web, `ROBO_URL`); o robô `seguirML` segue os redirecionamentos pelo Google e devolve `{cadeia, pista}` (MLB/MLBU/p/). `testarML()` testa com o 1º link curto do ML da lista. Lembrar: depois de mudar o Codigo.gs, atualizar a implantação do App da Web (Gerenciar implantações → editar → Nova versão).
- ML link comprido da barra (ex.: /p/MLB75875212?...wid=MLB7277407626) não puxava: provavelmente a API de itens/página bloqueada para o servidor. Agora, se faltar foto ou preço, o worker pede ao robô (`paginaPeloRobo` → robô `paginaML`: abre a página pelo Google e lê og:title, og:image, price/original_price) e mostra `diag` se ainda faltar. Robô: `testarPaginaML()`.
- PC: conteúdo passava da tela (o `zoom` 1.1/1.2 de telas grandes multiplicava largura e margem). Regras no fim do style.css dividem max-width/margin-left pelo zoom. SW: navegação e .js/.css com `cache: "no-cache"` (o PC ficava preso numa versão velha com "Arquivos").
- `_headers`: `/app/` também com `Cache-Control: no-cache` (o PC continuava com a versão antiga).
- **Cota do Firestore estourou** (429 RESOURCE_EXHAUSTED, grátis = 50 mil leituras/dia): o robô lia a lista + o site inteiros (~850 docs) a cada 30 min (~41 mil/dia). Agora `rodar` a cada 2 h (porRodada 200). A cota zera à meia-noite do Pacífico (~5h de Brasília).
- ML: link com /p/MLB… e wid=MLB… ia só pelo anúncio (idItem) e não tentava o catálogo; agora, se o anúncio não der foto e preço, completa pelo catálogo (/products). Robô `paginaML` registra para onde o ML redireciona (deu 302 no teste: o ML também barra o Google na página).
- PC com "Arquivos" e tela velha: suspeita de **migapromo.com (sem www) apontando para outro projeto/implantação** no Cloudflare; o celular e o robô usam www.migapromo.com.
- **Site com cópia no Cloudflare** (o site ficou vazio com a cota do Firestore estourada): rota `GET /api/vitrine` (worker `rotaVitrine`) lê `vitrine/miga` + pacotes pelo REST (chave do firebase-config.js), guarda cópia "fresca" 5 min e "reserva" 7 dias no Cache API; se o Firestore falhar, devolve a reserva. `POST /api/vitrine` (com login/robô) renova na hora: o app chama depois de gravar os pacotes e o robô no fim do `refazerPacotes`. O site (index.html `carregar`) tenta `/api/vitrine` primeiro e cai no Firestore direto se falhar.
- **App lê os produtos do site pelos pacotes** (`vitrineListar` → `GET api/vitrine`, cópia do Cloudflare; cai no getDocs se falhar ou se for a reserva). Pacotes marcam `imgCortada:true` quando a foto grande (data: >60 KB) fica de fora; `vitrineSalvar` busca a foto completa no Firestore antes de gravar um desses, para não apagar a foto. Economiza ~500 leituras por abertura do app.
- **Baixar vídeo do anúncio (teste):** link "Baixar vídeo do anúncio" no menu do produto (Shopee/ML) e no menu ⋮. `POST /api/video` procura .mp4/.m3u8/og:video na página (servidor) e, se não achar, no robô (`?tipo=video` → `videoDoProduto`: Shopee API v4 pdp/get_pc e item/get + página /product/L/I; ML página). `POST /api/videobaixar` repassa o mp4 só de hosts das lojas (`HOST_VIDEO_OK`). HLS (m3u8) ainda não: avisa para usar extensão/gravação. Robô: `testarVideo()`. Depende de as lojas não bloquearem.
- **Baixar mídia** (substitui "Baixar imagem"/"Baixar vídeo"): botão visível embaixo dos quadradinhos do produto (`data-fi="midia"`, `.fi-midia`) e no menu ⋮. Abre a folha com **Imagens** (todas as fotos do anúncio: ML pela API `imagensML`; Shopee pelo robô, campo `images` da API v4 → down-br.img.susercontent.com/file/<código>; sempre inclui a foto do produto) e **Vídeo** (mp4). Rota `POST /api/midia` (= /api/video, agora devolve `imagens`). Fotos: no celular abre o compartilhar; no PC baixa .zip.
- "Baixar mídia" também no menu dos **Achados** e do **No site**. Rodapé do app mostra a versão ("versão 474") para conferir se o celular está com a versão nova.
- **ERRO GRAVE corrigido (02/12):** desde 26/11 o `_worker.js` tinha `function valorFS` declarada 2 vezes (a da cópia do site repetia a do link /p/ID) → o módulo não carregava e o Cloudflare continuou servindo a última versão boa (v469) mesmo com "Sucesso" no upload. Nenhuma mudança de 26/11 a 02/12 estava no ar (cópia do site, pacotes no app, Baixar mídia…). Tirada a duplicada. **Sempre testar o worker como módulo antes de entregar:** `cp _worker.js /tmp/w.mjs && node -e "import('/tmp/w.mjs').then(m=>console.log(typeof m.default.fetch))"`. Conferir o que está no ar: `curl -s https://www.migapromo.com/app/sw.js | grep -o 'miga-promo-v[0-9]*'` (host liberado no ambiente).
- Extensão 1.9.0: "Baixar mídia" (fotos da galeria pela foto maior + bloco da galeria, tamanho grande -O no ML / sem _tn na Shopee; vídeo como antes), downloads pelo `chrome.downloads` ou, sem ele (celular/Lemur), pela própria página (blob) ou abrindo a foto. Teste no celular com o navegador Lemur.
- Extensão 1.10.0: no celular (`html.miga-celular`, até 700px ou toque até 1000px) a barra some e aparece a bolinha **Miga** (D1 aprovada): abre as opções em coluna com fundo escuro (usa os mesmos botões da barra), arrastável (posição em localStorage `miga_fab_pos`). PC sem mudança.
- Extensão 1.11.0: bolinha do celular = imagem da logo (`logo-miga.png`, web_accessible_resources); quadradinho de marcar só em cartões pequenos (não no link do próprio produto nem em blocos com h1/>8 imagens/altura >90% da tela) — evita "Página indisponível" da Shopee no celular.
- Extensão 1.12.0: bolinha redonda com o ícone redondo do app (favicon-redondo → logo-miga.png como fundo `--miga-logo`), número fora do corte; ícone "Marcar todos" redondo.
- Extensão 1.13.0: bolinha = círculo rosa com o "Miga" da logo (texto extraído do logo.png) + selinho amarelo % (`.miga-fab-pct`).

## v476 · Carrossel de vídeos + Minhas músicas
- **Carrossel de vídeos** (`wz.canal = "carvid"`, passos `cvMontar` → `cvAjustes` → `cvPronto`): entra pelo Início (`data-in="carvid"`) ou marcando 1 a 5 produtos (OPCOES_CRIAR `carvid`). Capa (foto) + até 5 vídeos + capa final, setinhas para a ordem, "Ligar a um produto" (vai para a legenda).
  - Ajustes: canto do selo (`edMarca`, 15% da largura, margem 1,8%), formato 4:5 / 1:1 / 9:16 (`FORMATOS_CV`), encaixe Preencher/Inteiro (fundo desfocado), manter som dos vídeos, música + "começa em". Preferências em `localStorage.miga_carvid`.
  - Montagem: `videoCvWC` (WebCodecs, igual à Criação IA, desvia para o ffmpeg se o vídeo vier girado) e plano B `videoCvFF` (ffmpeg.wasm). Som juntado por `execCv` (tenta: som+música → som → música → mudo). Fotos em `imagemCv` (JPEG).
  - Pronto: salvar todos, compartilhar (Web Share com vários arquivos) e legenda automática (`legendaCv`).
- **Minhas músicas**: "+ Música do meu celular" aparece em toda lista de músicas (`ganchoMinhas`, chamado no `folhaEst`). Arquivo guardado no IndexedDB `miga-musicas`, lista em `localStorage.miga_minhas`, chave `meu_<id>` em MUSICAS/NOMES_MUSICA/LISTA_MUSICAS. Botão "Ajustar" (começar em X s / apagar). Tocada por `tocarTrilhaMinha` (carregada em `carregarSons`).
- Teste local sem servidor: Playwright com `route` servindo os arquivos em https://miga.test e o CDN pelos pacotes do npm.

## v477 · 50 músicas instrumentais novas
- Arquivo **`app/musicas.js`** (carregado antes do app.js): `window.MIGA_MUSICAS` com 50 músicas (`nv_*`) em 7 grupos (`MIGA_MUSICAS_GRUPOS`): suspense, eletronica, forro, festa, natal, chique, atuais. Escrita por nota: `"E5:2"` (2 passinhos), `"-:4"` pausa; acordes `H("Am F C G")` um por compasso. `base:` reaproveita a batida de uma música antiga (só as `real: true`).
- Melodias famosas só de domínio público (clássicas, folclore, Natal). Nada de música protegida (o Instagram silencia).
- Motor (`tocarTrilhaReal`): compasso variável `np` (12 = valsa 3/4, 8), até 3 vozes de melodia (`ld`, `ld2`, `ld3`, cada uma com `vol`), pausas (-1), notas longas (`longo`), triângulo do forró (`tri`: x abafado, o aberto), volume por música (`ganho`). `acentosDe` completa as batidas em músicas sem bateria.
- Listas de música: abas por tipo (`abasMusicas`, `ABAS_MUS`, `grupoMus`), abre na aba da música escolhida.
- Teste: `val.js` (compassos/instrumentos) e render de cada música com `musicaRenderizada` (volume/silêncio).

## v478 — músicas com batida própria
- `musicas.js`: aba nova "Comemorar" (Poderosa, Rainha, Conquista, Diva, Mil seguidores, Brilha mulher, Rap de vitória). 13 músicas reprovadas trocadas por batidas atuais (Drill noturno, Trailer épico, Pisadinha, Forró house, São João eletrônico, Funk rave, Axé de trio, Reggaeton de festa, Joy to the World EDM, Deep house chique, Afro house elegante, Tropical house, Sertanejo pop). Ids antigos apontam para as novas via `MIGA_MUSICAS_ALIAS`.
- `MIGA_BATIDAS`: batida própria (2 compassos) para músicas que repetiam a mesma; vale para novas (procura `nv_` primeiro) e antigas.
- Motor (`tocarTrilhaReal`): padrões de bateria com mais de 1 compasso (`Q()`), `rolo` (subida de caixa no 8º compasso), `tm` (surdos/tons para axé). Percussão std (pandeiro/chocalho/conga) carrega quando a música usa `sh`/`tb`/`cg`.
- Leads de "caixinha" trocados: kalimba/marimba/onda quadrada → voz, piano, ep, serra, super.
- Pendente: área "Projetos" (esboço https://claude.ai/artifact/CFp92MRbY2hqT7tSqaznor) aguardando aprovação.

## v479 — Projetos e foto da Miga nos Seguidores
- Início › Projetos (`canal "projeto"`, passos pjLista/pjNovo/pjRoteiro/pjFotos/pjAjustar/pjPronto/pjVideo). IndexedDB `miga-projetos` (store `p`). Limite 10. Estado `rascunho` | `final`.
- Carrossel com a Miga: 1080×1350 (4:5), foto em cada tela (`lerFotoPj`, até 1700px), texto em Caixa / Faixa / No alto, cor da caixa (branco/rosa/creme/preto), altura do texto, enquadrar foto, selo. Cola o JSON da IA (mesmo formato `{legenda, telas}` via `lerRespostaCartas`). Botão "Prompt" por tela gera pedido de foto da Miga. Baixar (zip no PC, compartilhar no celular), copiar legenda.
- Projeto de vídeo: guarda o vídeo (Blob) + capa + legenda.
- Seguidores: escolhas Roupa/Fundo/Pose → `promptFotoSeg`; foto anexada (`miga_seg_foto` no localStorage) entra na tela 2 (tela cheia, texto embaixo) e no círculo do final. Música padrão "Mil seguidores".
- Projetos NÃO entram na Cópia de segurança (fotos e vídeos pesados).

## v480
- Música: grave `subGrave` (seno+oitava filtrado) no lugar de synbaixo/synbaixo2; instrumentos reais gerados do GeneralUser GS (npm `generaluser`, fluidsynth): violino, violao, guitarra, sax, cello em `sons/`. Remapeamento global (LD_REAL/AC_REAL) troca super/serra/quadrada/orgao/voz/coro/glock/kalimba/marimba/apito/poly/pad/synbrass.
- Seguidores com foto (`segComFoto`): a foto da Miga fica no vídeo inteiro, parte de baixo vira a cor do vídeo e recebe os textos; círculo do final = logo da Miga; selo no canto de cima. Prompt pede o terço de baixo livre.
- Usuária ainda NÃO aprovou as músicas ("batida de teclado eletrônico").
- v481: foto da Miga só na tela 1 dos Seguidores; telas 2-4 voltam a ser só texto.
- v482: Seguidores com foto: sem confete do app por cima da foto; o confete estoura só na 2ª tela.
- v483: Seguidores agradece também as compras (tela 2 e legenda).
- v484: Seguidores: prompt sem confete/bexigas; novo chip Efeito (Confete/Bexigas/Nenhum) feito pelo app, desviando do corpo dela na tela com foto.
- v485: Seguidores: chuva de confete que cai no fim da tela 1 e segue na 2; bexigas novas; foto inteira com desfoque embaixo feito pelo app; prompt com código hex da cor e sem espaço vazio; Minhas músicas primeiro (aba abre nelas).
- v486: Seguidores: confete volta a estourar de baixo pra cima na tela 1 (com foto, desvia só do rosto) e só cai o que estourou; bexigas sobem já na tela 1, pelos lados.
- v487: 50 músicas gravadas de verdade (Free Music Archive, CC BY/CC0) em app/musicas (40 s cada, -12 LUFS), lista em app/gravadas.js, créditos em musicas/CREDITOS.txt. Abas: Datas e campanhas, Comemoração, Moda, Eletrônicas, Antigas do app. Batidas antigas (house, trap…) tocam a gravada do mesmo estilo (TROCA). Crédito do autor vai sozinho no fim da legenda (creditoGravada). Festa Junina: não há forró livre, usei bluegrass com rabeca.
- v488: Gemini (v488 dele) só tinha mudado cores do confete e tirado o desvio do rosto; resto igual. Agora: músicas = só as 4 enviadas (app/musicas: elevate, dreams, waveofsummer da Bensound; oceancelebration da StockTune) + Adicionar música (IndexedDB) + Escolher trecho (escolherTrecho, janela 15 s, trecho das do app em localStorage miga_trechos). Batidas antigas e as 50 da v487 tocam a gravada mais parecida. Confete nas cores CORES_CONFETE; recorte da pessoa (fotoRecorte, flood fill do fundo liso) para o confete passar por trás e pela frente; paradinha: efeito em T_EFEITO_SEG=2.05, capa em 1.95; campo Meta (#chMeta → tx.cta2).

## v489
- Músicas: o app não traz mais nenhuma música. Só as que a pessoa adiciona (até 15), salvas no aparelho (IndexedDB "miga-musicas"), com navigator.storage.persist(). Saíram app/musicas/ e gravadas.js.
- "+ Adicionar música" aparece mesmo com a lista vazia (cada folha de música tem `data-at` com o atributo de escolha). Chaves antigas (gr_*, das versões anteriores) tocam a primeira música da pessoa, ou ficam sem música (`remapearAntigas`).
- Seguidores: a pessoa é achada sozinha em qualquer foto (MediaPipe Selfie Segmentation via jsdelivr, `prepararRecorte`, guarda em im.__mp). `fotoRecorte` junta com o recorte do fundo liso: onde o MediaPipe tem certeza que é gente, fica (vestido da cor do fundo não some). Antes de gravar, espera o reconhecimento (até 20 s). Sem internet: só o fundo liso, como antes.

## v490
- Campos "Outro número" e "Meta" com a mesma cor: autocomplete="off" e CSS que tira o azul do preenchimento automático do Chrome.
- Contagem dos seguidores fluida: cada algarismo numa casa de largura fixa (o número não pula de lado) e contagem com freio suave (`contaSuave`).
- Começo limpo uma vez (marca "miga_limpo_490"): apaga músicas salvas (IndexedDB + miga_minhas + miga_trechos) e a foto antiga. O Seguidores sempre abre sem foto (a foto não fica mais guardada; rascunhos de projeto continuam guardando).

## v491
- Tela do Seguidores reorganizada (esboço aprovado): prévia pequena ao lado de "Ver com música" e "Editar textos"; cartões numerados 1 Número (chips + Outro número e Meta lado a lado), 2 Cor e efeito (bolinhas de cor com nome, barrinha, efeito), 3 Música, 4 Foto da Miga (Roupa/Fundo/Pose em linhas que abrem a lista `escolherOpcao`, Copiar prompt + Anexar foto lado a lado), Legenda (Copiar/Salvar) e "Criar o vídeo" no fim. Classes `.sg-*`. A tela do "Corre pros Stories" não mudou.

## v492
- Seguidores: tirado o espaço vazio embaixo de "Criar o vídeo" (#wzCorpo tinha padding-bottom 150px para rodapé fixo; agora 8px quando tem `.sg-rodape`).
- "Reels pronto" do Seguidores no padrão das outras telas prontas: vídeo `rr-pronto`, legenda `rr-leg`, botões `rp-adesivo` de dois em dois (Copiar legenda/Baixar vídeo, Baixar capa/Copiar texto alternativo), "Mudar e regravar" e rodapé `rp-rod2` com "Postar no Instagram" + link "Voltar para a lista".

## v493
- Telas prontas (pr-rodape) sem espaço vazio embaixo de "Postar no Instagram" no celular (#wzCorpo padding 14px).
- Músicas: sem limite (só 30 MB por arquivo e o espaço do aparelho). Adicionar não abre mais o Trecho sozinho: a música começa do início e quem quiser toca em "Trecho".
- Esboço do Corre pros Stories no padrão do Seguidores enviado (aguardando aprovação).

## v494
- Corre pros Stories (chInicio) no padrão do Seguidores: prévia pequena + "Ver com música", cartões 1 Assunto (linha que abre a lista + campo livre), 2 Cor e formato (bolinhas, barrinha, Vídeo/Imagem), 3 Música (só vídeo), 4 Textos com IA (Copiar pedido/Colar resposta), "Montar o vídeo" no fim. Revisar: cenas e música em cartões `.sg-card`. Prévia anima no chInicio (loopChamada aceita chInicio) e na imagem desenha a caixinha.
- Carrossel (cartas): toda tela pode ter foto OU vídeo ("Pôr foto ou vídeo nesta tela"). Vídeo: guardado no IndexedDB "miga-carrossel-videos" (id em foto.vid), prévia usa um quadro do vídeo com selo "Vídeo N s". Ao baixar/postar/zip, `arquivosCarrossel` grava cada tela com vídeo (até 60 s, com o som do vídeo, texto por cima, 1080×1080) via MediaRecorder; as outras viram JPG. Gravações ficam em cache (`gravadosKa`) enquanto nada muda.

## v495
- Sem espaço sobrando no fim das telas de criação no celular: #wzCorpo padding-bottom 150px → 14px para todas (o espaço do botão fixo e do menu já fica no .conteudo, fora do cartão). Regra do usuário: não deixar espaço vazio no fim das telas.

## v496
- Projetos virou só o lugar dos trabalhos salvos: sem "+ Novo projeto". Botão "Salvar em Projetos" (`data-salvar-proj`, ícone pasta) no Carrossel (Revisar e Postar), Seguidores (editar e pronto) e Corre pros Stories (início, revisar e pronto). Pede o nome (folhaEst), guarda {tipo:"fluxo", canal, passo, estado, capa (miniatura), dados (estado do fluxo), video (blob do vídeo pronto)} no IndexedDB "miga-projetos" (limite 10). Salvar de novo na mesma sessão atualiza o mesmo (wz.projId).
- Abrir um projeto "fluxo" volta para a tela onde foi feito (abrirProjetoFluxo). Projetos antigos (carrossel/vídeo do jeito velho) continuam abrindo como antes.

## v497
- "Salvar em Projetos" também no Reels (rModelo e pronto), no Carrossel de preços (kCarrossel e kPronto) e no Vídeo (estúdio vTema e vPronto). Guarda uma cópia do `wz` inteiro (`copiaSalvavel`: tira funções, elementos, ImageBitmap, links blob:, mantém Blobs como o vídeo escolhido e o vídeo pronto); ao abrir, `religarArquivos` refaz os links. Cartão mostra o rótulo (Reels / Carrossel de preços / Vídeo).
- Obs. de teste: o estúdio de Vídeo (vTema) trava o Chromium de teste sem vídeo de verdade também na versão anterior (não é do celular).

## v498
- Carrossel: campo "Já tenho o roteiro?" (kaRoteiro, salvo em miga_carrossel.roteiro). Com roteiro, o pedido da IA segue as telas do roteiro.
- Escolha do "Fundo das fotos da personagem" (FUNDOS_IMG, K.fundoImg, padrão creme #FBF1E4).
- O pedido da IA agora pede por tela: "imagem" (cena da Miga) e "lugar_texto" (cima/esquerda). lerRespostaCartas guarda t.cena e t.lugar.
- Revisar: cartão "Imagem da personagem" (copiar prompt / ver prompt) feito por promptImagemCarta (quadrada 1:1, código da cor, espaço livre, sem letras).
- Ao montar, TP_LUGAR põe o texto no lugar certo quando a foto entra (esquerda: x -0.84, y 0.32, s 0.55; cima: s 0.82).

## v499
- Telas com foto se arrumam sozinhas (layoutAutoKa): o texto ocupa o espaço livre (cima ou esquerda), escolhe o tamanho para caber sem deixar palavra curta sozinha na linha, e a foto desce/encolhe ou vai para a direita quando precisa (areaFotoKa acha onde a pessoa começa na foto de fundo liso).
- Mexer nas barrinhas do texto (tpMexeu) ou arrastar/zoom da foto (foto.mexeu, soltarFotoAuto) sai do automático começando de onde estava.
- TP_LUGAR removido.

## v500
- Carrossel: a foto fica sempre original (sem zoom e sem corte); só o texto se adapta ao espaço livre (layoutAutoKa não mexe mais na foto).
- Selo amarelo (seloCarta): texto centrado pela altura real das letras e emoji com contorno escuro para não sumir no amarelo. Usado nas telas com e sem foto.

## v501
- Pedido da IA do carrossel: última tela e legenda focadas em vender (links na bio e no canal), sem pedir comentário/seguidor.

## v502
- Resposta da IA do carrossel pode trazer "alt" (texto alternativo) por tela; o pedido já pede.

## v503
- Arrastar/zoom da foto congela o texto como estava (tela.autoFixo); barrinhas guardam a largura da quebra (tp.w).
- Botão "Redefinir esta tela" (data-ka2-redef, redefinirTelaKa): foto e texto voltam para o automático.

## v504
- Botão Redefinir só com o texto (sem seta).

## v505
- Texto acha o espaço vazio sozinho (layoutAutoKa): testa em cima, esquerda e direita e escolhe onde cabe maior (lugar_texto da IA só dá preferência). areaFotoKa guarda o contorno da pessoa (topRow/leftCol/rightCol) e a cor do fundo é a mais comum nas bordas.
- lugar_texto aceita "direita".

## v506
- Tela com foto: "Mover: Foto | Texto" (K.mover, padrão texto). Com Texto, arrastar na prévia move o texto (tp.x/tp.y, começa do automático). Saíram as barrinhas "Para os lados/Para baixo"; ficam Tamanho do texto e Tamanho da foto.

## v507
- Botões brancos com ícone (ex.: Salvar em Projetos) em linha e com contorno, também no modo escuro automático do celular.

## v508
- Trabalho que já está em Projetos (wz.projId): o botão vira "Salvar" (rotuloSalvarProj + MutationObserver no #wzCorpo) e salva por cima sem pedir o nome.

## v509 — Quem não te segue
- Novo canal `naosegue` (Início → Mais → "Quem não te segue"). Lê o export oficial do Instagram (.zip ou followers/following .json/.html soltos), tudo local no aparelho (localStorage `miga_naosegue`).
- Lista quem você segue e não te segue de volta: Abrir (abre o perfil), Feito, Manter. Limite seguro de 80 por dia com contador.
- Sem automação: o usuário deixa de seguir manualmente no Instagram. Export não traz foto, então só aparece o @.

## v510 — Favoritar vários
- Em Produtos (Minha lista e No site): Selecionar → "Enviar para…" → "Favoritos (topo do site)". Se todos os marcados já são favoritos, vira "Tirar dos favoritos". Marca na lista e no site (pacotes refeitos sozinhos).

## v511 — Favoritos no topo de verdade + ícone Projetos
- Campo novo `favEm` (quando favoritou). Site: favoritos ordenados pelo mais recente (antes embaralhava entre os 81 favoritos). Em vários, o 1º marcado fica em 1º.
- `produtoSite` mantém o favorito do site; `sincronizarVitrine` também compara `fav` (corrige estrela da lista que não estava no site).
- Ícone `i-pasta` estava com stroke=currentColor no symbol (ficava preto): tirado.

## v512 — Vídeo do story em celulares Samsung (S25 Ultra)
- `formatoGravacao` agora usa o formato TESTADO de verdade no aparelho (`testarFormatoVideo`: grava 0,9 s escondido 4 s depois de abrir; guarda em localStorage `miga_formato_video` por userAgent).
- `gravarArteMovimento`: vídeo < 20 KB = vazio → marca o formato como ruim (`formatoFalhou`) e grava de novo sozinho com outro.
- Ainda sem confirmação no aparelho dela: pedir o que aparece na tela se continuar.
