/**
 * POST /api/jefe → chat de EL JEFE en streaming (NDJSON). Adaptación de `servidor-jefe/` a una Vercel
 * Serverless Function: misma lógica que `servidor-jefe/lib/chat.js`, pero usa `req.body` ya parseado por
 * Vercel (Content-Type: application/json) en vez de leer el cuerpo a mano, porque aquí el flujo ya viene
 * consumido por el runtime antes de llegar a este código.
 *
 * Nota: el límite de uso por IP (`crearLimitador`) vive en memoria y solo protege dentro de UNA instancia
 * (igual que advierte `servidor-jefe/lib/limite.js`); en Vercel puede haber varias instancias en paralelo,
 * así que el límite real efectivo puede ser más alto que `JEFE_LIMITE_MIN`/`JEFE_LIMITE_DIA`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { leerConfig, hayClave } from '../servidor-jefe/lib/config.js';
import { cabecerasBase, ipDe, responderJson } from '../servidor-jefe/lib/http.js';
import { crearLimitador } from '../servidor-jefe/lib/limite.js';
import { limpiarMensajes } from '../servidor-jefe/lib/validacion.js';
import { armarPeticion, motivoDeError, SIN_RESPUESTA } from '../servidor-jefe/lib/chat.js';

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const cfg = leerConfig(process.env, [], carpeta);
const prompt = fs.readFileSync(path.join(carpeta, '../servidor-jefe/prompt-jefe.md'), 'utf8');
const permitido = crearLimitador({ porMinuto: cfg.limitePorMinuto, porDia: cfg.limitePorDia });

let cliente = null;
const obtenerCliente = () => (cliente ??= new Anthropic(cfg.urlApi ? { baseURL: cfg.urlApi } : undefined));

export default async function handler(req, res) {
    cabecerasBase(res, cfg.origenCors);
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    if (req.method !== 'POST') { res.writeHead(405); res.end(); return; }
    if (!hayClave()) return responderJson(res, 503, { error: 'sin_clave' });

  const ip = ipDe(req, cfg.detrasDeProxy);
    if (!permitido(ip)) return responderJson(res, 429, { error: 'limite' });

  const datos = req.body;
    if (!datos || typeof datos !== 'object') return responderJson(res, 400, { error: 'cuerpo' });
    const mensajes = limpiarMensajes(datos.messages);
    if (!mensajes) return responderJson(res, 400, { error: 'mensajes' });

  res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    const enviar = (evento) => res.write(JSON.stringify(evento) + '\n');
    const inicio = Date.now();

  try {
        const flujo = obtenerCliente().beta.messages.stream(armarPeticion(cfg, prompt, mensajes, datos.contexto));
        res.on('close', () => { if (!res.writableEnded) flujo.abort(); });

      for await (const ev of flujo) {
              if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') enviar({ t: 'delta', x: ev.delta.text });
      }
        const final = await flujo.finalMessage();
        if (final.stop_reason === 'refusal') enviar({ t: 'delta', x: SIN_RESPUESTA });
        const u = final.usage || {};
        console.log(`[jefe] ${cfg.modelo} ${Date.now() - inicio}ms entrada=${u.input_tokens} salida=${u.output_tokens} motivo=${final.stop_reason}`);
        enviar({ t: 'fin' });
  } catch (e) {
        if (e instanceof Anthropic.APIUserAbortError) { if (!res.writableEnded) res.end(); return; }
        const motivo = motivoDeError(e);
        console.error(`[jefe] error (${motivo}):`, e?.status ?? '', e?.message ?? e);
        if (!res.writableEnded) enviar({ t: 'error', m: motivo });
  } finally {
        if (!res.writableEnded) res.end();
  }
}
