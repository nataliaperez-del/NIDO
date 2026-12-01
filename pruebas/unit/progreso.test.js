import test from 'node:test';
import assert from 'node:assert/strict';
import { INSIGNIAS } from '../../src/js/datos/insignias.js';
import { NIVELES, TOTAL_NIVELES, esHabitoMalo } from '../../src/js/datos/niveles.js';
import {
  derrotasDe, estadoNuevo, habitosActivos, hechosEnDia, hechosEnJugada, indiceInsignia, jugadaDe, jugadasCompletas, loteActivo,
  loteDe, malosEnJugada, marcasTotales, preparacionFuego, rachaDe, registrarMarca, repararEstado, siguienteNivel, vidaDeJugada, xpDe,
} from '../../src/js/dominio/progreso.js';

const nivel = (id) => NIVELES.find((n) => n.id === id);
const HOY = '2026-10-07';
const ids = (lista) => lista.map((h) => h.id);

/** Marca los 3 hábitos buenos de la jugada en curso y devuelve el resultado de la última marca. */
function ganar(estado, id, dia = HOY) {
  let r;
  for (const h of loteActivo(estado, nivel(id)).buenos) r = registrarMarca(estado, nivel(id), h.id, true, dia);
  return r;
}

/** Reconoce los 3 descuidos de la jugada en curso y devuelve el resultado de la última marca. */
function perder(estado, id, dia = HOY) {
  let r;
  for (const h of loteActivo(estado, nivel(id)).malos) r = registrarMarca(estado, nivel(id), h.id, true, dia);
  return r;
}

/* ------------------------------------------------------------------ datos */

test('Datos: 5 niveles, cada uno con 18 hábitos buenos y 18 descuidos, y ids únicos', () => {
  assert.equal(TOTAL_NIVELES, 5);
  const todos = NIVELES.flatMap((n) => [...n.habitos, ...n.malos].map((h) => h.id));
  for (const n of NIVELES) {
    assert.equal(n.habitos.length, 18, `${n.id}: buenos`);
    assert.equal(n.malos.length, 18, `${n.id}: descuidos`);
  }
  assert.equal(new Set(todos).size, todos.length, 'ids repetidos entre niveles o entre buenos y descuidos');
});

test('Datos: cada descuido es el opuesto del hábito bueno de su misma posición (mismo icono) y se reconoce por su id', () => {
  for (const n of NIVELES) {
    n.malos.forEach((malo, i) => {
      assert.equal(malo.icono, n.habitos[i].icono, `${n.id} #${i + 1}`);
      assert.equal(esHabitoMalo(malo.id), true);
      assert.equal(esHabitoMalo(n.habitos[i].id), false);
      assert.ok(malo.texto.length > 10);
    });
  }
});

/* ------------------------------------------------------------------ XP, insignias, racha */

test('XP: 20 por hábito bueno, 2 por reconocer un descuido (hasta 3 al día) y 5 por ítem de la mochila', () => {
  const s = estadoNuevo();
  s.days['2026-10-01'] = ['a1', 'a2'];                                  // 40
  s.days['2026-10-02'] = ['e1', 'ma1', 'ma2', 'ma3', 'me1'];            // 20 + (4 descuidos, solo 3 dan XP) 6
  s.kit = ['k1', 'k2'];                                                 // 10
  assert.equal(marcasTotales(s), 3, 'los descuidos no cuentan como hábitos marcados');
  assert.equal(xpDe(s), 40 + 26 + 10);
});

test('Insignias: la escalera tiene 6 peldaños que empiezan en 0 XP y suben sin repetirse', () => {
  assert.equal(INSIGNIAS.length, 6);
  assert.equal(INSIGNIAS[0].xp, 0);
  INSIGNIAS.forEach((ins, i) => { if (i) assert.ok(ins.xp > INSIGNIAS[i - 1].xp, ins.nombre); });
  assert.equal(new Set(INSIGNIAS.map((i) => i.nombre)).size, 6);
});

test('Insignias: una jugada ganada (3 buenos × 20 XP = 60 XP) basta para la primera insignia ganada', () => {
  assert.equal(INSIGNIAS[1].xp, 3 * 20);
});

