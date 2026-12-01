# Guion del narrador · EL JEFE

Texto exacto de cada **audio de la narración** de EL JEFE, la que se escucha en el panel **«¿Tu familia está lista?»** al pulsar **Entrar al juego**. Sirve para ensayar, revisar con el equipo o **volver a grabar con una voz real o más natural** (una locución por audio).

> Este documento se **genera** desde los textos del juego (`src/js/datos/caso.js`): no lo edites a mano. Cambia la historia en ese archivo y ejecuta `npm run guion`.

## Cómo funciona la voz hoy

- **Audios incluidos:** 12 archivos de **voz grabada** en `src/assets/audio/narrador/` (formato Ogg Vorbis), uno por escena y versión. El texto exacto de cada uno está en este guion.
- **El juego reproduce el archivo de la escena** (busca `.mp3`, luego `.ogg`, luego `.wav`). **Si no existe, usa la voz sintética del navegador** (botón «Escuchar a EL JEFE»), que lee el mismo texto.
- **Velocidad:** el panel tiene un selector «Velocidad de la voz» (Normal, Más rápida, Rápida) que se aplica a los audios y a la voz del navegador.
- **Cambiar una voz:** graba de nuevo la escena y guárdala **con el mismo nombre** (por ejemplo `narrador-03-caso.ogg`), reemplazando el archivo. No hay que tocar código.
- Todo el texto está en **condicional** («podría», «puede»): son consecuencias posibles, no certezas. El caso se presenta siempre como **ilustrativo**, no como pronóstico ni alerta oficial.

## Resumen de los audios

| N.º | Escena | Archivo (sin extensión) | Duración |
|---|---|---|---|
| 01 | ¿Tu familia está lista? | `narrador-01-pregunta` | 31 s |
| 02 | Tantos retos a la vez | `narrador-02-frentes` | 29 s |
| 03 | Un jueves en Dosquebradas | `narrador-03-caso` | 1 min 2 s |
| 04 | Si se prepara… y si no · sin prepararse | `narrador-04-consecuencias-sin-prepararse` | 1 min 14 s |
| 05 | Si se prepara… y si no · preparada | `narrador-04-consecuencias-preparada` | 1 min 12 s |
| 06 | El reto para tu familia | `narrador-05-reto` | 39 s |
| 07 | Tu familia hoy · 0 frentes | `narrador-06-estado-0-frentes` | 6 s |
| 08 | Tu familia hoy · 1 frentes | `narrador-06-estado-1-frentes` | 7 s |
| 09 | Tu familia hoy · 2 frentes | `narrador-06-estado-2-frentes` | 7 s |
| 10 | Tu familia hoy · 3 frentes | `narrador-06-estado-3-frentes` | 6 s |
| 11 | Tu familia hoy · 4 frentes | `narrador-06-estado-4-frentes` | 7 s |
| 12 | Tu familia hoy · 5 frentes | `narrador-06-estado-5-frentes` | 8 s |

**Recorrido típico** (una versión por escena): unos **4 min 1 s**.

**Recomendaciones para grabar con voz real:** tono cercano y sereno (es un asesor, no un locutor de noticias); un solo narrador para toda la serie; pausas de medio segundo entre párrafos; sin música de fondo (el juego ya tiene efectos de sonido, en `src/assets/audio/`); WAV o MP3 de 44,1 kHz mono, normalizado al mismo nivel.

---

## 01 · ¿Tu familia está lista?

**Escena:** La pregunta  ·  **Se ve en pantalla:** «¿Tu familia está lista?»

**Cómo decirlo:** Cálido y seguro, como quien abre una conversación importante. Pausa corta antes de «Pero hay algo que sí está en tus manos»: es el giro de la escena.

- **Archivo:** `narrador-01-pregunta.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-01-pregunta.txt`
- **Duración:** 31 s (medida) · 98 palabras

**Texto a leer:**

