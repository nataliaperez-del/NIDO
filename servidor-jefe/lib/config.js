/**
 * Configuración del servidor. Todo viene de variables de entorno (ver `.env.example`); aquí se leen UNA vez,
 * con sus valores por defecto, y se pasan a los demás módulos. Ningún otro módulo toca `process.env`.
 * @module lib/config
 */
import path from 'node:path';

/**
 * @typedef {Object} Config
 * @property {number}  puerto
 * @property {string}  modelo         Modelo principal de Gemini (Google AI Studio).
 * @property {number}  esperaMs       Cuánto se espera la primera respuesta de un modelo antes de pasar al siguiente (ms).
 * @property {string[]} modelos        El principal y, después, los de respaldo: si uno está saturado, retirado o sin cuota se prueba el siguiente.
 * @property {number}  maxTokens      Tope de la respuesta.
 * @property {string}  dirWeb         Carpeta del juego que se sirve.
 * @property {string}  origenCors     Dominio de la página, solo si se sirve desde otro dominio ('' = mismo origen).
 * @property {number}  limitePorMinuto  Peticiones por minuto y por IP.
 * @property {number}  limitePorDia     Peticiones por día y por IP.
 * @property {boolean} detrasDeProxy  Leer la IP de `X-Forwarded-For`.
 * @property {Record<string,string>} rutasExtra  Prefijo de URL → carpeta (solo modo desarrollo).
 */

/**
 * Lee la configuración.
 * @param {NodeJS.ProcessEnv} env   Variables de entorno.
 * @param {string[]} argv           Argumentos de la línea de comandos. `--dev` publica `/__pruebas/` (las pruebas del navegador).
 * @param {string} carpeta          Carpeta de este servidor (para resolver rutas relativas).
 * @returns {Config}
 */
/** Modelos por defecto: el actual y dos alias que Google mantiene apuntando a su Flash más reciente (así un retiro no deja el chat sin IA). */
const MODELOS_POR_DEFECTO = 'gemini-3.8-flash,gemini-flash-latest,gemini-flash-lite-latest';

export function leerConfig(env = process.env, argv = process.argv, carpeta = process.cwd()) {
  const modelos = (env.JEFE_MODELO || MODELOS_POR_DEFECTO).split(',').map((m) => m.trim()).filter(Boolean);
  const numero = (valor, porDefecto) => (valor === undefined || valor === '' || !Number.isFinite(Number(valor)) ? porDefecto : Number(valor));
  const rutasExtra = {};
  if (argv.includes('--dev')) rutasExtra['/__pruebas/'] = path.resolve(carpeta, '../pruebas');

  return {
    puerto: numero(env.PORT, 3000),
    modelo: modelos[0],
    modelos,
    esperaMs: numero(env.JEFE_ESPERA_MS, 12000),
    maxTokens: numero(env.JEFE_MAX_TOKENS, 1500),
    dirWeb: path.resolve(carpeta, env.JEFE_WEB || '../src'),
    origenCors: env.JEFE_ORIGEN || '',
    limitePorMinuto: numero(env.JEFE_LIMITE_MIN, 20),
    limitePorDia: numero(env.JEFE_LIMITE_DIA, 300),
    detrasDeProxy: env.JEFE_PROXY === '1',
    rutasExtra,
  };
}

/** ¿Hay clave de la API en el entorno? (Nunca se lee su valor aquí). @param {NodeJS.ProcessEnv} [env] @returns {boolean} */
export const hayClave = (env = process.env) => Boolean(env.GEMINI_API_KEY || env.GOOGLE_API_KEY);
