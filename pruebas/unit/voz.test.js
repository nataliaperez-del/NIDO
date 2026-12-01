/**
 * Narrador de EL JEFE: elección de voz, ajuste del texto para leerlo en voz alta y lo que se narra en cada escena.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ESCENAS, MOMENTOS, narracionDeEscena } from '../../src/js/datos/caso.js';
import { elegirVoz, paraVoz, partirEnFrases } from '../../src/js/util/voz.js';

test('elegirVoz: sin voces en español devuelve null (el navegador usará la suya)', () => {
  assert.equal(elegirVoz([]), null);
  assert.equal(elegirVoz([{ name: 'Alex', lang: 'en-US' }]), null);
  assert.equal(elegirVoz(undefined), null);
});

test('elegirVoz: prefiere el acento colombiano y el latinoamericano al de España', () => {
  const voces = [{ name: 'A', lang: 'es-ES' }, { name: 'B', lang: 'es-CO' }, { name: 'C', lang: 'es-MX' }, { name: 'D', lang: 'en-GB' }];
  assert.equal(elegirVoz(voces).name, 'B');
  assert.equal(elegirVoz(voces.filter((v) => v.name !== 'B')).name, 'C');
});

test('elegirVoz: una voz «natural» le gana a una normal, y acepta es_CO con guion bajo', () => {
  const voces = [{ name: 'Microsoft Sabina', lang: 'es-MX' }, { name: 'Microsoft Dalia Online (Natural)', lang: 'es-MX' }];
  assert.equal(elegirVoz(voces).name, 'Microsoft Dalia Online (Natural)');
  assert.equal(elegirVoz([{ name: 'X', lang: 'es_CO' }, { name: 'Y', lang: 'es-ES' }]).name, 'X');
});

test('paraVoz: horas, porcentajes, el 123 y los símbolos se leen bien', () => {
  assert.equal(paraVoz('A las 6:30 a. m.'), 'A las 6 y 30 de la mañana');
  assert.equal(paraVoz('3:00 p. m.'), '3 y 00 de la tarde');
  assert.equal(paraVoz('7:30 p. m.'), '7 y 30 de la noche');
  assert.equal(paraVoz('11:40 p. m.'), '11 y 40 de la noche');
  assert.equal(paraVoz('El celular está al 8 %.'), 'El celular está al 8 por ciento.');
  assert.equal(paraVoz('Llama al 123.'), 'Llama al uno, dos, tres.');
  assert.equal(paraVoz('Hola, soy EL JEFE. «Listo»'), 'Hola, soy el Jefe. Listo');
});

test('partirEnFrases: respeta el final de las frases y ningún trozo pasa del máximo', () => {
  const texto = 'Primera frase corta. Segunda frase un poco más larga que la anterior. ¿Tercera frase? ¡Cuarta!';
  const trozos = partirEnFrases(texto, 60);
  assert.ok(trozos.length >= 2);
  assert.ok(trozos.every((t) => t.length <= 60), JSON.stringify(trozos.map((t) => t.length)));
  assert.equal(trozos.join(' ').replace(/\s+/g, ' '), texto.replace(/\s+/g, ' '), 'no se pierde nada');
});

test('partirEnFrases: una frase larguísima sin puntos también se corta', () => {
  const largo = Array.from({ length: 80 }, (_, i) => `palabra${i}`).join(' ');
  const trozos = partirEnFrases(largo, 100);
  assert.ok(trozos.length > 3);
  assert.ok(trozos.every((t) => t.length <= 100));
  assert.equal(trozos.join(' '), largo);
});

test('Narración: cada escena lee lo que dice EL JEFE y además su contenido', () => {
  for (const e of ESCENAS.slice(0, -1)) {
    const texto = narracionDeEscena(e.id, e.jefe);
    assert.ok(texto.startsWith(e.jefe), e.id);
    assert.ok(texto.length > e.jefe.length, `${e.id}: debe añadir el contenido de la escena`);
  }
});

test('Narración de las consecuencias: lee el final que se está viendo (sin / con preparación)', () => {
  const sin = narracionDeEscena('consecuencias', 'Mira.', { modo: 'sin' });
  const con = narracionDeEscena('consecuencias', 'Mira.', { modo: 'con' });
  assert.match(sin, /si la familia no se prepara/);
  assert.match(con, /si la familia sí se prepara/);
  assert.ok(sin.includes(MOMENTOS[0].sin) && !sin.includes(MOMENTOS[0].con));
  assert.ok(con.includes(MOMENTOS[0].con) && !con.includes(MOMENTOS[0].sin));
});

test('Narración del estado: dice qué frentes están cubiertos y cuáles faltan', () => {
  const frentes = [{ nombre: 'Agua', cubierto: true }, { nombre: 'Energía', cubierto: false }, { nombre: 'Sismo', cubierto: false }];
  const texto = narracionDeEscena('estado', 'Vas bien.', { frentes });
  assert.match(texto, /Frentes cubiertos: Agua\./);
  assert.match(texto, /Te faltan: Energía, Sismo\./);
  assert.equal(narracionDeEscena('estado', 'Entra al juego.'), 'Entra al juego.');
});

test('Los textos que se narran pasan por paraVoz sin dejar símbolos que suenen raro', () => {
  const todo = ESCENAS.slice(0, -1).map((e) => paraVoz(narracionDeEscena(e.id, e.jefe, { modo: 'sin' }))).join(' ');
  assert.doesNotMatch(todo, /[«»%]|a\. m\.|p\. m\.|\b123\b/);
});
