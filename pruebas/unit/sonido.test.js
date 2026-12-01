/**
 * Sonido: coherencia entre quien pide un sonido (`sonar('x')` en la interfaz), el catálogo que lo define
 * (`datos/sonidos.js`) y los archivos de audio etiquetados de `assets/audio/audio_animaciones_botones/`. (Sonar de verdad requiere un navegador.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SONIDOS, SONIDO_POR_ID, duracionDe } from '../../src/js/datos/sonidos.js';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src');
const AUDIO = path.join(SRC, 'assets/audio/audio_animaciones_botones');
const archivos = (carpeta) => fs.readdirSync(path.join(SRC, 'js', carpeta)).filter((f) => f.endsWith('.js')).map((f) => path.join(SRC, 'js', carpeta, f));

/** Nombres de sonido pedidos en el código de la interfaz: sonar('x'), sonar(a ? 'x' : 'y') y sonar(`senal-${tipo}`). */
function pedidos() {
  const nombres = new Set();
  for (const archivo of [...archivos('ui'), ...archivos('ui/chat')]) {
    if (archivo.endsWith('sonido.js')) continue;
    const codigo = fs.readFileSync(archivo, 'utf8');
    for (const llamada of codigo.matchAll(/sonar\(([^;\n]*)\)/g)) {
      for (const m of llamada[1].matchAll(/'([\w-]+)'/g)) nombres.add(m[1]);
    }
    if (codigo.includes('sonar(`senal-${tipo}`)')) ['gotas', 'rayo', 'bruma', 'espuma', 'ondas'].forEach((t) => nombres.add(`senal-${t}`));
  }
  return nombres;
}

/** Lee un WAV de 16 bits mono y devuelve sus datos. */
function leerWav(ruta) {
  const b = fs.readFileSync(ruta);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WAVE');
  const formato = { canales: b.readUInt16LE(22), hz: b.readUInt32LE(24), bits: b.readUInt16LE(34) };
  const n = b.readUInt32LE(40) / 2;
  let pico = 0; let suma = 0;
  for (let i = 0; i < n; i += 1) { const m = b.readInt16LE(44 + i * 2) / 32768; pico = Math.max(pico, Math.abs(m)); suma += m * m; }
  return { ...formato, segundos: n / formato.hz, pico, rms: Math.sqrt(suma / n), bytes: b.length };
}

test('Catálogo: ids y archivos únicos, cada sonido con su parte, momento, descripción y capas válidas', () => {
  assert.equal(new Set(SONIDOS.map((s) => s.id)).size, SONIDOS.length);
  assert.equal(new Set(SONIDOS.map((s) => s.archivo)).size, SONIDOS.length);
  for (const s of SONIDOS) {
    assert.match(s.archivo, /^\d{2}-[a-z0-9-]+\.wav$/, `${s.id}: nombre de archivo`);
    assert.ok(s.parte && s.momento && s.descripcion, s.id);
    assert.ok(s.capas.length > 0, s.id);
    for (const c of s.capas) {
      assert.ok(['tono', 'soplo'].includes(c.k), `${s.id}: tipo de capa`);
      assert.ok(c.f0 > 0 && (c.f1 ?? c.f0) > 0, `${s.id}: frecuencias`);
      assert.ok((c.vol ?? 0.3) > 0 && (c.vol ?? 0.3) <= 1, `${s.id}: volumen`);
    }
    assert.ok(duracionDe(s) > 0.05 && duracionDe(s) < 2, `${s.id}: duración razonable`);
  }
  assert.equal(SONIDO_POR_ID.bien.id, 'bien');
});

test('Los archivos se numeran en orden y se agrupan por parte del juego', () => {
  const numeros = SONIDOS.map((s) => Number(s.archivo.slice(0, 2)));
  assert.deepEqual(numeros, SONIDOS.map((_, i) => i + 1), 'numeración 01, 02, 03… sin saltos');
  const partes = SONIDOS.map((s) => s.parte);
  const vistas = [];
  for (const p of partes) if (vistas.at(-1) !== p) vistas.push(p);
  assert.equal(vistas.length, new Set(partes).size, 'los sonidos de una misma parte van seguidos');
});

test('Todo sonido que pide el código existe en el catálogo, y todo sonido del catálogo se usa', () => {
  const pedidosEnCodigo = pedidos();
  for (const nombre of pedidosEnCodigo) assert.ok(SONIDO_POR_ID[nombre], `sonar('${nombre}') no existe en el catálogo`);
  for (const s of SONIDOS) assert.ok(pedidosEnCodigo.has(s.id), `el sonido «${s.id}» no se usa en ninguna parte`);
});

test('Las animaciones de combate suenan: señal de cada nivel, impactos y caídas', () => {
  const usados = pedidos();
  for (const n of ['senal-gotas', 'senal-rayo', 'senal-bruma', 'senal-espuma', 'senal-ondas', 'impacto', 'enemigo-cae', 'rafaga', 'golpe', 'salvador-cae']) {
    assert.ok(usados.has(n), n);
  }
});

test('Audios: existe un archivo WAV por cada sonido, válido (16 bits mono 44,1 kHz), con sonido y sin saturar', () => {
  for (const s of SONIDOS) {
    const ruta = path.join(AUDIO, s.archivo);
    assert.ok(fs.existsSync(ruta), `falta ${s.archivo}: ejecuta «npm run audio»`);
    const w = leerWav(ruta);
    assert.deepEqual([w.canales, w.hz, w.bits], [1, 44100, 16], s.archivo);
    assert.ok(w.rms > 0.01, `${s.archivo} suena casi en silencio`);
    assert.ok(w.pico > 0.5 && w.pico <= 0.9, `${s.archivo}: nivel pico ${w.pico.toFixed(2)}`);
    assert.ok(Math.abs(w.segundos - duracionDe(s)) < 0.12, `${s.archivo}: dura ${w.segundos.toFixed(2)} s y el catálogo dice ${duracionDe(s).toFixed(2)} s`);
  }
});

test('No sobran archivos de audio ni faltan en el catálogo (LEEME.md y catalogo.json al día)', () => {
  const wavs = fs.readdirSync(AUDIO).filter((f) => f.endsWith('.wav')).sort();
  assert.deepEqual(wavs, SONIDOS.map((s) => s.archivo).sort());
  const catalogo = JSON.parse(fs.readFileSync(path.join(AUDIO, 'catalogo.json'), 'utf8'));
  assert.deepEqual(catalogo.map((c) => c.id), SONIDOS.map((s) => s.id));
  const leeme = fs.readFileSync(path.join(AUDIO, 'LEEME.md'), 'utf8');
  for (const s of SONIDOS) assert.ok(leeme.includes(s.archivo), `LEEME.md no menciona ${s.archivo}`);
});

test('El sonido se puede silenciar: hay un botón con data-sonido y una clave de preferencia', () => {
  assert.match(fs.readFileSync(path.join(SRC, 'index.html'), 'utf8'), /data-sonido/);
  assert.match(fs.readFileSync(path.join(SRC, 'js/config.js'), 'utf8'), /sonido: 'ysph-sonido'/);
});
