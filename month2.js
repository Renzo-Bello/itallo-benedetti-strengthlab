'use strict';
// Mes 2 (semanas 5 a 8 del programa). Cada semana trae su pauta: repeticiones,
// kg sugeridos y RIR por serie, calculados desde la Semana 4 de Itallo
// (27 nov – 3 dic 2026). Las sesiones ya registradas conservan su pauta.
//
// Progresión doble: en una semana sube la carga y en la siguiente las repeticiones
// con esa carga. Si no completa las repeticiones con el RIR pautado, repite la carga.
// Multiarticulares a RIR 1 (top sets a RIR 0 en la Semana 4), aislados al fallo.
// Trapecio y gemelo son nuevos: la Semana 1 fija la carga (RIR 2) y luego progresan.
const MONTH2 = (() => {
 const block = (type, sets, reps, kg) => ({type, sets, reps, kg: kg === undefined ? '' : String(kg)});
 const T = (reps, kg) => block('Top set', 1, reps, kg);
 const B = (sets, reps, kg) => block('Back off', sets, reps, kg);
 const M = (sets, reps, kg) => block('Main', sets, reps, kg);
 // rir: un valor para todas las series, o [top set, resto].
 const week = (blocks, rir) => ({blocks, rir});

 const FOCUS = [
  'Cargas nuevas según tu Semana 4',
  'Misma carga, más repeticiones',
  'Sube la carga',
  'Semana exigente: top sets a RIR 0',
 ];

 const NEW = {
  encogimientos: {
   name: 'Encogimientos con mancuernas',
   note: 'Trapecio. Sube los hombros hacia las orejas, pausa 1–2 s arriba y baja lento, sin girar los hombros. Registra los kg por mancuerna. Semana 1: elige una carga que te deje 2 repeticiones en reserva y anótala; desde ahí, súbela cuando completes el tope de repeticiones en todas las series.',
  },
  gemelos: {
   name: 'Elevación de talones de pie',
   note: 'Gemelo. En máquina de pie, o en la prensa o el hack squat si no hay máquina. Pausa de 2 s abajo con el talón estirado y 1 s arriba. Semana 1: elige una carga que te deje 2 repeticiones en reserva y anótala; desde ahí, súbela cuando completes el tope de repeticiones en todas las series.',
  },
 };

 const legNote = 'Recorrido cómodo y controlado. Detén el ejercicio si aparece dolor.';
 const NOTES = {
  'remo-unilateral': 'Por lado. Usa mancuerna o máquina unilateral y registra los kg por lado.',
  'predicador-unilateral': 'Por brazo. Registra los kg de la mancuerna.',
  hack: legNote, 'leg-extension': legNote, 'leg-curl': legNote, aductores: legNote,
 };

 // Semana 4 del Mes 1 → punto de partida de cada ejercicio (anotado al lado).
 const DAYS = [
  {subtitle: 'Pecho · hombros · tríceps', exercises: {
   // 45×7 · 40×9, 40×8 (RIR 1)
   'press-pecho': [
    week([T('8', 45), B(2, '8', 40)], '1'),
    week([T('8', 45), B(2, '10', 40)], '1'),
    week([T('6', 50), B(2, '6–8', 45)], '1'),
    week([T('6', 50), B(2, '8', 45)], ['0', '1']),
   ],
   // 15×12, 11, 10 (F)
   peck: [
    week([M(3, '12', 15)], 'F'),
    week([M(3, '12–15', 15)], 'F'),
    week([M(4, '12–15', 15)], 'F'),
    week([M(3, '10–12', 17.5)], 'F'),
   ],
   // 21×6 · 18×8, 18×6 (RIR 1)
   'militar-mancuernas': [
    week([T('6', 21), B(2, '8', 18)], '1'),
    week([T('7', 21), B(2, '8–10', 18)], '1'),
    week([T('8', 21), B(2, '10', 18)], '1'),
    week([T('6', 24), B(2, '10', 18)], ['0', '1']),
   ],
   // 9×10, 10, 10 (F)
   laterales: [
    week([M(3, '12', 9)], 'F'),
    week([M(3, '12–15', 9)], 'F'),
    week([M(4, '12–15', 9)], 'F'),
    week([M(4, '15', 9)], 'F'),
   ],
   // 60×8 · 55×11, 10, 7 (F)
   'extension-triceps': [
    week([T('8', 60), B(3, '10', 55)], 'F'),
    week([T('10', 60), B(3, '10–12', 55)], 'F'),
    week([T('8', 65), B(3, '12', 55)], 'F'),
    week([T('8–10', 65), B(3, '8–10', 60)], 'F'),
   ],
  }},
  {subtitle: 'Espalda · trapecio · bíceps', exercises: {
   // 95×10 · 90×11, 10, 9 (RIR 1)
   jalon: [
    week([T('8', 100), B(3, '10', 90)], '1'),
    week([T('8', 100), B(3, '10–12', 90)], '1'),
    week([T('8', 105), B(3, '10', 95)], '1'),
    week([T('8–10', 105), B(3, '10', 95)], ['0', '1']),
   ],
   // 90×11 · 95×10, 10 (RIR 1)
   'remo-polea-abierto': [
    week([M(3, '8', 100)], '1'),
    week([M(3, '8–10', 100)], '1'),
    week([M(3, '8', 105)], '1'),
    week([M(3, '8–10', 105)], '1'),
   ],
   // 18×10, 10, 8 (RIR 1)
   'remo-unilateral': [
    week([M(3, '10', 18)], '1'),
    week([M(3, '10–12', 18)], '1'),
    week([M(3, '12', 18)], '1'),
    week([M(3, '8–10', 21)], '1'),
   ],
   // Nuevo: trapecio
   encogimientos: [
    week([M(3, '12–15')], '2'),
    week([M(3, '12–15')], '1'),
    week([M(4, '10–12')], '1'),
    week([M(4, '10–12')], '0'),
   ],
   // 12×9, 12×7, 9×7 (F)
   'inclinado-curl': [
    week([M(3, '8', 12)], 'F'),
    week([M(3, '8–10', 12)], 'F'),
    week([M(3, '10', 12)], 'F'),
    week([M(3, '10–12', 12)], 'F'),
   ],
  }},
  {subtitle: 'Piernas · gemelo · bíceps · tríceps', exercises: {
   // 65×10 · 70×8, 8 (RIR 1)
   hack: [
    week([M(3, '8', 70)], '1'),
    week([M(3, '10', 70)], '1'),
    week([M(3, '8', 75)], '1'),
    week([M(3, '10', 75)], '1'),
   ],
   // 25×12, 25×12, 30×11 (F)
   'leg-extension': [
    week([M(3, '10–12', 30)], 'F'),
    week([M(3, '12', 30)], 'F'),
    week([M(3, '12–15', 30)], 'F'),
    week([M(3, '10', 35)], 'F'),
   ],
   // 20×12, 11, 8 (F)
   'leg-curl': [
    week([M(3, '10', 20)], 'F'),
    week([M(3, '10–12', 20)], 'F'),
    week([M(3, '12', 20)], 'F'),
    week([M(3, '12–15', 20)], 'F'),
   ],
   // 21×14, 12, 11 (F)
   aductores: [
    week([M(3, '12–15', 21)], 'F'),
    week([M(3, '15', 21)], 'F'),
    week([M(4, '12–15', 21)], 'F'),
    week([M(4, '15', 21)], 'F'),
   ],
   // Nuevo: gemelo
   gemelos: [
    week([M(3, '12–15')], '2'),
    week([M(4, '12–15')], '1'),
    week([M(4, '10–12')], '1'),
    week([M(4, '10–12')], '0'),
   ],
   // 12×13, 11, 9 (F)
   'predicador-unilateral': [
    week([M(3, '8', 14)], 'F'),
    week([M(3, '10', 14)], 'F'),
    week([M(3, '10–12', 14)], 'F'),
    week([M(3, '8', 16)], 'F'),
   ],
   // 60×10 · 55×12, 60×10 (F)
   'triceps-v': [
    week([T('8', 65), B(2, '10', 60)], 'F'),
    week([T('10', 65), B(2, '10–12', 60)], 'F'),
    week([T('8', 70), B(2, '12', 60)], 'F'),
    week([T('8–10', 70), B(2, '10', 65)], 'F'),
   ],
  }},
 ];

 function targetRir(blocks, rir) {
  const [top, rest] = Array.isArray(rir) ? rir : [rir, rir];
  return blocks.flatMap(b => Array.from({length: b.sets}, () => (b.type === 'Top set' ? top : rest)));
 }

 // Pauta de un día (0–2) en una semana del Mes 2 (0–3). Nombre, foto y video vienen
 // de la rutina base, para que los videos que pauta el entrenador también lleguen aquí.
 // El Mes 3 (month3.js) arma sus días con la misma función.
 function build(days, notes, dayIndex, weekIndex) {
  const base = ROUTINE[dayIndex], spec = days[dayIndex], w = Math.max(0, Math.min(3, weekIndex));
  if (!base || !spec) return null;
  return {
   name: base.name,
   subtitle: spec.subtitle,
   exercises: Object.entries(spec.exercises).map(([id, weeks]) => {
    const source = base.exercises.find(e => e.id === id), extra = NEW[id];
    const {blocks, rir} = weeks[w];
    return {
     id,
     name: source ? source.name : extra.name,
     blocks: structuredClone(blocks),
     body: source ? source.body : false,
     note: notes[id] ?? NOTES[id] ?? (source ? source.note : extra.note),
     image: source ? source.image : '',
     targetRir: targetRir(blocks, rir),
     video: source ? source.video || '' : '',
    };
   }),
  };
 }

 const day = (dayIndex, weekIndex) => build(DAYS, NOTES, dayIndex, weekIndex);

 // Ejercicios del Mes 2 que no están en el Mes 1 (para el gráfico de progreso).
 function newExercises() {
  return DAYS.flatMap((_, d) => day(d, 0).exercises).filter(e => NEW[e.id]);
 }

 return {FOCUS, day, newExercises, build, T, B, M, week};
})();
