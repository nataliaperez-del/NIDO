# NIDO · ¿Y si pasa hoy?

**N**os · **I**nformamos · **D**ecidimos · **O**rganizamos — en familia.

Juego serio de **ARCADE** (Olimpiadas Unadistas) para que las familias de la **Zona Occidente y Dosquebradas** creen hábitos diarios frente a El Niño y otros desastres. App web responsive e instalable (PWA), que funciona sin conexión.

> Prototipo. El juego no es un sistema de alertas: ante una emergencia real, ponte a salvo y llama al **123**.

## Cómo usarlo

**Opción 1 — un solo archivo:** abre `nido.html` con doble clic. No necesita instalar nada.

**Opción 2 — con servidor** (necesario para instalarlo como app y para el chat con IA):

```bash
cd servidor-jefe && npm install && cd ..    # solo la primera vez (requiere Node.js 20.6 o superior)
npm start                                    # abre http://localhost:3000
```

Sin clave de la API, EL JEFE responde con frases predefinidas y el juego funciona completo. Para activar la IA, define la variable de entorno `ANTHROPIC_API_KEY` antes de `npm start`; el puerto se cambia con `PORT`.

## Qué contiene

| Carpeta / archivo | Qué es |
|---|---|
| `nido.html` | El juego completo en un solo archivo. |
| `src/` | El juego: página, estilos, código, imágenes y la narración de EL JEFE (`src/assets/audio/narrador/`). |
| `servidor-jefe/` | Servidor que entrega el juego y conecta el chat de EL JEFE con la IA sin exponer la clave. |
| `agente-el-jefe/EL-JEFE-agente.zip` | Paquete del agente EL JEFE para Microsoft Copilot. |
| `docs/MANUAL_DE_USUARIO.md` | Manual para jugadores. |

Equipo: Natalia Elizabeth Pérez, Henrry Borrero, Jaime Jose Garcia, Nelson Serna y Catalia Ospina, con la estudiante semillerista Valentina Rengifo.