test('Insignias: el índice sube en el umbral exacto y nunca baja al acumular XP', () => {
  for (const [xp, esperado] of [[0, 0], [59, 0], [60, 1], [179, 1], [180, 2], [399, 2], [400, 3], [750, 4], [1299, 4], [1300, 5], [99999, 5]]) {
    assert.equal(indiceInsignia(xp), esperado, `${xp} XP`);
  }
});

test('Racha: cuenta días seguidos con algún hábito BUENO y no se pierde si hoy aún no se marcó', () => {
  const ahora = new Date(2026, 9, 7, 12);
  const dias = { '2026-10-06': ['a1'], '2026-10-05': ['a1'], '2026-10-04': ['a1'] };
  assert.equal(rachaDe(dias, ahora), 3, 'hoy sin marcar: sigue la de ayer');
  assert.equal(rachaDe({ ...dias, '2026-10-07': ['a1'] }, ahora), 4, 'hoy marcado suma');
  assert.equal(rachaDe({ '2026-10-04': ['a1'] }, ahora), 0, 'un hueco la reinicia');
  assert.equal(rachaDe({ '2026-10-07': ['ma1', 'me2'] }, ahora), 0, 'reconocer descuidos no mantiene la racha');
  assert.equal(rachaDe({}, ahora), 0);
});

/* ------------------------------------------------------------------ banco y jugada */

test('Banco: cada jugada son 3 hábitos buenos + 3 descuidos del mismo lote; hay 6 jugadas distintas y la 7.ª repite la 1.ª', () => {
  for (const n of NIVELES) {
    const lotes = [1, 2, 3, 4, 5, 6, 7].map((r) => loteDe(n, r));
    for (const l of lotes) { assert.equal(l.buenos.length, 3); assert.equal(l.malos.length, 3); }
    const buenos = lotes.slice(0, 6).flatMap((l) => ids(l.buenos));
    assert.equal(new Set(buenos).size, 18, `${n.id}: las 6 jugadas cubren los 18 hábitos`);
    assert.deepEqual(ids(lotes[6].buenos), ids(lotes[0].buenos), `${n.id}: la jugada 7 repite la 1`);
    assert.deepEqual(ids(lotes[6].malos), ids(lotes[0].malos));
  }
});

test('Banco: el nivel Fuego mezcla prevención en la jugada 1 y preparación en la 2', () => {
  assert.deepEqual(ids(loteDe(nivel('fuego'), 2).buenos), ['f8', 'f9', 'f10']);
});

test('jugadaDe crea el registro (ronda 1) y marca lo que ya estaba hecho hoy, bueno o descuido', () => {
  const s = estadoNuevo();
  s.days[HOY] = ['a1', 'a3', 'ma2', 'e1', 'me1'];
  const j = jugadaDe(s, nivel('agua'), HOY);
  assert.deepEqual(j, { r: 1, c: 0, done: ['a1', 'a3'], mal: ['ma2'], l: 0 });
  assert.equal(s.rd.agua, j, 'queda guardado en el estado');
});

test('jugadaDe repara partidas guardadas antes de existir los descuidos (sin campo «mal»)', () => {
  const s = estadoNuevo();
  s.rd = { agua: { r: 2, c: 1, done: ['a4'] } };
  assert.deepEqual(jugadaDe(s, nivel('agua')).mal, []);
});

/* ------------------------------------------------------------------ marcar */

test('Marcar y desmarcar un hábito bueno actualiza el día y la vida del enemigo', () => {
  const s = estadoNuevo();
  const agua = nivel('agua');
  registrarMarca(s, agua, 'a1', true, HOY);
  assert.deepEqual(s.days[HOY], ['a1']);
  assert.equal(hechosEnJugada(s, agua), 1);
  assert.deepEqual(vidaDeJugada(s, agua), { enemigo: 2, salvador: 3 });
  registrarMarca(s, agua, 'a1', false, HOY);
  assert.equal(s.days[HOY], undefined, 'un día vacío se elimina');
  assert.deepEqual(vidaDeJugada(s, agua), { enemigo: 3, salvador: 3 });
});

test('Marcar y desmarcar un descuido hiere y «revive» al salvador', () => {
  const s = estadoNuevo();
  const agua = nivel('agua');
  registrarMarca(s, agua, 'ma1', true, HOY);
  registrarMarca(s, agua, 'ma2', true, HOY);
  assert.equal(malosEnJugada(s, agua), 2);
  assert.deepEqual(vidaDeJugada(s, agua), { enemigo: 3, salvador: 1 });
  registrarMarca(s, agua, 'ma2', false, HOY);
  assert.deepEqual(vidaDeJugada(s, agua), { enemigo: 3, salvador: 2 });
});