> Hola, soy EL JEFE. Hay cosas que ninguna familia puede controlar: cuándo llega un fenómeno natural, qué tan fuerte es o cuánto dura. Pero hay algo que sí está en tus manos: cómo llegan ustedes a ese día. Esa es la pregunta de este juego.
>
> No lo controlas: Cuándo llega el fenómeno; Qué tan fuerte es; Cuánto dura; Qué barrio o vereda golpea primero.
>
> Sí lo controlas: Cuánta agua tienen guardada; Si saben dónde cerrar el gas, el agua y la luz; Si hay una ruta y un punto de encuentro; Si la mochila de emergencia está lista.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Hola, soy el Jefe. Hay cosas que ninguna familia puede controlar: cuándo llega un fenómeno natural, qué tan fuerte es o cuánto dura. Pero hay algo que sí está en tus manos: cómo llegan ustedes a ese día. Esa es la pregunta de este juego.
>
> No lo controlas: Cuándo llega el fenómeno; Qué tan fuerte es; Cuánto dura; Qué barrio o vereda golpea primero.
>
> Sí lo controlas: Cuánta agua tienen guardada; Si saben dónde cerrar el gas, el agua y la luz; Si hay una ruta y un punto de encuentro; Si la mochila de emergencia está lista.

</details>

---

## 02 · Tantos retos a la vez

**Escena:** Los frentes  ·  **Se ve en pantalla:** «Tantos retos a la vez»

**Cómo decirlo:** Ritmo ágil al enumerar los cinco frentes, sin dramatizar. Un respiro entre cada nivel.

- **Archivo:** `narrador-02-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-02-frentes.txt`
- **Duración:** 29 s (medida) · 80 palabras

**Texto a leer:**

> Cuando algo así golpea, no viene solo: llegan varios retos juntos. Con El Niño en la Zona Occidente y Dosquebradas eso no es raro. Por eso el juego tiene cinco niveles: uno por cada frente que tu familia necesita cubrir.
>
> agua: El agua baja y los acueductos se tensionan.
>
> energia: La energía se pone a prueba.
>
> calor: El calor aprieta, sobre todo al mediodía.
>
> fuego: El pasto seco hace que una chispa crezca.
>
> sismo: La tierra puede moverse sin avisar.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Cuando algo así golpea, no viene solo: llegan varios retos juntos. Con El Niño en la Zona Occidente y Dosquebradas eso no es raro. Por eso el juego tiene cinco niveles: uno por cada frente que tu familia necesita cubrir.
>
> agua: El agua baja y los acueductos se tensionan.
>
> energia: La energía se pone a prueba.
>
> calor: El calor aprieta, sobre todo al mediodía.
>
> fuego: El pasto seco hace que una chispa crezca.
>
> sismo: La tierra puede moverse sin avisar.

</details>

---

## 03 · Un jueves en Dosquebradas

**Escena:** Caso hipotético  ·  **Se ve en pantalla:** «Un jueves en Dosquebradas»

**Cómo decirlo:** Tono de relato: concreto y con ritmo, como contando una historia. Marca cada hora con una pausa breve. Aclara con naturalidad que el caso es ilustrativo.

- **Archivo:** `narrador-03-caso.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-03-caso.txt`
- **Duración:** 1 min 2 s (medida) · 183 palabras

**Texto a leer:**

> Te cuento un caso inventado, pero muy posible. Una familia de Dosquebradas, en plena temporada de El Niño, vive un solo jueves. Fíjate en cada momento y piensa: ¿qué haría tu familia?
>
> Escenario ilustrativo: no es un pronóstico ni una alerta oficial. Sirve para imaginar qué pasaría en tu casa.
>
> A las 6:30 a. m.. No sale agua. Llevan semanas sin llover y el acueducto comunitario raciona el servicio. Abren la llave y solo sale un hilo.
>
> A las 11:30 a. m.. El calor aprieta. La temperatura sube y la abuela se marea al volver del mercado, justo en las horas de más calor.
>
> A las 3:00 p. m.. Humo en la ladera. Una colilla cae en un pastizal seco de la ladera cercana y el fuego avanza con el viento.
>
> A las 7:30 p. m.. Se va la luz. La demanda de energía sube y llega un apagón. El celular está al 8 %.
>
> A las 11:40 p. m.. La tierra se mueve. Un temblor sorprende a la familia mientras duerme. En el Eje Cafetero los sismos son parte de la vida.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Te cuento un caso inventado, pero muy posible. Una familia de Dosquebradas, en plena temporada de El Niño, vive un solo jueves. Fíjate en cada momento y piensa: ¿qué haría tu familia?
>
> Escenario ilustrativo: no es un pronóstico ni una alerta oficial. Sirve para imaginar qué pasaría en tu casa.
>
> A las 6 y 30 de la mañana. No sale agua. Llevan semanas sin llover y el acueducto comunitario raciona el servicio. Abren la llave y solo sale un hilo.
>
> A las 11 y 30 de la mañana. El calor aprieta. La temperatura sube y la abuela se marea al volver del mercado, justo en las horas de más calor.
>
> A las 3 y 00 de la tarde. Humo en la ladera. Una colilla cae en un pastizal seco de la ladera cercana y el fuego avanza con el viento.
>
> A las 7 y 30 de la noche. Se va la luz. La demanda de energía sube y llega un apagón. El celular está al 8 por ciento.
>
> A las 11 y 40 de la noche. La tierra se mueve. Un temblor sorprende a la familia mientras duerme. En el Eje Cafetero los sismos son parte de la vida.

