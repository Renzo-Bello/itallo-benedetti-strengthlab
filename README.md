# Itallo Benedetti Gomez · StrengthLab

Tres días: empujes, tirón y pierna + brazos. Bicicleta estática 15 minutos al terminar, con opción de omitirla por molestias. Fotos IA conservadas y mapas musculares esquemáticos por ejercicio.

Plantilla basada en Ignacio. La selección y dosificación deben ser revisadas por el entrenador, especialmente pierna, cuyas repeticiones quedan por pautar. No se publica el diagnóstico del atleta. El aviso general de actividad según tolerancia se basa en https://www.orthoinfo.org/diseases--conditions/shin-splints.

Editar pauta permite definir series, repeticiones, RIR y videos. Crear enlace para Itallo transmite la pauta al destinatario sin cuenta. Registros locales con almacenamiento separado de Ignacio. Exportación JSON, CSV y PDF.

Los mapas muestran grupos principales de forma esquemática, no una medición de activación. Imágenes y especificaciones: IMAGES.md. GitHub Pages: main / raíz.

## Revisión de semana 1
Press militar con mancuernas; predicador unilateral. Tirón: jalón 1×8 + 3×10, remo polea abierto 3×8, remo unilateral 3×10 y curl inclinado 3×8 conservado. Tríceps V: 1×8 + 2×10.
RIR 1 en multiarticulares y F en aislados durante los primeros siete días desde Inicio del programa. Las sesiones posteriores quedan sin RIR pautado. Las sesiones ya registradas conservan su fotografía de la pauta; las vacías se actualizan. La dosificación de pierna sigue por pautar.

## Mes 2 · semanas 5 a 8
Pauta propia por semana en `month2.js`, armada desde la Semana 4 del Mes 1 (27 nov – 3 dic 2026). Cada serie trae repeticiones, kg sugeridos y RIR; el registro los muestra en la columna Objetivo y el reporte semanal los incluye. Progresión doble: una semana sube la carga y la siguiente las repeticiones con esa carga. Multiarticulares a RIR 1 (top sets a RIR 0 en la Semana 4) y aislados al fallo.
Nuevos: encogimientos con mancuernas (trapecio) en el Día 2 y elevación de talones de pie (gemelo) en el Día 3. La Semana 1 fija su carga con RIR 2; no tienen foto todavía. «Editar pauta» sigue editando el Mes 1; los videos que pegue el entrenador también llegan a los Meses 2 y 3.

## Mes 3 · semanas 9 a 12
Pauta propia por semana en `month3.js`, con los mismos ejercicios del Mes 2. Parte de los kg pautados en la Semana 4 del Mes 2, no de registros reales. Semana 1 de descarga (menos series, RIR 2–3), Semana 2 retoma las cargas, Semana 3 suma repeticiones o carga y Semana 4 sube la carga con top sets a RIR 0. Encogimientos y talones van sin kg sugeridos. El modo Casa no cambia con el mes.
Para agregar otro mes, crea su archivo, súmalo a `MONTH_PLANS` y añade su botón en Reporte (`index.html`).

## Modo Casa

En Registro, «¿Dónde entrenas hoy?» cambia entre **Gimnasio** (la rutina de siempre) y **Casa**, con los mismos tres días adaptados a mancuernas y bandas elásticas, sin banco ni máquinas. La pauta de casa está en `home.js` y es igual todas las semanas: RIR 1 en multiarticulares y F en aislados, sin kg sugeridos. «Editar pauta» solo edita el Mes 1 de gimnasio.

Los días 0–2 de los registros son de gimnasio y los 3–5 de casa; cambiar de lugar no mueve registros. En el resumen semanal, un día hecho en casa cuenta como ese mismo día de la rutina. El historial y los reportes indican el lugar. Los ejercicios con banda aún no tienen foto. Con bandas se registran los kg que indique la banda, o 0.

## Cambio de ejercicio

En Registro, «Cambiar ejercicio» pide un motivo y ofrece variantes que trabajan los mismos músculos, en orden de parecido. Con poco tiempo van primero los equipos que no requieren cargar discos. El cambio vale solo para esa sesión, conserva series, repeticiones y RIR, y está disponible antes de registrar series. Los kg sugeridos de los Meses 2 y 3 no se trasladan, porque eran del ejercicio original. El ejercicio original y el motivo aparecen en el historial, el reporte semanal (PDF y CSV). En Casa las variantes solo usan mancuernas y bandas. Las listas están en `exercise-swaps.js`. Para no invalidar registros guardados, cambia el orden o añade opciones en lugar de quitarlas. Las variantes que no forman parte de la pauta se muestran sin foto ni video.

## Recordatorios

La sección Avisos tiene tres avisos con botón «Añadir al calendario». La app crea el archivo de calendario en el teléfono, que avisa aunque la app esté cerrada:

- **Entrenamiento:** Itallo elige sus 3 días y su hora. Avisa 30 minutos antes y a la hora, con la sesión que toca. Los días se guardan con sus registros y viajan en la copia de seguridad.
- **Pasos:** todos los días a las 19:00, con la meta de 10.000 pasos. La app no cuenta los pasos.
- **Videollamada con Renzo:** cada 30 días desde el miércoles 6 de enero de 2027. Sin hora fija es un evento de todo el día, con aviso el día antes y ese mismo día a las 09:00.

Para poner hora o enlace de Meet, o cambiar la fecha o la hora de los pasos, edita `reminders-config.js`. Los avisos ya añadidos no se actualizan solos: hay que borrar la serie anterior del calendario y volver a añadirla. En iPhone se añaden desde Safari.
