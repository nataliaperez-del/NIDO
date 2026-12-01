/**
 * El chat de EL JEFE: recibe la conversación de la página, la valida, la envía a Gemini (Google AI Studio) y
 * devuelve la respuesta en streaming (NDJSON, una línea JSON por evento):
 *
 *   {"t":"delta","x":"texto…"}   trozo de la respuesta (puede haber muchos)
 *   {"t":"fin"}                  terminó bien
 *   {"t":"error","m":"motivo"}   falló a mitad: clave | limite_ia | peticion | conexion | servicio
 *
 * Errores antes de empezar el streaming (JSON normal): 503 sin_clave, 429 limite, 400 cuerpo|mensajes.
 *
 * `ejecutarChat` es el núcleo (arma la petición, recorre el streaming de Gemini, traduce errores) y lo
 * comparten dos puntos de entrada: `crearManejadorChat` aquí abajo, para el servidor Node local, y
 * `api/jefe.js`, para la función serverless de Vercel — que no puede reusar `crearManejadorChat` porque
 * Vercel ya le entrega `req.body` parseado en vez del stream crudo que `leerCuerpo` espera.
 * @module lib/chat
 */
import { responderJson } from './http.js';
import { leerCuerpo, limpiarMensajes, textoContexto } from './validacion.js';

/** Texto que se muestra si un filtro de seguridad bloquea la respuesta (nunca dejar la burbuja en blanco). */
export const SIN_RESPUESTA = 'No puedo ayudarte con eso por este medio. Si estás en peligro, ponte a salvo y llama al 123.';