</details>

---

## 04 · Si se prepara… y si no

**Escena:** Las consecuencias  ·  **Se ve en pantalla:** «Si se prepara… y si no»

**Cómo decirlo:** Dos audios con el mismo texto base. El de «sin prepararse» es serio, sin alarmismo ni dramatismo; el de «preparada» es tranquilo y esperanzador.

### sin prepararse

- **Archivo:** `narrador-04-consecuencias-sin-prepararse.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-04-consecuencias-sin-prepararse.txt`
- **Duración:** 1 min 14 s (medida) · 220 palabras

**Texto a leer:**

> Mira lo que cambia en cada momento. Cambia el botón para ver los dos finales: la misma familia, el mismo día, pero una llegó preparada y la otra no.
>
> Esto puede pasar si la familia no se prepara.
>
> A las 6:30 a. m.. No sale agua. Sin agua guardada, la familia podría pasar horas sin agua para beber, cocinar y asearse. Tocaría comprarla a último momento, y con la higiene descuidada es más fácil enfermarse.
>
> A las 11:30 a. m.. El calor aprieta. Sin el hábito de hidratarse ni de buscar sombra, el cuerpo no aguanta: mareo y golpe de calor, que pega más fuerte a adultos mayores, niños y mascotas.
>
> A las 3:00 p. m.. Humo en la ladera. Sin prevención ni plan, nadie sabe por dónde salir ni dónde está el extintor. Se pierde tiempo, alguien vuelve por objetos y crece el riesgo de lesiones y de perderlo todo.
>
> A las 7:30 p. m.. Se va la luz. A oscuras, sin linterna ni pilas, con la nevera sin frío y el celular sin batería: sin forma de comunicarse ni de enterarse de lo que pasa.
>
> A las 11:40 p. m.. La tierra se mueve. Sin zona segura, ruta ni mochila se improvisa: objetos que caen, confusión en la salida y sin documentos, medicinas ni agua a la mano.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Mira lo que cambia en cada momento. Cambia el botón para ver los dos finales: la misma familia, el mismo día, pero una llegó preparada y la otra no.
>
> Esto puede pasar si la familia no se prepara.
>
> A las 6 y 30 de la mañana. No sale agua. Sin agua guardada, la familia podría pasar horas sin agua para beber, cocinar y asearse. Tocaría comprarla a último momento, y con la higiene descuidada es más fácil enfermarse.
>
> A las 11 y 30 de la mañana. El calor aprieta. Sin el hábito de hidratarse ni de buscar sombra, el cuerpo no aguanta: mareo y golpe de calor, que pega más fuerte a adultos mayores, niños y mascotas.
>
> A las 3 y 00 de la tarde. Humo en la ladera. Sin prevención ni plan, nadie sabe por dónde salir ni dónde está el extintor. Se pierde tiempo, alguien vuelve por objetos y crece el riesgo de lesiones y de perderlo todo.
>
> A las 7 y 30 de la noche. Se va la luz. A oscuras, sin linterna ni pilas, con la nevera sin frío y el celular sin batería: sin forma de comunicarse ni de enterarse de lo que pasa.
>
> A las 11 y 40 de la noche. La tierra se mueve. Sin zona segura, ruta ni mochila se improvisa: objetos que caen, confusión en la salida y sin documentos, medicinas ni agua a la mano.

