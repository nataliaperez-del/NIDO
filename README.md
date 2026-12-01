# NIDO · ¿Y si pasa hoy? — juego serio de ARCADE

**ARCADE** es el equipo que diseña el juego. **«NIDO»** (eslogan: **¿Y si pasa hoy?**) es una app web interactiva y responsive (también instalable como PWA) con la que las familias de la **Zona Occidente y Dosquebradas** crean hábitos diarios frente al fenómeno de **El Niño** y otros desastres. Su nombre es un acrónimo: **N**os **I**nformamos, **D**ecidimos y **O**rganizamos en familia. Proyecto del semillero para las Olimpiadas Unadistas.

> Maratón de Innovación en Narrativas Digitales · Segundas Olimpiadas Unadistas 2026 · Fase zonal


| Campo                                            | Respuesta                                                                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Equipo                                           | ARCADE                                                                                                           |
| Zona / Centro(s)                                 | ZOCC                                                                                                             |
| Tipo de producto (Tabla 1 del documento técnico) | Web Interactiva                                                                                                  |
| Integrantes (solo nombres completos)             | Jaime Jose García Villa, Natalia Elizabeth Perez Cabrera, Henry Leonardo Borrero Lopez, Valentina Rengifo Correa |
| Enlace al demo web (si aplica)                   |                                                                                                                  |


**No escriba aquí cédulas, teléfonos ni correos.** Este repositorio se hace público el viernes 9 de octubre a las 12:00 m.

## ¿De qué trata? (máximo 5 líneas)

- **5 niveles:** Agua, Energía, Calor, Fuego y Sismo. Cada jugada muestra **6 tarjetas: 3 hábitos buenos y 3 descuidos**, en una carrera entre la vida del enemigo del nivel y la de tu salvador.
- Cada hábito bueno marcado hiere al enemigo y suma **20 XP**; con 3 gana tu salvador y una ventana te muestra tu **insignia**. Si reconoces 3 descuidos primero, el salvador cae y la jugada se repite, sin perder XP; reconocerlos con honestidad también suma un poco.
- **Insignias:** como las de los exploradores. La escalera (Aspirante → Semilla → Explorador → Guardián → Centinela → Leyenda) se sube con la XP, así que **repetir los hábitos** te lleva más arriba.
- **Familia:** cada integrante juega con su *nickname* y el ranking familiar muestra quién lidera y quién necesita ayuda; se puede enviar ánimo.
- **EL JEFE:** narra el caso hipotético «¿Tu familia está lista?» con voz y, desde un personaje flotante, abre un chat de apoyo. Conversa con IA (Gemini, de Google AI Studio) si hay clave configurada; si no, responde con frases predefinidas. Las emergencias siempre se responden en el momento, sin esperar a la IA.

## Qué hay en cada carpeta


| Carpeta / archivo                            | Contenido                                                                                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/`](src)                                | **El juego** (HTML + CSS + JavaScript sin dependencias ni paso de compilación), con sus imágenes, la música y la narración de EL JEFE. Se puede publicar tal cual en cualquier hosting de archivos. |
| [`servidor-jefe/`](servidor-jefe)            | Servidor Node que entrega el juego y conecta el chat de EL JEFE con Gemini sin exponer la clave. Opcional. Su personalidad y reglas están en `prompt-jefe.md`. |
| [`api/`](api) y [`vercel.json`](vercel.json) | El mismo chat como funciones serverless de Vercel (reutilizan `servidor-jefe/lib/`) y la configuración del despliegue.                       |
| [`agente-el-jefe/`](agente-el-jefe)          | Fuente única de las instrucciones de EL JEFE y paquete del agente de Microsoft 365 Copilot.                                                  |
| [`pruebas/`](pruebas)                        | Pruebas unitarias (`unit/`, en Node) y pruebas en el navegador (`e2e/`).                                                                     |
| [`herramientas/`](herramientas)              | Scripts: generar `nido.html` (el juego en un solo archivo, con audio), los efectos de sonido y los PNG de los enemigos.                      |
| [`diseno/`](diseno)                          | Arte original y PNG de los enemigos.                                                                                                         |
| [`docs/`](docs)                              | Manual de usuario, arquitectura, guía para contribuir y guion del narrador.                                                                  |


## Comandos

Requisitos: **Node.js 20.6 o superior**. Instala una vez con `npm install` (en la raíz y, para el servidor, en `servidor-jefe/`).


| Comando                                  | Qué hace                                                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm start`                              | Juego + chat en `http://localhost:3000` (el puerto se cambia con `PORT`).                                   |
| `GEMINI_API_KEY=<clave> npm start`       | Igual, con EL JEFE conversando con IA. Sin clave, el juego funciona completo con respuestas predefinidas.   |
| `npm run dev:web`                        | Igual, y publica también las pruebas del navegador en `/__pruebas/`.                                        |
| `npm test`                               | Todas las pruebas unitarias y del servidor (sin red, sin clave, sin gastar cuota).                          |
| `npm run html`                           | Genera `nido.html`: el juego en un solo archivo (unos 38 MB) con música y narración incluidas.             |
| `npm run agente`                         | Regenera el agente de Copilot y el prompt del servidor desde `agente-el-jefe/instrucciones.md`.             |

