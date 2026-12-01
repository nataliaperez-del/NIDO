/**
 * Audios de la narración de EL JEFE (src/assets/audio/narrador/): voz grabada en Ogg, un archivo por escena y versión, con el nombre que
 * busca el juego, de duración acorde con el texto, y descrito en el guion.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESCENAS, MOMENTOS, audiosDelNarrador, idDeAudio } from '../../src/js/datos/caso.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CARPETA = path.join(RAIZ, 'src/assets/audio/narrador');
const audios = audiosDelNarrador();

/** Lee un archivo Ogg Vorbis (la voz grabada) y devuelve su duración y su tamaño. */
function leerOgg(ruta) {
  const b = fs.readFileSync(ruta);
  assert.equal(b.toString('ascii', 0, 4), 'OggS', 'no es un archivo Ogg');
  assert.equal(b.toString('ascii', 29, 35), 'vorbis', 'no es Ogg Vorbis');
  const frecuencia = b.readUInt32LE(40);
  const ultima = b.lastIndexOf('OggS');                      // la última página trae la posición final en muestras
  const muestras = Number(b.readBigUInt64LE(ultima + 6));
  return { segundos: muestras / frecuencia, bytes: b.length };
}

test('Hay un audio por escena y versión: consecuencias (2) y estado (6, de 0 a 5 frentes), y los ids son únicos', () => {
  assert.equal(new Set(audios.map((a) => a.id)).size, audios.length);
  assert.equal(audios.filter((a) => a.escena === 'consecuencias').length, 2);
  assert.equal(audios.filter((a) => a.escena === 'estado').length, MOMENTOS.length + 1);
  assert.equal(new Set(audios.map((a) => a.escena)).size, ESCENAS.length, 'todas las escenas tienen audio');
  for (const a of audios) assert.match(a.id, /^narrador-\d{2}-[a-z]+(-[a-z0-9-]+)?$/);
});

test('El juego encuentra el audio de lo que se ve: idDeAudio devuelve un id que existe, para cada escena y versión', () => {
  const ids = new Set(audios.map((a) => a.id));
  for (const e of ESCENAS) {
    if (e.id === 'consecuencias') for (const modo of ['sin', 'con']) assert.ok(ids.has(idDeAudio(e.id, { modo })), `${e.id}/${modo}`);
    else if (e.id === 'estado') for (let n = 0; n <= 5; n += 1) assert.ok(ids.has(idDeAudio(e.id, { cubiertos: n })), `estado/${n}`);
    else assert.ok(ids.has(idDeAudio(e.id)), e.id);
  }
  assert.equal(idDeAudio('no-existe'), null);
  assert.equal(idDeAudio('estado', { cubiertos: 99 }), 'narrador-06-estado-5-frentes', 'se limita a 5');
});

test('El audio de «estado» solo lee el mensaje de EL JEFE (la lista de frentes se ve en pantalla)', () => {
  for (const a of audios.filter((x) => x.escena === 'estado')) assert.equal(a.partes.length, 1, a.id);
});

test('Cada audio tiene su archivo de voz (.ogg) válido y de una duración acorde con su texto', () => {
  for (const a of audios) {
    const ruta = path.join(CARPETA, `${a.id}.ogg`);
    assert.ok(fs.existsSync(ruta), `falta ${a.id}.ogg`);
    const o = leerOgg(ruta);
    const palabras = a.partes.join(' ').split(/\s+/).length;
    assert.ok(o.bytes > 20000, `${a.id}: el archivo está casi vacío`);
    // entre 1 y 6 palabras por segundo cubre desde una lectura muy pausada hasta una muy rápida
    assert.ok(o.segundos > palabras / 6 && o.segundos < palabras / 1, `${a.id}: dura ${o.segundos.toFixed(1)} s para ${palabras} palabras`);
  }
});

test('No sobran archivos en la carpeta de narración', () => {
  assert.deepEqual(fs.readdirSync(CARPETA).sort(), audios.map((a) => `${a.id}.ogg`).sort());
});

test('El guion describe cada audio con su nombre de archivo', () => {
  const guion = fs.readFileSync(path.join(RAIZ, 'docs/GUION_NARRADOR.md'), 'utf8');
  for (const a of audios) {
    assert.ok(guion.includes(`${a.id}.ogg`), `el guion no menciona ${a.id}`);
    for (const parte of a.partes) assert.ok(guion.includes(parte), `el guion no trae el texto de ${a.id}`);
  }
});