</details>

### preparada

- **Archivo:** `narrador-04-consecuencias-preparada.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-04-consecuencias-preparada.txt`
- **Duración:** 1 min 12 s (medida) · 197 palabras

**Texto a leer:**

> Mira lo que cambia en cada momento. Cambia el botón para ver los dos finales: la misma familia, el mismo día, pero una llegó preparada y la otra no.
>
> Esto pasa si la familia sí se prepara.
>
> A las 6:30 a. m.. No sale agua. Tenían agua en recipientes limpios y tapados, y ya cuidaban cada gota. El día arranca sin sobresaltos.
>
> A las 11:30 a. m.. El calor aprieta. Evitaron el sol entre las 11:00 y las 16:00, hay agua fresca y ropa clara, y saben qué hacer si alguien se marea: sombra, agua y llamar al 123.
>
> A las 3:00 p. m.. Humo en la ladera. No hicieron quemas ni dejaron colillas, tenían la salida acordada y el 123 anotado. Salen a tiempo, sin volver por objetos, y avisan a Bomberos.
>
> A las 7:30 p. m.. Se va la luz. Tenían linterna y radio con pilas, y los equipos cargados porque cuidaban el consumo. La familia sigue informada y tranquila.
>
> A las 11:40 p. m.. La tierra se mueve. Muebles asegurados, zapatos y linterna junto a la cama, ruta ensayada y mochila lista: se agachan, se cubren, se sujetan y salen al punto de encuentro.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Mira lo que cambia en cada momento. Cambia el botón para ver los dos finales: la misma familia, el mismo día, pero una llegó preparada y la otra no.
>
> Esto pasa si la familia sí se prepara.
>
> A las 6 y 30 de la mañana. No sale agua. Tenían agua en recipientes limpios y tapados, y ya cuidaban cada gota. El día arranca sin sobresaltos.
>
> A las 11 y 30 de la mañana. El calor aprieta. Evitaron el sol entre las 11:00 y las 16:00, hay agua fresca y ropa clara, y saben qué hacer si alguien se marea: sombra, agua y llamar al uno, dos, tres.
>
> A las 3 y 00 de la tarde. Humo en la ladera. No hicieron quemas ni dejaron colillas, tenían la salida acordada y el uno, dos, tres anotado. Salen a tiempo, sin volver por objetos, y avisan a Bomberos.
>
> A las 7 y 30 de la noche. Se va la luz. Tenían linterna y radio con pilas, y los equipos cargados porque cuidaban el consumo. La familia sigue informada y tranquila.
>
> A las 11 y 40 de la noche. La tierra se mueve. Muebles asegurados, zapatos y linterna junto a la cama, ruta ensayada y mochila lista: se agachan, se cubren, se sujetan y salen al punto de encuentro.

</details>

---

## 05 · El reto para tu familia

**Escena:** El reto  ·  **Se ve en pantalla:** «El reto para tu familia»

**Cómo decirlo:** Cercano y motivador, sin regañar. Cierra con firmeza amable en la última frase.

- **Archivo:** `narrador-05-reto.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-05-reto.txt`
- **Duración:** 39 s (medida) · 126 palabras

**Texto a leer:**