La clave se consigue gratis en [Google AI Studio](https://aistudio.google.com/apikey). No se sube al repositorio: va en `servidor-jefe/.env` (hay un ejemplo en `.env.example`) o en las variables de entorno del hosting.

## Publicarlo en Vercel

El repositorio ya trae `vercel.json` y `api/jefe.js` / `api/jefe/salud.js`: el juego se sirve como sitio estático (`src/`) y el chat corre como función serverless.

1. Verifica que el **directorio raíz** sea la raíz del repositorio (no `servidor-jefe/`).
2. Define la variable de entorno `GEMINI_API_KEY` con tu clave de Google AI Studio.
3. Despliega. Sin la clave, el juego funciona igual y el chat usa respuestas predefinidas.

## Para quien va a tocar el código

1. Lee [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md): cómo está organizado, el flujo de un hábito marcado y el formato de lo que se guarda.
2. Lee [docs/CONTRIBUIR.md](docs/CONTRIBUIR.md): cómo agregar un hábito, un nivel o una sección, y cómo verificar que nada se rompió.

## Pendientes conocidos

- **Contenido por verificar** antes de un uso público: las cifras de la portada (63 %, 1.092 ha), la fecha de la Circular de MinAmbiente, la cifra de la OMM y los consejos de seguridad con la gestión del riesgo municipal.
- **Ranking entre dispositivos:** hoy la familia comparte un dispositivo (todo se guarda en `localStorage`). Sincronizar requiere un servidor con base de datos.
- **APK de Android:** propuesta futura (podría generarse con PWABuilder, Bubblewrap o Capacitor a partir de la PWA ya incluida). El botón de la portada es solo una propuesta visual.
- **Herramientas de IA:** Claude Code (Anthropic) se usó para programar, probar y documentar el juego; el chat de EL JEFE usa Gemini (Google AI Studio).

## Cómo ver o probar el producto

- **Demo web:** el sitio se publica con Vercel (ver arriba); anote su dirección en la tabla del inicio. Para la demo en GitHub Pages, copie el juego en `docs/` con un `index.html`.
- **Archivos pesados** (video del pitch, builds, audio): van en el Release **entrega-zonal** (botón *Releases*, a la derecha).
- **Ejecutarlo:** `npm start` y abra `http://localhost:3000`; o genere `nido.html` con `npm run html` y ábralo con doble clic (suena la música y EL JEFE narra con su voz; en algunos navegadores el sonido empieza con el primer toque en la pantalla).

## Créditos de recursos de terceros


| Recurso                                     | Autor                | Licencia o autorización                           |
| ------------------------------------------- | -------------------- | ------------------------------------------------- |
| Tipografía Orbitron                         | Matt McInerney       | SIL Open Font License 1.1 (Google Fonts)          |
| Tipografía Poppins                          | Indian Type Foundry  | SIL Open Font License 1.1 (Google Fonts)          |
| `@google/genai` (chat de EL JEFE)           | Google               | Apache-2.0                                        |
| Logos de UNAD y de las Olimpiadas Unadistas | UNAD                 | Proporcionados por la organización de la maratón  |

Los efectos de sonido se sintetizan en el propio juego. La música de fondo son tres pistas en `src/assets/audio/musica/` (portada, retos y narrativa). **Por confirmar por el equipo antes de publicar:** autoría y licencia de la música de fondo, y autoría y herramienta de las ilustraciones (EL JEFE, salvadores y enemigos) y de la voz de la narración (`src/assets/audio/narrador/`).

## Equipo

Natalia Elizabeth Pérez, Henrry Borrero, Jaime Jose Garcia, Nelson Serna y Catalia Ospina, con la estudiante semillerista Valentina Rengifo — ARCADE.

## Derechos

Todos los derechos reservados a sus autores. Publicado por la Universidad Nacional Abierta y a Distancia (UNAD) con autorización de los autores, conforme a la sección 7 del formato de identificación de la maratón.
