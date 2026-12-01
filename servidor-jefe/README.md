# Servidor de EL JEFE — conecta el chat con una IA

El chat de la página ahora **conversa en vivo con Gemini** (Google AI Studio). La página nunca ve la clave de la API: llama a este servidor y el servidor llama a Gemini.

```
Página (src/)  ──POST /api/jefe──▶  servidor (lib/)  ──▶  API de Gemini (Google AI Studio)
   ▲  respuesta en streaming (NDJSON)   │   la clave vive solo aquí (variable de entorno)
   └────────────────────────────────────┘
```

Si el servidor no está o no tiene clave, el chat **sigue funcionando** con las respuestas predefinidas de antes y lo indica en la cabecera («Chat de apoyo · respuestas predefinidas»).

## Puesta en marcha (5 minutos)

Requisitos: **Node.js 20.6 o superior** y una clave de API de Google AI Studio (gratis en [aistudio.google.com/apikey](https://aistudio.google.com/apikey)).

```bash
cd servidor-jefe
npm install
cp .env.example .env        # en Windows: copy .env.example .env
# edita .env y pega tu GEMINI_API_KEY
npm run dev                  # abre http://localhost:3000
```

El mismo servidor entrega el juego (carpeta `../src`) y el chat, así que no hay configuración de dominios para probar.

## Probar sin gastar créditos

Las pruebas automáticas (`npm run test:servidor`, o `npm test` desde la raíz) usan un cliente de Gemini **falso** inyectado por parámetro — no necesitan red ni clave ni gastan créditos.

Para probar el chat real con IA en el navegador no hay simulador: hace falta una clave de Gemini real en `.env` (el nivel gratis de Google AI Studio alcanza de sobra para pruebas).

## Cómo está hecho

`server.js` solo arranca; las piezas están en `lib/` (`config`, `app`, `chat`, `validacion`, `limite`, `estaticos`, `http`) y reciben sus dependencias por parámetro, por eso las pruebas levantan un servidor real con un cliente de Gemini falso. El núcleo del streaming (`ejecutarChat` en `lib/chat.js`) lo comparten este servidor y la función serverless de Vercel (`../api/jefe.js`), para no duplicar la lógica de la IA. Ver [docs/ARQUITECTURA.md](../docs/ARQUITECTURA.md#servidor-servidor-jefe).

## Qué hace el servidor

- **Streaming:** el texto aparece mientras se genera.
- **Contexto del juego:** envía a la IA solo **números** (XP, insignia, racha, jugadas, hábitos por nivel). **No** envía el nickname ni datos personales.
- **Instrucciones:** `prompt-jefe.md` (las del agente EL JEFE más reglas del chat web; **es un archivo generado**, ver Mantenimiento), con protocolo de emergencias real. Va como `systemInstruction`, junto con el estado del jugador.
- **Seguridad:** valida roles y longitudes (máx. 12 mensajes de 800 caracteres), limita el uso por IP (20/min y 300/día, configurable), no registra el contenido de las conversaciones, y si un filtro de seguridad de Gemini bloquea la respuesta (`finishReason: SAFETY` y similares), muestra un mensaje seguro con el 123 en vez de dejar la burbuja en blanco.
- **Peligro inmediato:** si la persona escribe algo como «huelo gas» o «está temblando», el chat responde **al instante con el protocolo local**, sin esperar a la IA.
- **Registro:** cada petición imprime modelo, tokens (entrada/salida) y el motivo de corte (nada de contenido).

## Modelo y costos

Por defecto usa **`gemini-3.8-flash`** y, si está saturado, retirado o sin cuota, prueba automáticamente `gemini-flash-latest` y `gemini-flash-lite-latest` (`JEFE_MODELO` admite varios modelos separados por comas; el primero es el principal), pensado para un asistente de ayuda que no necesita razonar mucho. Revisa el precio vigente por millón de tokens en [ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing); el nivel gratis de Google AI Studio suele alcanzar para pruebas y uso moderado.

Si prefieres más calidad de razonamiento a cambio de más costo, cambia `JEFE_MODELO` en `.env` (o en las variables del hosting) por otro modelo de [la lista de Gemini](https://ai.google.dev/gemini-api/docs/models); es decisión tuya. Google retira modelos con el tiempo: si el chat responde «servicio» y el registro dice 404, actualiza el modelo. Mide el consumo real con los registros antes de abrirlo al público.

## Publicarlo

### Opción A: cualquier hosting con Node

1. Sube `servidor-jefe/` y `src/` a cualquier hosting con Node (Render, Railway, Fly.io, una VPS…).
2. Define `GEMINI_API_KEY` como **variable de entorno** del hosting. Nunca la pongas en el código ni en el navegador.
3. Sirve todo por **HTTPS** (necesario también para instalar la app en el celular).
4. Si estás detrás de un proxy o balanceador, define `JEFE_PROXY=1`.
5. Si la página queda en un dominio y el servidor en otro: define `JEFE_ORIGEN=https://tu-pagina.com` y cambia en `src/index.html` `<meta name="jefe-api" content="https://tu-servidor.com/api/jefe">`.

### Opción B: Vercel

El repo ya trae `vercel.json` (sirve `src/` como sitio estático) y `../api/jefe.js` / `../api/jefe/salud.js` (el chat como función serverless). Importa el repo en Vercel, confirma que el directorio raíz sea la raíz del proyecto (no esta carpeta) y define `GEMINI_API_KEY` en las variables de entorno del proyecto.

## Mantenimiento

- `prompt-jefe.md` se **genera** desde `agente-el-jefe/instrucciones.md` y `reglas-chat-web.md`. No lo edites a mano: cambia esos archivos y ejecuta `npm run agente` (desde la raíz). Hace lo mismo con el agente de Copilot, así los dos nunca se desfasan.
- El límite de uso está en memoria: con varias instancias del servidor (o varias instancias serverless en Vercel), cada una cuenta aparte. Para algo más robusto, usa Redis o el límite de tu proveedor.
- Antes de publicar para el público general, revisa el aviso de privacidad: las preguntas viajan a un servicio de IA (la página ya lo advierte).
- Este chat es independiente del agente de Microsoft 365 Copilot («EL JEFE» en `agente-el-jefe/`). Si prefieres usar ese agente en la página, hace falta publicarlo en un canal de Copilot Studio y cambiar solo esta capa.

## Variables de entorno

Están comentadas en `.env.example`. `npm run dev` (dentro de esta carpeta) las lee de `.env`; `npm start` usa las del entorno.
