/**
 * Respaldo de modelos del chat: si el principal está saturado (503), retirado (404) o sin cuota (429), se prueba el
 * siguiente mientras no se haya enviado texto; una clave inválida no lo intenta (el problema no es del modelo).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ejecutarChat } from '../lib/chat.js';
import { leerConfig } from '../lib/config.js';

const silencio = { log() {}, error() {} };
const mensajes = [{ role: 'user', content: 'hola' }];

/** Cliente falso: `plan[modelo]` es un estado HTTP que falla o una lista de trozos de texto. */
function clienteConPlan(plan, usados) {
  return () => ({
    models: {
      async generateContentStream({ model }) {
        usados.push(model);
        const paso = plan[model];
        if (typeof paso === 'number') throw Object.assign(new Error(`falla ${paso}`), { status: paso });
        return (async function* () { for (const x of paso) yield { text: x, candidates: [{ finishReason: x === paso.at(-1) ? 'STOP' : undefined }] }; })();
      },
    },
  });
}

async function correr(plan, modelos) {
  const eventos = [];
  const usados = [];
  const config = leerConfig({ JEFE_MODELO: modelos.join(',') }, [], '.');
  await ejecutarChat({ config, prompt: 'P', cliente: clienteConPlan(plan, usados), mensajes, contexto: null, enviar: (e) => eventos.push(e), registro: silencio });
  return { eventos, usados };
}

test('Config: JEFE_MODELO admite varios modelos separados por comas; el primero es el principal', () => {
  const c = leerConfig({ JEFE_MODELO: 'a, b ,c' }, [], '.');
  assert.deepEqual(c.modelos, ['a', 'b', 'c']);
  assert.equal(c.modelo, 'a');
  assert.ok(leerConfig({}, [], '.').modelos.length >= 2, 'por defecto hay respaldo');
});

test('Si el principal está saturado (503), responde con el siguiente y la página no ve el error', async () => {
  const { eventos, usados } = await correr({ a: 503, b: ['Hola ', 'familia'] }, ['a', 'b']);
  assert.deepEqual(usados, ['a', 'b']);
  assert.deepEqual(eventos.map((e) => e.t), ['delta', 'delta', 'fin']);
});

test('Modelo retirado (404) o sin cuota (429): también pasa al siguiente cuando es un error del servicio', async () => {
  const { eventos, usados } = await correr({ a: 429, b: ['ok'] }, ['a', 'b']);
  assert.deepEqual(usados, ['a', 'b']);
  assert.equal(eventos.at(-1).t, 'fin');
  const retirado = await correr({ a: 404, b: ['ok'] }, ['a', 'b']);
  assert.deepEqual(retirado.usados, ['a', 'b']);
  assert.equal(retirado.eventos.at(-1).t, 'fin');
});

test('Si todos fallan, la página recibe un solo error', async () => {
  const { eventos, usados } = await correr({ a: 503, b: 503 }, ['a', 'b']);
  assert.deepEqual(usados, ['a', 'b']);
  assert.deepEqual(eventos, [{ t: 'error', m: 'servicio' }]);
});

test('Una clave inválida (401/403) no prueba otros modelos', async () => {
  const { eventos, usados } = await correr({ a: 403, b: ['ok'] }, ['a', 'b']);
  assert.deepEqual(usados, ['a']);
  assert.deepEqual(eventos, [{ t: 'error', m: 'clave' }]);
});

test('Un modelo que no responde a tiempo se abandona y se usa el siguiente (no se espera hasta que el hosting corte)', async () => {
  const usados = [];
  const eventos = [];
  const cliente = () => ({
    models: {
      generateContentStream({ model, config }) {
        usados.push(model);
        if (model === 'a') {
          return new Promise((_, rechazar) => {
            config.abortSignal.addEventListener('abort', () => rechazar(Object.assign(new Error('abortado'), { name: 'AbortError' })), { once: true });
          });
        }
        return Promise.resolve((async function* () { yield { text: 'ok', candidates: [{ finishReason: 'STOP' }] }; })());
      },
    },
  });
  const config = { ...leerConfig({ JEFE_MODELO: 'a,b' }, [], '.'), esperaMs: 30 };
  const inicio = Date.now();
  await ejecutarChat({ config, prompt: 'P', cliente, mensajes, contexto: null, enviar: (e) => eventos.push(e), registro: silencio });
  assert.deepEqual(usados, ['a', 'b']);
  assert.equal(eventos.at(-1).t, 'fin');
  assert.ok(Date.now() - inicio < 2000, 'no esperó de más');
});

test('Si la página cierra el chat a mitad, no se prueba otro modelo ni se envía error', async () => {
  const eventos = [];
  const usados = [];
  const control = new AbortController();
  const cliente = () => ({
    models: {
      generateContentStream({ model }) {
        usados.push(model);
        control.abort();
        throw Object.assign(new Error('abortado'), { name: 'AbortError' });
      },
    },
  });
  const config = leerConfig({ JEFE_MODELO: 'a,b' }, [], '.');
  await ejecutarChat({ config, prompt: 'P', cliente, mensajes, contexto: null, enviar: (e) => eventos.push(e), registro: silencio, señal: control.signal });
  assert.deepEqual(usados, ['a']);
  assert.deepEqual(eventos, []);
});
