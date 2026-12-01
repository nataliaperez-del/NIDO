# Audios de «NIDO»

18 sonidos, uno por archivo, **nombrados por la parte del juego donde suenan** (`NN-parte-sonido.wav`).
Formato: WAV de 16 bits, mono, 44,1 kHz. Todos están normalizados al mismo nivel.

### Retos · marcar

| Archivo | Cuándo suena | Cómo suena | Duración |
|---|---|---|---|
| `01-retos-marcar-habito-bueno.wav` | Al marcar un hábito bueno | Campanita corta que sube de tono: «bien hecho». | 0.27 s |
| `02-retos-desmarcar.wav` | Al desmarcar un hábito o un descuido | Toque suave que baja un poco: deshacer. | 0.15 s |
| `03-retos-reconocer-descuido.wav` | Al reconocer un descuido («Lo hice hoy») | Golpe grave y áspero: el enemigo se fortalece. | 0.32 s |

### Combate · señal del salvador

| Archivo | Cuándo suena | Cómo suena | Duración |
|---|---|---|---|
| `04-combate-senal-agua-gotas.wav` | Nivel Agua: el salvador lanza su señal | Seis gotitas burbujeantes que suben de tono. | 0.43 s |
| `05-combate-senal-energia-rayo.wav` | Nivel Energía: el salvador lanza su señal | Descarga eléctrica con chasquidos. | 0.36 s |
| `06-combate-senal-calor-bruma.wav` | Nivel Calor: el salvador lanza su señal | Soplo fresco que se expande, como una bruma. | 0.66 s |
| `07-combate-senal-fuego-espuma.wav` | Nivel Fuego: el salvador lanza su señal | Tres siseos de espuma de extintor. | 0.48 s |
| `08-combate-senal-sismo-ondas.wav` | Nivel Sismo: el salvador lanza su señal | Retumbo grave de ondas de choque. | 0.71 s |

### Combate · impactos y caídas

| Archivo | Cuándo suena | Cómo suena | Duración |
|---|---|---|---|
| `09-combate-impacto-en-enemigo.wav` | La señal del salvador golpea al enemigo | Golpe seco con un destello de ruido. | 0.24 s |
| `10-combate-enemigo-derrotado.wav` | El enemigo cae (tercer hábito bueno) | Desintegración que baja de tono y termina en tres notas brillantes. | 1.07 s |
| `11-combate-ataque-del-enemigo.wav` | El enemigo lanza su ráfaga de brasas (descuido) | Crepitar de brasas con un zumbido que sube. | 0.36 s |
| `12-combate-golpe-en-salvador.wav` | La ráfaga golpea al salvador | Golpe sordo y metálico. | 0.23 s |
| `13-combate-salvador-cae.wav` | El salvador cae (tercer descuido) | Tono largo que se apaga hacia lo grave. | 0.81 s |

### Resultados de la jugada

| Archivo | Cuándo suena | Cómo suena | Duración |
|---|---|---|---|
| `14-resultado-victoria.wav` | Se abre «¡Jugada completada!» | Arpegio ascendente de cuatro notas. | 0.81 s |
| `15-resultado-insignia-nueva.wav` | Se abre «¡Jugada completada!» con una insignia nueva | El arpegio de la victoria más un destello agudo final. | 1.17 s |
| `16-resultado-derrota.wav` | Se abre «¡Tu salvador cayó!» | Tres notas que descienden, serias pero no dramáticas. | 1.04 s |

### Narrativa de EL JEFE

| Archivo | Cuándo suena | Cómo suena | Duración |
|---|---|---|---|
| `17-narrativa-abre-el-panel.wav` | Se abre el panel «¿Tu familia está lista?» | Barrido ascendente tipo «encendido» de un visor. | 0.41 s |
| `18-narrativa-cambio-de-escena.wav` | Al pasar de una escena a otra | Dos notitas rápidas: «clic» de interfaz. | 0.22 s |

## Cómo se usan

- **El juego no necesita estos archivos:** sintetiza los mismos sonidos al momento con Web Audio (`src/js/ui/sonido.js`), a partir
  del catálogo `src/js/datos/sonidos.js`. Por eso funciona sin conexión y pesa casi nada.
- **Para escucharlos o editarlos:** ábrelos con cualquier reproductor o editor de audio (Audacity, etc.).
- **Para sustituir uno por una grabación propia:** guárdala con el mismo nombre de archivo (mantén los 16 bits mono, o convierte a MP3/OGG
  si prefieres). Hoy el juego no lee estos archivos; avísanos si quieres que use los de esta carpeta en lugar de sintetizarlos.
- **Para cambiar un sonido:** edita sus capas en `src/js/datos/sonidos.js` y ejecuta `npm run audio`.

`catalogo.json` trae la misma tabla en formato de máquina (archivo, id en el código, parte, momento, descripción, duración).
