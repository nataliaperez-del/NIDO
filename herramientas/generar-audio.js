/**
 * Genera los archivos de audio del juego, UNO POR SONIDO y etiquetados por la parte del juego donde suenan.
 *
 *   npm run audio   →   src/assets/audio/audio_animaciones_botones/NN-parte-sonido.wav  +  LEEME.md  +  catalogo.json
 *
 * Los sonidos se describen en `src/js/datos/sonidos.js` (capas de tonos y de ruido filtrado). Este script las «toca»
 * en el ordenador con un pequeño sintetizador propio (sin dependencias) y guarda cada sonido como WAV de 16 bits, mono,
 * 44,1 kHz. El resultado es determinista: si no cambias el catálogo, los archivos salen idénticos.
 *
 * Los archivos sirven para escucharlos, editarlos o sustituirlos por grabaciones propias (mismo nombre). El juego, por su
 * cuenta, sintetiza los mismos sonidos con Web Audio (`src/js/ui/sonido.js`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SONIDOS, duracionDe } from '../src/js/datos/sonidos.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destino = path.join(raiz, 'src', 'assets', 'audio', 'audio_animaciones_botones');
const FS = 44100;           // frecuencia de muestreo
const PICO = 0.85;          // nivel máximo al que se normaliza cada sonido
const MINIMO = 0.0001;      // «silencio» de las envolventes exponenciales

/** Generador pseudoaleatorio con semilla (mulberry32): el ruido sale igual cada vez. @param {number} semilla */
function aleatorio(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Envolvente: sube exponencialmente en el ataque y cae exponencialmente hasta el final. @returns {number} */
function envolvente(t, dur, vol, ataque) {
  if (t < 0 || t >= dur) return 0;
  if (t < ataque) return MINIMO * (vol / MINIMO) ** (t / ataque);
  return vol * (MINIMO / vol) ** ((t - ataque) / Math.max(1e-6, dur - ataque));
}

/** Forma de onda en una fase de 0 a 1. */
function onda(tipo, fase) {
  const f = fase - Math.floor(fase);
  switch (tipo) {
    case 'triangle': return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f));
    case 'sawtooth': return 2 * f - 1;
    case 'square': return f < 0.5 ? 1 : -1;
    default: return Math.sin(2 * Math.PI * f);
  }
}

/** Una capa de tono (oscilador con barrido de frecuencia) mezclada en `salida`. */
function mezclarTono(salida, capa) {
  const { tipo = 'sine', f0, f1 = f0, t = 0, dur = 0.15, vol = 0.3, ataque = 0.005 } = capa;
  const inicio = Math.round(t * FS);
  const n = Math.round(dur * FS);
  let fase = 0;
  for (let i = 0; i < n; i += 1) {
    const seg = i / FS;
    const frecuencia = f0 * (f1 / f0) ** (seg / dur);
    fase += frecuencia / FS;
    if (inicio + i < salida.length) salida[inicio + i] += onda(tipo, fase) * envolvente(seg, dur, vol, ataque);
  }
}

/** Una capa de ruido filtrado (filtro «biquad» con frecuencia que cambia en el tiempo) mezclada en `salida`. */
function mezclarSoplo(salida, capa, semilla) {
  const { tipo = 'bandpass', f0, f1 = f0, q = 1, t = 0, dur = 0.2, vol = 0.3, ataque = 0.01 } = capa;
  const azar = aleatorio(semilla);
  const inicio = Math.round(t * FS);
  const n = Math.round(dur * FS);
  let x1 = 0; let x2 = 0; let y1 = 0; let y2 = 0;
  let b0 = 0; let b1 = 0; let b2 = 0; let a1 = 0; let a2 = 0;
  for (let i = 0; i < n; i += 1) {
    const seg = i / FS;
    if (i % 32 === 0) { // se recalculan los coeficientes del filtro cada 32 muestras
      const fc = Math.min(FS / 2 - 100, f0 * (f1 / f0) ** (seg / dur));
      const w0 = (2 * Math.PI * fc) / FS;
      const alfa = Math.sin(w0) / (2 * q);
      const cos = Math.cos(w0);
      let a0;
      if (tipo === 'lowpass') { b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2; }
      else if (tipo === 'highpass') { b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2; }
      else { b0 = alfa; b1 = 0; b2 = -alfa; }
      a0 = 1 + alfa;
      a1 = (-2 * cos) / a0; a2 = (1 - alfa) / a0;
      b0 /= a0; b1 /= a0; b2 /= a0;
    }
    const x0 = azar() * 2 - 1;
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
    if (inicio + i < salida.length) salida[inicio + i] += y0 * envolvente(seg, dur, vol, ataque);
  }
}

