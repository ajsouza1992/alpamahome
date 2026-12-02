# Extensão Miga Promo para o Chrome (computador)

## Como instalar (uma vez só)
1. Descompacte o arquivo `extensao-miga.zip` numa pasta do computador (por exemplo, em Documentos).
2. No Chrome, abra o endereço `chrome://extensions`.
3. Ligue **Modo do desenvolvedor** (canto de cima, à direita).
4. Clique em **Carregar sem compactação** e escolha a pasta `extensao-miga`.
5. Pronto: a extensão "Miga Promo · Achadinhos" aparece na lista. Fixe o ícone na barra se quiser.

Também funciona no Microsoft Edge (`edge://extensions`, mesmo caminho).

## Como usar
1. Entre no site do Mercado Livre (ou da Shopee) e busque, por exemplo, "calça jeans".
2. Em cada produto aparece o botão **+ Miga**. Toque nos que você quer (ficam rosa: "Na Miga").
   - Pode rolar, trocar de página e buscar outras coisas: os marcados continuam guardados.
   - "Marcar todos da página" marca todos de uma vez.
   - Dentro da página de um produto, use "+ Este produto".
3. Toque em **Enviar N para a Miga** na barra de baixo.
4. O app abre com todos na **Caixa de importação**: confira, marque e toque em **Adicionar à Minha lista**.
   O seu código de afiliado entra sozinho.

## Como ela é feita
- `manifest.json`: diz ao Chrome o nome, o ícone e em quais sites a extensão funciona (Mercado Livre e Shopee).
- `content.js`: põe o botão "+ Miga" nos produtos, guarda os marcados e, ao enviar, abre o app com os links.
- `content.css`: o visual do botão e da barra (cores da Miga).
- A extensão não lê nada por conta própria nem manda dados para outro lugar: só abre o app da Miga com os links que você marcou.

Se o app mudar de endereço, troque a linha `const APP = "https://www.migapromo.com/app/";` no `content.js`.

## Baixar o vídeo do anúncio (versão 1.8.1)

1. Abra a página do produto na **Shopee** ou no **Mercado Livre**.
2. Se o anúncio tiver vídeo, aparece o botão **Baixar vídeo** na barra da Miga, embaixo.
3. **Dê o play no vídeo do produto** e clique em **Baixar vídeo** enquanto ele toca. Baixa só esse vídeo, na pasta **Downloads → miga-videos**, com o nome do produto.
4. No **Mercado Livre**, o vídeo vem em pedacinhos. Dê o play, espere uns segundos tocando e clique em **Baixar vídeo**: a extensão baixa os pedaços e junta tudo num MP4 (a barra mostra a porcentagem). Se a loja proteger o vídeo, aparece um aviso: aí use a gravação de tela ou peça o vídeo ao vendedor.

A extensão usa a biblioteca **mux.js** (licença Apache-2.0, arquivo `mux.min.js`) para transformar os pedaços em MP4.

Depois, no app da Miga, em **Publicar vídeo**: escolha o vídeo, ligue **Sem o som original**, escolha a música e coloque o preço.

**Ao atualizar para esta versão:** em `chrome://extensions`, clique em **Atualizar** (ou remova e carregue de novo a pasta). O Chrome vai pedir a permissão **"Gerenciar seus downloads"**: é ela que deixa a extensão salvar o vídeo.


## Versão 1.9 · Baixar mídia (fotos + vídeo) e uso no celular (Lemur)
- Na página de um produto, a barra da Miga tem **Baixar mídia**: escolha **Fotos do anúncio** (todas as fotos da galeria, em tamanho grande) ou **Vídeo do anúncio** (dê o play antes).
- **No celular (Android):** use o navegador **Lemur**, que aceita extensões do Chrome:
  1. Baixe o arquivo **extensao-miga.zip** no celular.
  2. No Lemur, abra o menu (⋮ ou ☰) → **Extensões** (ou "Gerenciar extensões").
  3. Ligue o **Modo do desenvolvedor**.
  4. Toque em **+** / **Carregar** e escolha o **extensao-miga.zip**.
  5. Abra um produto do Mercado Livre ou da Shopee no Lemur: a barra da Miga aparece embaixo.
- Se o navegador não tiver gerenciador de downloads, a própria página baixa; se nem assim der, a foto abre numa aba nova (segure o dedo e "Salvar imagem").

## Versão 1.10 · Celular com a bolinha Miga
- No celular (tela pequena), a barra vira uma **bolinha rosa "Miga"** no canto, com o número de marcados.
- Toque nela: as opções sobem em coluna (Este produto, Baixar mídia, Marcar todos, Desfazer, Limpar, Enviar). Toque fora ou no ✕ para fechar.
- Segure e arraste a bolinha para mudar de lugar (ela lembra o lugar).
- No PC continua a barra de baixo, como antes.

## Versão 1.11
- A bolinha do celular agora é a **logo da Miga** (com o selinho amarelo de %).
- Correção: na Shopee pelo celular, a página do produto podia virar "Página indisponível". A extensão não coloca mais o quadradinho em blocos grandes da página (só nos cartões de produto).

## Versão 1.12
- Bolinha do celular redonda com a logo da Miga (igual ao ícone redondo do app).
- Ícone de "Marcar todos" redondo, igual ao quadradinho de marcar dos produtos e ao Selecionar do app.

## Versão 1.13
- Bolinha do celular: só o "Miga" rosa, redondo, com o selinho amarelo de % (sem o fundo creme).
