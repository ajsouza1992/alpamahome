# Cordia — aprenda violão

PWA para aprender violão: você cola a cifra (texto do Cifra Club) e os acordes sobem
pela tela no estilo Guitar Hero, com a posição de cada dedo e as cordas com as cores
dos limpadores do seu violão. Sem backend, tudo no navegador. Endereço: `alpama.app/cordia/`.

## Cores das cordas

| Corda | Nota | Cor |
|---|---|---|
| 6ª (mais grossa) | Mi grave / E | Amarelo |
| 5ª | Lá / A | Vermelho |
| 4ª | Ré / D | Preto (cinza-escuro com borda clara no tema escuro) |
| 3ª | Sol / G | Verde |
| 2ª | Si / B | Roxo |
| 1ª (mais fina) | Mi agudo / E | Cinza |

## Módulos

| Arquivo | Para que serve |
|---|---|
| `js/cordas.js` | As 6 cordas, nomes ("Lá / A") e cores nos temas claro/escuro |
| `js/teoria.js` | Leitura de nomes de acordes (G/B, F7M, D4, C7(9)…), notas, nome em português |
| `js/acordes.js` | Banco de acordes de iniciante + gerador de pestana para qualquer tom + versões fáceis |
| `js/diagrama.js` | Diagrama da mão esquerda em SVG e instruções em texto |
| `js/cifra.js` | Parser da cifra (linhas de acordes, seções, repetições, ignora tablatura) + música de teste |
| `js/transposicao.js` | Transpor (±semitons) e Simplificar (F7M → F, G/B → G, Bm7 → Bm) |
| `js/link.js` | Reconhece link do Cifra Club (só lê o endereço, não baixa a página) |
| `js/painel-acorde.js` | Painel do acorde (diagrama, mão direita, instruções) usado nas abas |
| `js/tela-musica.js`, `js/tela-acordes.js`, `js/app.js` | Abas Música e Acordes, tema |
| `tests/` | Testes (`node --test`) |

## Rodar e testar

```bash
cd cordia
npm test        # testes unitários (Node 20+, sem instalar nada)
npm start       # servidor local em http://localhost:8080
```

No celular (mesma rede Wi-Fi do computador): abra `http://IP-DO-COMPUTADOR:8080`.
O IP aparece em `ipconfig` (Windows) ou `ifconfig`/`ip addr` (Mac/Linux).

Os testes do banco conferem nota por nota se cada posição forma o acorde certo
(só notas do acorde, com raiz, terça e sétima) e se a digitação é possível
(um dedo por casa, mão sem cruzar, abertura de até 4 casas, pestana coerente).

## Etapas

1. ✅ Banco de acordes + diagrama da mão esquerda
2. ✅ Parser da cifra + simplificar + transpor (com testes)
3. Pista Guitar Hero com as cores das cordas
4. Metrônomo, BPM, batida e modo treino
5. Salvar músicas, PWA offline e acabamento visual

## Link do Cifra Club

O Cifra Club bloqueia leitura automática da página (responde "Access Denied" para
servidores), então o Cordia não baixa nada. Ao colar o link, ele preenche o nome da
música e mostra "Abrir no Cifra Club"; lá você copia a cifra (Selecionar tudo → Copiar)
e toca em "Colar a cifra". Menus e rodapé copiados junto são ignorados pelo parser.
