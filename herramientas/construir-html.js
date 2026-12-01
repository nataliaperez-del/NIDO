/**
 * Construye `nido.html`: el juego completo en un solo archivo que se abre con doble clic (sin servidor).
 *
 *   npm run html        →  nido.html
 *
 * Une el CSS y el JavaScript dentro de la página y convierte las imágenes y los audios (música y narración) en datos incrustados,
 * de modo que el archivo suena aunque se envíe solo. Pesa por eso unos 38 MB; los audios van en `<script type="text/plain">`
 * y solo se decodifican cuando hacen falta. Con `--sin-audio` se genera una versión ligera (2 MB) que busca los audios junto al
 * archivo, en `assets/audio/…` o en `src/assets/audio/…`.
 * Requiere `npm install` en la raíz (usa esbuild para unir el JavaScript).
 *
 * @module herramientas/construir-html
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(raiz, 'src');
const salida = path.join(raiz, 'nido.html');

const TIPOS = { '.webp': 'image/webp', '.png': 'image/png' };
/** @type {Map<string, string>} ruta relativa a src → data URI */
const cacheDeImagenes = new Map();

/** Imagen de `src/` como data URI (la misma imagen se lee una sola vez). @param {string} rel @returns {string | null} */
function incrustar(rel) {
  if (cacheDeImagenes.has(rel)) return cacheDeImagenes.get(rel) ?? null;
  const archivo = path.join(src, rel);
  const tipo = TIPOS[path.extname(rel).toLowerCase()];
  if (!tipo || !fs.existsSync(archivo)) return null;
  const uri = `data:${tipo};base64,${fs.readFileSync(archivo).toString('base64')}`;
  cacheDeImagenes.set(rel, uri);
  return uri;
}

/** Cambia las rutas `assets/<imagen>` de un texto por su data URI (los audios, que están en `assets/audio/`, no se tocan). */
const conImagenes = (texto) => texto.replace(/assets\/[\w.-]+\.(?:webp|png)/g, (ruta) => incrustar(ruta) ?? ruta);

let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');

// 1 · CSS dentro de la página (las imágenes de los estilos también se incrustan)
html = html.replace(/<link rel="stylesheet" href="(css\/[\w.-]+\.css)">\s*/g, (_, rel) => {
  const css = fs.readFileSync(path.join(src, rel), 'utf8').replace(/url\((['"]?)(?:\.\.\/)?(assets\/[\w.-]+\.(?:webp|png))\1\)/g, (m, c, ruta) => `url(${incrustar(ruta) ?? ruta})`);
  return `<style>\n${css}\n</style>\n`;
});

// 2 · JavaScript unido en un solo bloque
const resultado = await build({ entryPoints: [path.join(src, 'js', 'main.js')], bundle: true, format: 'iife', minify: true, target: 'es2020', write: false, logLevel: 'silent' });
const codigo = conImagenes(resultado.outputFiles[0].text).replace(/<\/script/gi, '<\\/script');
html = html.replace('<script type="module" src="js/main.js"></script>', () => `<script>\n${codigo}\n</script>`);

// 3 · Imágenes de la página y fuera lo que solo sirve con servidor (el manifiesto de la PWA)
html = conImagenes(html).replace(/<link rel="manifest"[^>]*>\s*/, '');

// 4 · Audios incrustados (música y narración), uno por bloque
let audios = 0;
if (!process.argv.includes('--sin-audio')) {
  const bloques = [];
  for (const [carpeta, extension] of [['musica', '.mp3'], ['narrador', '.ogg']]) {
    const dir = path.join(src, 'assets', 'audio', carpeta);
    for (const archivo of fs.readdirSync(dir).filter((f) => f.endsWith(extension)).sort()) {
      bloques.push(`<script type="text/plain" data-audio="${carpeta}/${archivo}">${fs.readFileSync(path.join(dir, archivo)).toString('base64')}</script>`);
      audios += 1;
    }
  }
  html = html.replace('</body>', () => `${bloques.join('\n')}\n</body>`);
}

fs.writeFileSync(salida, html);
console.log(`nido.html — ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB, ${cacheDeImagenes.size} imágenes y ${audios} audios incrustados`);
