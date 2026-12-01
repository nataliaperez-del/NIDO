/**
 * POST /api/jefe → chat de EL JEFE en streaming (NDJSON). Adaptación de `servidor-jefe/` a una Vercel
 * Serverless Function: usa el mismo núcleo `ejecutarChat` de `servidor-jefe/lib/chat.js` (Google AI Studio /
 * Gemini), pero toma `req.body` ya parseado por Vercel (Content-Type: application/json) en vez de leer el
 * cuerpo a mano, porque aquí el flujo ya viene consumido por el runtime antes de llegar a este código.
 *
 * Nota: el límite de uso por IP (`crearLimitador`) vive en memoria y solo protege dentro de UNA instancia
 * (igual que advierte `servidor-jefe/lib/limite.js`); en Vercel puede haber varias instancias en paralelo,
 * así que el límite real efectivo puede ser más alto que `JEFE_LIMITE_MIN`/`JEFE_LIMITE_DIA`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { leerConfig, hayClave } from '../servidor-jefe/lib/config.js';
import { cabecerasBase, ipDe, responderJson } from '../servidor-jefe/lib/http.js';
import { crearLimitador } from '../servidor-jefe/lib/limite.js';
import { limpiarMensajes } from '../servidor-jefe/lib/validacion.js';
import { ejecutarChat } from '../servidor-jefe/lib/chat.js';

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const cfg = leerConfig(process.env, [], carpeta);
const prompt = fs.readFileSync(path.join(carpeta, '../servidor-jefe/prompt-jefe.md'), 'utf8');
const permitido = crearLimitador({ porMinuto: cfg.limitePorMinuto, porDia: cfg.limitePorDia });

let cliente = null;
const obtenerCliente = () => (cliente ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY }));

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
  const enviar = (evento) => { if (!res.writableEnded) res.write(JSON.stringify(evento) + '\n'); };
  const abortador = new AbortController();
  res.on('close', () => abortador.abort());

  await ejecutarChat({ config: cfg, prompt, cliente: obtenerCliente, mensajes, contexto: datos.contexto, enviar, señal: abortador.signal });
  if (!res.writableEnded) res.end();
}