/** Motivos de corte de Gemini que se tratan como «no puedo responder», no como un fallo. */
const BLOQUEADO = new Set(['SAFETY', 'RECITATION', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII', 'OTHER']);

/**
 * Traduce un error de la API a un motivo corto que entiende la página.
 * @param {unknown} e
 * @returns {'clave'|'limite_ia'|'peticion'|'conexion'|'servicio'}
 */
export function motivoDeError(e) {
  const estado = Number(e?.status ?? e?.response?.status ?? e?.cause?.status);
  if (estado === 401 || estado === 403) return 'clave';
  if (estado === 429) return 'limite_ia';
  if (estado === 400) return 'peticion';
  if (e?.name === 'AbortError') return 'conexion';
  if (e?.cause?.code === 'ECONNREFUSED' || e?.cause?.code === 'ENOTFOUND' || e instanceof TypeError) return 'conexion';
  return 'servicio';
}

/**
 * Arma la petición para `models.generateContentStream`. Las instrucciones fijas (`prompt-jefe.md`) y el estado
 * del jugador van juntas en `systemInstruction`; la conversación va en `contents`, traduciendo `assistant` →
 * `model` (vocabulario de Gemini).
 * @param {import('./config.js').Config} config
 * @param {string} prompt     Instrucciones fijas (`prompt-jefe.md`).
 * @param {{role:string, content:string}[]} mensajes
 * @param {unknown} contexto  Resumen numérico del juego enviado por la página.
 * @param {string} [modelo]   Modelo a usar (por defecto, el principal).
 */
export function armarPeticion(config, prompt, mensajes, contexto, modelo = config.modelo) {
  return {
    model: modelo,
    contents: mensajes.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    config: {
      systemInstruction: `${prompt}\n\n${textoContexto(contexto)}`,
      maxOutputTokens: config.maxTokens,
    },
  };
}

/**
 * Núcleo del chat: arma la petición, recorre el streaming de Gemini y envía cada evento NDJSON con `enviar`.
 * No escribe cabeceras ni cierra la respuesta — eso lo hace quien la llama, porque difiere entre el servidor
 * Node y la función de Vercel.
 * @param {Object} o
 * @param {import('./config.js').Config} o.config
 * @param {string} o.prompt
 * @param {() => {models: {generateContentStream: Function}}} o.cliente  Cliente de la API (perezoso; en pruebas, uno falso).
 * @param {{role:string, content:string}[]} o.mensajes
 * @param {unknown} o.contexto
 * @param {(evento: object) => void} o.enviar
 * @param {{log: Function, error: Function}} [o.registro]  Por defecto, la consola. Nunca se registra el contenido de las conversaciones.
 * @param {AbortSignal} [o.señal]  Para cortar la petición si la página cierra la conexión.
 */
export async function ejecutarChat({ config, prompt, cliente, mensajes, contexto, enviar, registro = console, señal }) {
  const modelos = config.modelos?.length ? config.modelos : [config.modelo];
  for (let i = 0; i < modelos.length; i += 1) {
    const modelo = modelos[i];
    const inicio = Date.now();
    let huboTexto = false;
    // Cada modelo tiene su propio corte: si no responde a tiempo se abandona y se pasa al siguiente.
    const control = new AbortController();
    const cortarTodo = () => control.abort();
    señal?.addEventListener('abort', cortarTodo, { once: true });
    let venció = false;
    const reloj = setTimeout(() => { venció = true; control.abort(); }, config.esperaMs ?? 12000);
    try {
      const peticion = armarPeticion(config, prompt, mensajes, contexto, modelo);
      const flujo = await cliente().models.generateContentStream({ ...peticion, config: { ...peticion.config, abortSignal: control.signal } });

      let motivoParada;
      let uso;
      for await (const trozo of flujo) {
        clearTimeout(reloj);
        if (typeof trozo.text === 'string' && trozo.text) { huboTexto = true; enviar({ t: 'delta', x: trozo.text }); }
        const candidato = trozo.candidates?.[0];
        if (candidato?.finishReason) motivoParada = candidato.finishReason;
        if (trozo.usageMetadata) uso = trozo.usageMetadata;
      }
      if (motivoParada && BLOQUEADO.has(motivoParada)) enviar({ t: 'delta', x: SIN_RESPUESTA });
      registro.log(`[jefe] ${modelo} ${Date.now() - inicio}ms entrada=${uso?.promptTokenCount ?? '?'} salida=${uso?.candidatesTokenCount ?? '?'} motivo=${motivoParada ?? 'STOP'}`);
      enviar({ t: 'fin' });
      return;
    } catch (e) {
      if (señal?.aborted) return; // la página cerró el chat: no es un fallo
      const motivo = venció ? 'servicio' : motivoDeError(e);
      registro.error(`[jefe] error (${motivo}) con ${modelo}: ${e?.status ?? ''} ${e?.message ?? e}`.slice(0, 300));
      // Si el modelo no existe, está saturado o sin cuota, y aún no se mostró nada, se prueba el siguiente.
      const hayRespaldo = i < modelos.length - 1 && !huboTexto && (motivo === 'servicio' || motivo === 'limite_ia');
      if (hayRespaldo) continue;
      enviar({ t: 'error', m: motivo });
      return;
    } finally {
      clearTimeout(reloj);
      señal?.removeEventListener('abort', cortarTodo);
    }
  }
}

/**
 * @param {Object} deps
 * @param {import('./config.js').Config} deps.config
 * @param {string} deps.prompt
 * @param {() => {models: {generateContentStream: Function}}} deps.cliente
 * @param {() => boolean} deps.hayClave
 * @param {(ip: string) => boolean} deps.permitido  Límite de uso.
 * @param {{log: Function, error: Function}} [deps.registro]
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, ip: string) => Promise<void>}
 */
export function crearManejadorChat({ config, prompt, cliente, hayClave, permitido, registro = console }) {
  return async function chat(req, res, ip) {
    if (!hayClave()) return responderJson(res, 503, { error: 'sin_clave' });
    if (!permitido(ip)) return responderJson(res, 429, { error: 'limite' });

    let datos;
    try { datos = JSON.parse(await leerCuerpo(req)); } catch (e) {
      if (e?.message === 'grande') {
        res.setHeader('Connection', 'close');
        res.on('finish', () => req.destroy());
        return responderJson(res, 413, { error: 'cuerpo' });
      }
      return responderJson(res, 400, { error: 'cuerpo' });
    }
    const mensajes = limpiarMensajes(datos?.messages);
    if (!mensajes) return responderJson(res, 400, { error: 'mensajes' });

    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    const enviar = (evento) => { if (!res.writableEnded) res.write(JSON.stringify(evento) + '\n'); };
    const abortador = new AbortController();
    res.on('close', () => abortador.abort());

    await ejecutarChat({ config, prompt, cliente, mensajes, contexto: datos?.contexto, enviar, registro, señal: abortador.signal });
    if (!res.writableEnded) res.end();
  };
}