test('Marcar dos veces lo mismo no lo duplica', () => {
  const s = estadoNuevo();
  registrarMarca(s, nivel('agua'), 'a1', true, HOY);
  registrarMarca(s, nivel('agua'), 'a1', true, HOY);
  registrarMarca(s, nivel('agua'), 'ma1', true, HOY);
  registrarMarca(s, nivel('agua'), 'ma1', true, HOY);
  assert.deepEqual(s.days[HOY], ['a1', 'ma1']);
});

/* ------------------------------------------------------------------ victoria y derrota */

test('VICTORIA: con el 3.er hábito bueno cae el enemigo, avanza la ronda y entrega los hábitos de la siguiente', () => {
  const s = estadoNuevo();
  const agua = nivel('agua');
  const parciales = loteActivo(s, agua).buenos.slice(0, 2).map((h) => registrarMarca(s, agua, h.id, true, HOY));
  assert.ok(parciales.every((r) => r.resultado === null && r.victoria === null && r.derrota === null));
  const { resultado, victoria } = registrarMarca(s, agua, loteActivo(s, agua).buenos[2].id, true, HOY);
  assert.equal(resultado, 'victoria');
  assert.equal(victoria.nivel, 0);
  assert.equal(victoria.hecha, 1);
  assert.equal(victoria.siguientes.buenos.length, 3);
  assert.equal(victoria.siguientes.malos.length, 3);
  assert.deepEqual(s.rd.agua, { r: 2, c: 1, done: [], mal: [], l: 0 });
});

test('DERROTA: con el 3.er descuido cae el salvador; la jugada se REPITE con los mismos hábitos y no se pierde XP', () => {
  const s = estadoNuevo();
  const agua = nivel('agua');
  const antes = loteActivo(s, agua);
  const { resultado, derrota } = perder(s, 'agua');
  assert.equal(resultado, 'derrota');
  assert.equal(derrota.intento, 1);
  assert.equal(derrota.correcciones.length, 3);
  derrota.correcciones.forEach(({ malo, bueno }, k) => {
    assert.equal(malo.id, antes.malos[k].id);
    assert.equal(bueno.id, antes.buenos[k].id, 'cada descuido se corrige con su hábito opuesto');
  });
  assert.deepEqual(s.rd.agua, { r: 1, c: 0, done: [], mal: [], l: 1 }, 'misma ronda, barras llenas, sin jugada ganada');
  assert.deepEqual(loteActivo(s, agua), antes, 'mismos hábitos para reintentar');
  assert.equal(derrotasDe(s, agua), 1);
  assert.equal(xpDe(s), 3 * 2, 'solo queda el premio por reconocerlos: nada se resta');
});

test('CARRERA: gana quien llegue primero a 3, sin importar el orden de los demás', () => {
  const ganaEnemigo = estadoNuevo();
  const agua = nivel('agua');
  const l = loteActivo(ganaEnemigo, agua);
  const orden = [l.buenos[0], l.malos[0], l.buenos[1], l.malos[1], l.buenos[2]];
  const r1 = orden.map((h) => registrarMarca(ganaEnemigo, agua, h.id, true, HOY));
  assert.equal(r1.at(-1).resultado, 'victoria', '3 buenos antes del 3.er descuido');

  const ganaDescuido = estadoNuevo();
  const l2 = loteActivo(ganaDescuido, agua);
  const orden2 = [l2.buenos[0], l2.malos[0], l2.buenos[1], l2.malos[1], l2.malos[2]];
  const r2 = orden2.map((h) => registrarMarca(ganaDescuido, agua, h.id, true, HOY));
  assert.equal(r2.at(-1).resultado, 'derrota', '3 descuidos antes del 3.er hábito bueno');
});

test('Tras una derrota se puede ganar la misma jugada', () => {
  const s = estadoNuevo();
  perder(s, 'agua');
  const r = ganar(s, 'agua', '2026-10-08');
  assert.equal(r.resultado, 'victoria');
  assert.equal(r.victoria.hecha, 1);
  assert.equal(jugadaDe(s, nivel('agua')).l, 1, 'queda registrada la derrota anterior');
});

