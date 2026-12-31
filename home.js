'use strict';
// Modo Casa: los mismos tres días de Itallo con mancuernas y bandas elásticas, sin banco ni máquinas.
// Los días 0–2 son Gimnasio (routine.js y month2.js) y los días 3–5 son Casa, así que
// cambiar de lugar no mueve ni reemplaza los registros del otro.
// Para ajustar la pauta edita HOME_DAYS: [ejercicio, series, repeticiones, RIR].
// Nombre, indicaciones y foto de cada ejercicio están en exercise-swaps.js.
const DAYS_PER_PLACE = ROUTINE.length;
const isHomeDay = index => index >= DAYS_PER_PLACE;
const dayInPlan = index => index % DAYS_PER_PLACE;
const placeName = index => (isHomeDay(index) ? 'Casa' : 'Gimnasio');
const sessionTitle = index => `${placeName(index)} · Día ${dayInPlan(index) + 1}`;
const dayTag = index => `D${dayInPlan(index) + 1}${isHomeDay(index) ? ' Casa' : ''}`;
const cardioName = index => (isHomeDay(index) ? 'Bicicleta o caminata' : 'Bicicleta estática');

const HOME_DAYS = [
  {subtitle: 'Pecho · hombros · tríceps', exercises: [
    ['press-suelo', 3, '8–12', '1'],
    ['aperturas-banda', 3, '12–15', 'F'],
    ['militar-mancuernas', 3, '8–10', '1'],
    ['laterales', 3, '12–15', 'F'],
    ['triceps-banda', 4, '10–15', 'F'],
  ]},
  {subtitle: 'Espalda · trapecio · bíceps', exercises: [
    ['jalon-banda', 4, '10–15', '1'],
    ['remo-banda', 3, '10–15', '1'],
    ['remo-mancuerna', 3, '10–12', '1'],
    ['encogimientos', 3, '12–15', '1'],
    ['curl-mancuernas', 3, '8–12', 'F'],
  ]},
  {subtitle: 'Piernas · gemelo · bíceps · tríceps', exercises: [
    ['sentadilla-goblet', 3, '8–12', '1'],
    ['extension-banda', 3, '12–15', 'F'],
    ['curl-femoral-banda', 3, '12–15', 'F'],
    ['aductor-banda', 3, '12–15', 'F'],
    ['gemelos-mancuernas', 3, '12–15', '1'],
    ['curl-concentrado', 3, '10–12', 'F'],
    ['triceps-mancuerna', 3, '10–12', 'F'],
  ]},
];
// La nota original habla de las semanas del Mes 2; en casa la pauta es fija.
const HOME_NOTES = {
  encogimientos: 'Sube los hombros hacia las orejas, pausa 1–2 s arriba y baja lento, sin girar los hombros. Registra los kg por mancuerna.',
};

function homeDay(index) {
  const {subtitle, exercises} = HOME_DAYS[index];
  return {name: ROUTINE[index].name, subtitle, exercises: exercises.map(([id, sets, reps, rir]) => {
    const {name, body, note, image, video, side} = swapExercise(id);
    return {id, name, body, note: HOME_NOTES[id] ?? note, image, video: video || '',
      blocks: [{type: 'Main', sets, reps: reps + (side ? ' por lado' : '')}],
      targetRir: Array(sets).fill(rir)};
  })};
}
function homeExercises() { return HOME_DAYS.flatMap((_, index) => homeDay(index).exercises); }
