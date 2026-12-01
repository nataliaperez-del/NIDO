/**
 * La narrativa «¿Tu familia está lista?» (datos/caso.js) y el cálculo de frentes cubiertos que la acompaña.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AVISO_CASO, CONTROL, ESCENAS, FRENTE_POR_NIVEL, MOMENTOS, mensajeDeEstado,
} from '../../src/js/datos/caso.js';
import { NIVELES } from '../../src/js/datos/niveles.js';
import { estadoNuevo, frentesCubiertos, loteActivo, registrarMarca } from '../../src/js/dominio/progreso.js';

test('El caso tiene un momento por nivel del juego, sin repetir, y cada uno con todos sus textos', () => {
  assert.equal(MOMENTOS.length, NIVELES.length);
  assert.deepEqual([...new Set(MOMENTOS.map((m) => m.nivel))].sort(), NIVELES.map((n) => n.id).sort());
  for (const m of MOMENTOS) {
    for (const campo of ['hora', 'titulo', 'situacion', 'sin', 'con', 'habito']) assert.ok(m[campo].length > 8, `${m.nivel}.${campo}`);
  }
  for (const nivel of NIVELES) assert.ok(FRENTE_POR_NIVEL[nivel.id], `falta el frente de ${nivel.id}`);
});

test('La narrativa tiene las 6 escenas en orden, con título y etiqueta; EL JEFE habla en todas menos en la última (dinámica)', () => {
  assert.deepEqual(ESCENAS.map((e) => e.id), ['pregunta', 'frentes', 'caso', 'consecuencias', 'reto', 'estado']);
  for (const e of ESCENAS) assert.ok(e.titulo && e.etiqueta, e.id);
  assert.ok(ESCENAS.slice(0, -1).every((e) => e.jefe.length > 40));
  assert.equal(ESCENAS.at(-1).jefe, '', 'la última depende del progreso (mensajeDeEstado)');
});

test('El caso se presenta como hipotético y las consecuencias se dicen en condicional, sin certezas', () => {
  assert.match(AVISO_CASO, /no es un pronóstico ni una alerta oficial/);
  assert.ok(ESCENAS.find((e) => e.id === 'caso').etiqueta.includes('hipotético'));
  for (const m of MOMENTOS) assert.match(m.sin, /podr|puede|más fácil|riesgo|se improvisa|Tocaría|sin /i, `${m.nivel}: «sin» debe sonar a posibilidad`);
});

test('Lo que se controla y lo que no tiene contenido en ambas columnas', () => {
  assert.ok(CONTROL.noControlas.length >= 3 && CONTROL.controlas.length >= 3);
});

test('Mensaje de estado: cambia según los frentes cubiertos (0 a 5)', () => {
  assert.match(mensajeDeEstado(0), /Todavía no cubres ningún frente/);
  assert.match(mensajeDeEstado(2), /2 de 5 frentes/);
  assert.match(mensajeDeEstado(4), /¡Casi!.*4 de 5/);
  assert.match(mensajeDeEstado(5), /cinco frentes/);
});

test('Frentes cubiertos: un nivel cuenta cuando se gana al menos una jugada en él', () => {
  const s = estadoNuevo();
  assert.deepEqual(frentesCubiertos(s).map((f) => f.cubierto), [false, false, false, false, false]);
  for (const h of loteActivo(s, NIVELES[0]).buenos) registrarMarca(s, NIVELES[0], h.id, true, '2026-10-07');
  const frentes = frentesCubiertos(s);
  assert.equal(frentes[0].cubierto, true);
  assert.equal(frentes[0].nombre, 'Agua');
  assert.equal(frentes.filter((f) => f.cubierto).length, 1);
});

test('Perder una jugada no cubre el frente', () => {
  const s = estadoNuevo();
  for (const h of loteActivo(s, NIVELES[1]).malos) registrarMarca(s, NIVELES[1], h.id, true, '2026-10-07');
  assert.equal(frentesCubiertos(s)[1].cubierto, false);
});

test('El guion del narrador (docs/GUION_NARRADOR.md) está al día con los textos del juego', async () => {
  const fs = await import('node:fs');
  const guion = fs.readFileSync(new URL('../../docs/GUION_NARRADOR.md', import.meta.url), 'utf8');
  for (const e of ESCENAS.slice(0, -1)) assert.ok(guion.includes(e.jefe), `falta lo que dice EL JEFE en «${e.titulo}»: ejecuta «npm run guion»`);
  for (const m of MOMENTOS) {
    assert.ok(guion.includes(m.sin), `falta el final «sin prepararse» de ${m.nivel}`);
    assert.ok(guion.includes(m.con), `falta el final «preparada» de ${m.nivel}`);
  }
  assert.match(guion, /### sin prepararse/);
  assert.match(guion, /### 5 frentes/);
});