> No te cuento esto para asustarte. Cada una de esas consecuencias se evita con hábitos pequeños, de los que ya haces en el juego. Mi reto para ti: que tu familia cubra los cinco frentes antes de que el caso deje de ser un cuento.
>
> No sale agua: Guarda agua en recipientes tapados, cierra la llave y repara las fugas.
>
> El calor aprieta: Hidrátate, busca sombra y cuida a quienes más lo necesitan.
>
> Humo en la ladera: Cero quemas, revisa la estufa y el gas, y acuerda la salida y el punto de encuentro.
>
> Se va la luz: Apaga lo que no usas, desconecta cargadores y deja lista una linterna.
>
> La tierra se mueve: Asegura los muebles, ensaya la ruta de evacuación y arma la mochila.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> No te cuento esto para asustarte. Cada una de esas consecuencias se evita con hábitos pequeños, de los que ya haces en el juego. Mi reto para ti: que tu familia cubra los cinco frentes antes de que el caso deje de ser un cuento.
>
> No sale agua: Guarda agua en recipientes tapados, cierra la llave y repara las fugas.
>
> El calor aprieta: Hidrátate, busca sombra y cuida a quienes más lo necesitan.
>
> Humo en la ladera: Cero quemas, revisa la estufa y el gas, y acuerda la salida y el punto de encuentro.
>
> Se va la luz: Apaga lo que no usas, desconecta cargadores y deja lista una linterna.
>
> La tierra se mueve: Asegura los muebles, ensaya la ruta de evacuación y arma la mochila.

</details>

---

## 06 · Tu familia hoy

**Escena:** Tu estado  ·  **Se ve en pantalla:** «Tu familia hoy»

**Cómo decirlo:** Seis audios cortos, uno por cada cantidad de frentes cubiertos (0 a 5). Siempre animado: lo que falta es una oportunidad, no un reproche. El audio solo lee el mensaje; la lista de frentes se ve en pantalla.

### 0 frentes

- **Archivo:** `narrador-06-estado-0-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-06-estado-0-frentes.txt`
- **Duración:** 6 s (medida) · 18 palabras

**Texto a leer:**

> Todavía no cubres ningún frente. Empieza hoy con un solo hábito: ganar tu primera jugada ya cubre uno.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Todavía no cubres ningún frente. Empieza hoy con un solo hábito: ganar tu primera jugada ya cubre uno.

</details>

### 1 frentes

- **Archivo:** `narrador-06-estado-1-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-06-estado-1-frentes.txt`
- **Duración:** 7 s (medida) · 25 palabras

**Texto a leer:**

> Vas bien: ya cubres 1 de 5 frentes. Cada frente que falta es un momento del caso en el que tu familia tendría que improvisar.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Vas bien: ya cubres 1 de 5 frentes. Cada frente que falta es un momento del caso en el que tu familia tendría que improvisar.

</details>

### 2 frentes

- **Archivo:** `narrador-06-estado-2-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-06-estado-2-frentes.txt`
- **Duración:** 7 s (medida) · 25 palabras

**Texto a leer:**

> Vas bien: ya cubres 2 de 5 frentes. Cada frente que falta es un momento del caso en el que tu familia tendría que improvisar.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> Vas bien: ya cubres 2 de 5 frentes. Cada frente que falta es un momento del caso en el que tu familia tendría que improvisar.

</details>

### 3 frentes

- **Archivo:** `narrador-06-estado-3-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-06-estado-3-frentes.txt`
- **Duración:** 6 s (medida) · 18 palabras

**Texto a leer:**

> ¡Casi! Cubres 3 de 5 frentes. Cierra el que falta y tu familia llega lista a ese jueves.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> ¡Casi! Cubres 3 de 5 frentes. Cierra el que falta y tu familia llega lista a ese jueves.

</details>

### 4 frentes

- **Archivo:** `narrador-06-estado-4-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-06-estado-4-frentes.txt`
- **Duración:** 7 s (medida) · 18 palabras

**Texto a leer:**

> ¡Casi! Cubres 4 de 5 frentes. Cierra el que falta y tu familia llega lista a ese jueves.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> ¡Casi! Cubres 4 de 5 frentes. Cierra el que falta y tu familia llega lista a ese jueves.

</details>

### 5 frentes

- **Archivo:** `narrador-06-estado-5-frentes.ogg` (también sirve `.mp3` u `.ogg`) · **Texto:** `narrador-06-estado-5-frentes.txt`
- **Duración:** 8 s (medida) · 21 palabras

**Texto a leer:**

> ¡Tu familia cubre los cinco frentes! Ahora lo importante es mantenerlo: la preparación se repite, no se hace una sola vez.

<details><summary>Cómo lo pronuncia la voz sintética (horas, %, 123…)</summary>

> ¡Tu familia cubre los cinco frentes! Ahora lo importante es mantenerlo: la preparación se repite, no se hace una sola vez.

</details>

