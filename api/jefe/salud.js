/**
 * GET /api/jefe/salud → { ia: true|false } (¿hay clave de Anthropic configurada en Vercel?)
 * Adaptación de `servidor-jefe/lib/app.js` a una Vercel Serverless Function.
 */
import { leerConfig, hayClave } from '../../servidor-jefe/lib/config.js';
import { cabecerasBase, responderJson } from '../../servidor-jefe/lib/http.js';

const cfg = leerConfig(process.env, [], process.cwd());

export default function handler(req, res) {
    cabecerasBase(res, cfg.origenCors);
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    if (req.method !== 'GET') { res.writeHead(405); res.end(); return; }
    responderJson(res, 200, { ia: hayClave() });
}
