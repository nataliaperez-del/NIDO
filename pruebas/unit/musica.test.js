/**
 * Música de fondo: qué pista suena en cada momento, a qué volumen, y que los archivos de las pistas existan y sean MP3.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARPETAS_MUSICA, PISTAS, PISTA_DEL_PANEL, PISTA_INICIAL, PISTA_POR_VISTA, VOLUMEN_CON_VOZ, VOLUMEN_MUSICA } from '../../src/js/datos/musica.js';
import { acercar, pistaPara, volumenPara } from '../../src/js/dominio/musica.js';

const CARPETA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src', CARPETAS_MUSICA[0]);

test('Cada momento tiene su pista: retos, panel narrado y el resto', () => {
  assert.equal(pistaPara({ vista: 'home', panelAbierto: false }), PISTA_INICIAL);
  assert.equal(pistaPara({ vista: 'mochila', panelAbierto: false }), PISTA_INICIAL);
  assert.equal(pistaPara({ vista: 'retos', panelAbierto: false }), 'retos');
  assert.equal(pistaPara({ vista: 'retos', panelAbierto: true }), PISTA_DEL_PANEL, 'el panel manda sobre la vista');
});

test('Todas las pistas que se usan están declaradas', () => {
  for (const clave of [PISTA_INICIAL, PISTA_DEL_PANEL, ...Object.values(PISTA_POR_VISTA)]) assert.ok(PISTAS[clave], `falta la pista «${clave}»`);
});

test('Volumen: 0 sin sonido, sin permiso o con la pestaña oculta; más bajo mientras habla EL JEFE', () => {
  const base = { sonido: true, desbloqueada: true, oculta: false, narrando: false };
  assert.equal(volumenPara(base), VOLUMEN_MUSICA);
  assert.equal(volumenPara({ ...base, narrando: true }), VOLUMEN_CON_VOZ);
  assert.ok(VOLUMEN_CON_VOZ < VOLUMEN_MUSICA && VOLUMEN_MUSICA <= 0.5, 'la música acompaña, no tapa');
  for (const apagado of [{ sonido: false }, { desbloqueada: false }, { oculta: true }]) assert.equal(volumenPara({ ...base, ...apagado }), 0);
});

test('acercar: sube y baja de a poco y no se pasa del objetivo', () => {
  assert.equal(acercar(0, 0.2, 0.05), 0.05);
  assert.equal(acercar(0.19, 0.2, 0.05), 0.2);
  assert.equal(acercar(0.2, 0, 0.05), 0.15000000000000002);
  assert.equal(acercar(0.03, 0, 0.05), 0);
});

test('Los archivos de música existen y son MP3 de más de 30 s', () => {
  for (const [clave, pista] of Object.entries(PISTAS)) {
    const ruta = path.join(CARPETA, pista.archivo);
    assert.ok(fs.existsSync(ruta), `falta ${pista.archivo} (${clave})`);
    const b = fs.readFileSync(ruta);
    assert.ok(b.toString('ascii', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0), `${pista.archivo} no parece un MP3`);
    assert.ok(b.length > 30 * 16000, `${pista.archivo} es demasiado corto para sonar en bucle`);
  }
  assert.deepEqual(fs.readdirSync(CARPETA).sort(), Object.values(PISTAS).map((p) => p.archivo).sort(), 'sobran o faltan archivos en la carpeta de música');
});