test('Insignias: la primera victoria (60 XP) gana Semilla; la 2.ª no trae insignia nueva; la 3.ª gana Explorador', () => {
  const s = estadoNuevo();
  const primera = ganar(s, 'agua');
  assert.deepEqual([primera.victoria.insignia, primera.victoria.nueva, primera.insigniaNueva], [1, true, 1]);
  const segunda = ganar(s, 'agua');
  assert.deepEqual([segunda.victoria.insignia, segunda.victoria.nueva, segunda.insigniaNueva], [1, false, null]);
  const tercera = ganar(s, 'agua');
  assert.deepEqual([tercera.victoria.insignia, tercera.victoria.nueva], [2, true], '180 XP = Explorador');
});

test('Subir de insignia sin ganar una jugada también se avisa (insigniaNueva) y desmarcar no la dispara', () => {
  const s = estadoNuevo();
  const resultados = [];
  for (const id of ['a1', 'a2']) resultados.push(registrarMarca(s, nivel('agua'), id, true, HOY));   // 40
  resultados.push(registrarMarca(s, nivel('energia'), 'e1', true, HOY));                               // 60
  assert.deepEqual(resultados.map((r) => r.insigniaNueva), [null, null, 1]);
  assert.ok(resultados.every((r) => r.resultado === null));
  assert.equal(registrarMarca(s, nivel('energia'), 'e1', false, HOY).insigniaNueva, null);
});

test('Desmarcar tras una victoria no gana ni resta jugadas', () => {
  const s = estadoNuevo();
  ganar(s, 'agua');
  const antes = jugadasCompletas(s);
  const r = registrarMarca(s, nivel('agua'), habitosActivos(s, nivel('agua'))[0].id, false, HOY);
  assert.equal(r.resultado, null);
  assert.equal(jugadasCompletas(s), antes);
});

test('Repetir el banco: tras 6 jugadas ganadas vuelven los mismos hábitos y siguen sumando XP', () => {
  const s = estadoNuevo();
  const ronda1 = ids(habitosActivos(s, nivel('agua')));
  for (let i = 0; i < 6; i += 1) ganar(s, 'agua', `2026-10-${String(i + 1).padStart(2, '0')}`);
  assert.deepEqual(ids(habitosActivos(s, nivel('agua'))), ronda1, 'el banco vuelve a empezar');
  const septima = ganar(s, 'agua', '2026-10-08');
  assert.equal(septima.victoria.hecha, 7);
  assert.equal(jugadasCompletas(s), 7);
});

test('siguienteNivel apunta al nivel con menos jugadas ganadas (el primero si hay empate)', () => {
  const s = estadoNuevo();
  assert.equal(siguienteNivel(s), 0);
  ganar(s, 'agua');
  assert.equal(siguienteNivel(s), 1);
  for (const n of NIVELES.slice(1)) ganar(s, n.id);
  assert.equal(siguienteNivel(s), 0, 'todos con 1 jugada: gana el primero');
  ganar(s, 'agua');
  assert.equal(siguienteNivel(s), 1);
});

/* ------------------------------------------------------------------ otros */

test('hechosEnDia cuenta los hábitos buenos del banco marcados un día (sirve al ranking)', () => {
  const s = estadoNuevo();
  s.days[HOY] = ['a1', 'a7', 'ma3', 'e1', 'xx'];
  assert.equal(hechosEnDia(s, nivel('agua'), HOY), 2);
  assert.equal(hechosEnDia(s, nivel('energia'), HOY), 1);
  assert.equal(hechosEnDia(s, nivel('agua'), '2000-01-01'), 0);
});

test('Preparación para el fuego cuenta los pasos «Listo para la emergencia» marcados alguna vez', () => {
  const s = estadoNuevo();
  assert.equal(preparacionFuego(s), 0);
  s.days['2026-10-01'] = ['f8'];
  s.days['2026-10-02'] = ['f9', 'f1'];
  assert.equal(preparacionFuego(s), 2);
});

test('repararEstado completa campos faltantes de datos antiguos', () => {
  assert.deepEqual(repararEstado({}), { days: {}, kit: [], fam: 3 });
  const s = { days: { a: [] }, kit: ['k1'], fam: 5 };
  assert.equal(repararEstado(s), s);
  assert.equal(s.fam, 5);
});
