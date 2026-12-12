// Gera dist/cordia.html: o app inteiro num arquivo só, que abre direto no navegador.
// Uso: npm run arquivo
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const raiz = new URL('..', import.meta.url);
const js = await build({
  entryPoints: [new URL('js/app.js', raiz).pathname],
  bundle: true, format: 'iife', minify: true, write: false, target: 'es2019',
});
const css = await readFile(new URL('css/app.css', raiz), 'utf8');
let html = await readFile(new URL('index.html', raiz), 'utf8');
const codigo = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
html = html
  .replace('<link rel="stylesheet" href="css/app.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="js/app.js"></script>', () => `<script>${codigo}</script>`);
await mkdir(new URL('dist/', raiz), { recursive: true });
await writeFile(new URL('dist/cordia.html', raiz), html);
console.log('dist/cordia.html', (html.length / 1024).toFixed(0), 'KB');