/** Toca un sonido completo y devuelve las muestras (normalizadas). @param {import('../src/js/datos/sonidos.js').Sonido} sonido @param {number} indice */
function tocar(sonido, indice) {
  const salida = new Float32Array(Math.ceil((duracionDe(sonido) + 0.06) * FS));
  sonido.capas.forEach((capa, i) => {
    if (capa.k === 'tono') mezclarTono(salida, capa);
    else mezclarSoplo(salida, capa, (indice + 1) * 1000 + i);
  });
  let pico = 0;
  for (const m of salida) pico = Math.max(pico, Math.abs(m));
  const ganancia = pico > 0 ? PICO / pico : 1;
  const colita = Math.round(0.01 * FS); // 10 ms de desvanecimiento final, para que no «chasquee»
  for (let i = 0; i < salida.length; i += 1) {
    const resto = salida.length - i;
    salida[i] *= ganancia * (resto < colita ? resto / colita : 1);
  }
  return salida;
}

/** Codifica muestras como WAV PCM de 16 bits, mono. @param {Float32Array} muestras @returns {Buffer} */
function aWav(muestras) {
  const datos = Buffer.alloc(muestras.length * 2);
  muestras.forEach((m, i) => datos.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(m * 32767))), i * 2));
  const cabecera = Buffer.alloc(44);
  cabecera.write('RIFF', 0); cabecera.writeUInt32LE(36 + datos.length, 4); cabecera.write('WAVE', 8);
  cabecera.write('fmt ', 12); cabecera.writeUInt32LE(16, 16); cabecera.writeUInt16LE(1, 20); cabecera.writeUInt16LE(1, 22);
  cabecera.writeUInt32LE(FS, 24); cabecera.writeUInt32LE(FS * 2, 28); cabecera.writeUInt16LE(2, 32); cabecera.writeUInt16LE(16, 34);
  cabecera.write('data', 36); cabecera.writeUInt32LE(datos.length, 40);
  return Buffer.concat([cabecera, datos]);
}

fs.mkdirSync(destino, { recursive: true });
const filas = [];
const catalogo = [];
SONIDOS.forEach((sonido, i) => {
  const muestras = tocar(sonido, i);
  const wav = aWav(muestras);
  fs.writeFileSync(path.join(destino, sonido.archivo), wav);
  const segundos = muestras.length / FS;
  catalogo.push({ archivo: sonido.archivo, id: sonido.id, parte: sonido.parte, momento: sonido.momento, descripcion: sonido.descripcion, segundos: Number(segundos.toFixed(2)), bytes: wav.length });
  filas.push(`| ${sonido.archivo} | ${sonido.parte} | ${sonido.momento} | ${sonido.descripcion} | ${segundos.toFixed(2)} s |`);
  console.log(`${sonido.archivo.padEnd(42)} ${segundos.toFixed(2)} s  ${(wav.length / 1024).toFixed(0)} KB`);
});

// Catálogo legible (agrupado por parte del juego) y catálogo para máquinas.
const partes = [...new Set(SONIDOS.map((s) => s.parte))];
const secciones = partes.map((parte) => {
  const propios = catalogo.filter((c) => c.parte === parte);
  return `### ${parte}\n\n| Archivo | Cuándo suena | Cómo suena | Duración |\n|---|---|---|---|\n${propios.map((c) => `| \`${c.archivo}\` | ${c.momento} | ${c.descripcion} | ${c.segundos.toFixed(2)} s |`).join('\n')}\n`;
});
fs.writeFileSync(path.join(destino, 'LEEME.md'), `# Audios de «NIDO»

${catalogo.length} sonidos, uno por archivo, **nombrados por la parte del juego donde suenan** (\`NN-parte-sonido.wav\`).
Formato: WAV de 16 bits, mono, 44,1 kHz. Todos están normalizados al mismo nivel.

${secciones.join('\n')}
## Cómo se usan

- **El juego no necesita estos archivos:** sintetiza los mismos sonidos al momento con Web Audio (\`src/js/ui/sonido.js\`), a partir
  del catálogo \`src/js/datos/sonidos.js\`. Por eso funciona sin conexión y pesa casi nada.
- **Para escucharlos o editarlos:** ábrelos con cualquier reproductor o editor de audio (Audacity, etc.).
- **Para sustituir uno por una grabación propia:** guárdala con el mismo nombre de archivo (mantén los 16 bits mono, o convierte a MP3/OGG
  si prefieres). Hoy el juego no lee estos archivos; avísanos si quieres que use los de esta carpeta en lugar de sintetizarlos.
- **Para cambiar un sonido:** edita sus capas en \`src/js/datos/sonidos.js\` y ejecuta \`npm run audio\`.

\`catalogo.json\` trae la misma tabla en formato de máquina (archivo, id en el código, parte, momento, descripción, duración).
`);
fs.writeFileSync(path.join(destino, 'catalogo.json'), JSON.stringify(catalogo, null, 2) + '\n');
console.log(`\n${catalogo.length} audios en src/assets/audio/audio_animaciones_botones/ (+ LEEME.md y catalogo.json)`);
