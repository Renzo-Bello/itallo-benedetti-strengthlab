'use strict';
// Variantes de cada ejercicio de Itallo (Mes 1 y Mes 2). El cambio vale solo para esa sesión.
const EXERCISE_CATALOG = new Map([...ROUTINE.flatMap(day => day.exercises), ...MONTH2.newExercises()].map(ex => [ex.id, ex]));

// `muscles` apunta al ejercicio de muscles.js que trabaja los mismos grupos.
// `side: true` indica que las repeticiones se cuentan por lado.
const SWAP_EXERCISES = {
  // Pecho y hombros
  'press-mancuernas-plano': {name: 'Press plano con mancuernas', gear: 'Mancuernas', muscles: 'press-pecho', note: 'Escápulas retraídas y pies firmes. Registra los kg por mancuerna.'},
  'banca-smith': {name: 'Press banca en Smith', gear: 'Smith', muscles: 'press-pecho', note: 'Escápulas retraídas y pies firmes en el suelo.'},
  'press-inclinado-maquina': {name: 'Press inclinado en máquina', gear: 'Máquina', muscles: 'press-pecho', note: 'Ajusta el asiento para empujar desde la parte alta del pecho.'},
  'cruce-poleas': {name: 'Cruce de poleas', gear: 'Polea', muscles: 'peck', note: 'Codos semiflexionados; junta las manos sin adelantar los hombros.'},
  'aperturas-mancuernas': {name: 'Aperturas con mancuernas', gear: 'Mancuernas', muscles: 'peck', note: 'Codos semiflexionados; baja hasta donde el hombro esté cómodo. Registra los kg por mancuerna.'},
  'press-hombro-maquina': {name: 'Press de hombros en máquina', gear: 'Máquina', muscles: 'militar-mancuernas', note: 'Espalda apoyada y sin impulso.'},
  'press-hombro-smith': {name: 'Press de hombros en Smith', gear: 'Smith', muscles: 'militar-mancuernas', note: 'Espalda apoyada; baja la barra hasta la altura del mentón.'},
  'press-arnold': {name: 'Press Arnold con mancuernas', gear: 'Mancuernas', muscles: 'militar-mancuernas', note: 'Empieza con las palmas hacia ti y gíralas al subir. Registra los kg por mancuerna.'},
  'laterales-polea': {name: 'Vuelos laterales en polea', gear: 'Polea', muscles: 'laterales', side: true, note: 'Polea baja y codo semiflexionado. Registra los kg por lado.'},
  'laterales-maquina': {name: 'Vuelos laterales en máquina', gear: 'Máquina', muscles: 'laterales', note: 'Empuja con los codos sin subir los hombros.'},
  'laterales-sentado': {name: 'Vuelos laterales sentado', gear: 'Mancuernas', muscles: 'laterales', note: 'Sin impulso. Usa algo menos de carga y registra los kg por mancuerna.'},
  // Tríceps
  'triceps-maquina': {name: 'Extensión de tríceps en máquina', gear: 'Máquina', muscles: 'triceps-v', note: 'Codos fijos en el apoyo.'},
  'triceps-mancuerna': {name: 'Extensión de tríceps sobre la cabeza con mancuerna', gear: 'Mancuernas', muscles: 'triceps-v', note: 'Codos apuntando al frente; baja con control.'},
  'triceps-cuerda': {name: 'Extensión de tríceps con cuerda', gear: 'Polea', muscles: 'triceps-v', note: 'Codos pegados al torso; separa la cuerda al final.'},
  'frances-mancuernas': {name: 'Press francés con mancuernas', gear: 'Mancuernas', muscles: 'triceps-v', note: 'Codos fijos. Registra los kg por mancuerna.'},
  // Espalda y trapecio
  'jalon-neutro': {name: 'Jalón al pecho con agarre neutro', gear: 'Polea', muscles: 'jalon', note: 'Sin impulso; controla el retorno.'},
  'jalon-unilateral': {name: 'Jalón unilateral en polea', gear: 'Polea', muscles: 'jalon', side: true, note: 'Lleva el codo a la cadera. Registra los kg por lado.'},
  'pullover-polea': {name: 'Pullover en polea', gear: 'Polea', muscles: 'pullover-polea', note: 'Brazos casi extendidos; lleva la barra a los muslos.'},
  'remo-maquina-abierto': {name: 'Remo en máquina con agarre abierto', gear: 'Máquina', muscles: 'remo-polea-abierto', note: 'Pecho apoyado; lleva los codos atrás y afuera.'},
  'remo-mancuernas-apoyado': {name: 'Remo con mancuernas con pecho apoyado', gear: 'Mancuernas', muscles: 'remo-polea-abierto', note: 'Banco inclinado; evita despegar el pecho. Registra los kg por mancuerna.'},
  'remo-t': {name: 'Remo T', gear: 'Barra', muscles: 'remo-polea-abierto', note: 'Torso estable y bajada controlada.'},
  'remo-unilateral-polea': {name: 'Remo unilateral en polea', gear: 'Polea', muscles: 'remo-unilateral', side: true, note: 'Lleva el codo a la cadera sin rotar el torso. Registra los kg por lado.'},
  'remo-polea-neutro': {name: 'Remo en polea con agarre neutro', gear: 'Polea', muscles: 'remo-unilateral', note: 'Torso estable y codos cerca del cuerpo.'},
  'encogimientos-barra': {name: 'Encogimientos con barra', gear: 'Barra', muscles: 'encogimientos', note: 'Pausa 1–2 s arriba y baja lento, sin girar los hombros.'},
  'encogimientos-smith': {name: 'Encogimientos en Smith', gear: 'Smith', muscles: 'encogimientos', note: 'Pausa 1–2 s arriba y baja lento, sin girar los hombros.'},
  'encogimientos-polea': {name: 'Encogimientos en polea baja', gear: 'Polea', muscles: 'encogimientos', note: 'Brazos extendidos; pausa 1–2 s arriba.'},
  // Bíceps
  'curl-polea': {name: 'Curl de bíceps en polea', gear: 'Polea', muscles: 'inclinado-curl', note: 'Codos pegados al torso.'},
  'curl-predicador-maquina': {name: 'Curl predicador en máquina', gear: 'Máquina', muscles: 'inclinado-curl', note: 'Brazos apoyados; no extiendas el codo de golpe.'},
  'curl-mancuernas': {name: 'Curl de bíceps de pie con mancuernas', gear: 'Mancuernas', muscles: 'inclinado-curl', note: 'Sin balanceo. Registra los kg por mancuerna.'},
  'curl-concentrado': {name: 'Curl concentrado sentado', gear: 'Mancuernas', muscles: 'predicador-unilateral', side: true, note: 'Apoya el codo en la cara interna del muslo. Registra los kg de la mancuerna.'},
  'curl-polea-unilateral': {name: 'Curl unilateral en polea', gear: 'Polea', muscles: 'predicador-unilateral', side: true, note: 'Codo pegado al torso. Registra los kg por lado.'},
  // Pierna
  'prensa': {name: 'Prensa de piernas', gear: 'Máquina de discos', muscles: 'hack', note: 'Baja sin despegar la pelvis del respaldo. Detén el ejercicio si aparece dolor.'},
  'sentadilla-smith': {name: 'Sentadilla en Smith', gear: 'Smith', muscles: 'hack', note: 'Pies algo adelantados y recorrido cómodo. Detén el ejercicio si aparece dolor.'},
  'sentadilla-goblet': {name: 'Sentadilla goblet', gear: 'Mancuernas', muscles: 'hack', note: 'Mancuerna delante del pecho y pie completo apoyado. Detén el ejercicio si aparece dolor.'},
  'extension-polea': {name: 'Extensión de cuádriceps en polea', gear: 'Polea', muscles: 'leg-extension', side: true, note: 'Una pierna a la vez. Registra los kg por lado. Detén el ejercicio si aparece dolor.'},
  'prensa-pies-bajos': {name: 'Prensa con pies bajos', gear: 'Máquina de discos', muscles: 'hack', note: 'Pies en la parte baja de la plataforma, sin levantar los talones. Detén el ejercicio si aparece dolor.'},
  'curl-femoral-tumbado': {name: 'Curl femoral tumbado', gear: 'Máquina', muscles: 'leg-curl', note: 'Pelvis pegada al banco. Detén el ejercicio si aparece dolor.'},
  'curl-femoral-polea': {name: 'Curl femoral de pie en polea', gear: 'Polea', muscles: 'leg-curl', side: true, note: 'Una pierna a la vez. Registra los kg por lado. Detén el ejercicio si aparece dolor.'},
  'rumano-mancuernas': {name: 'Peso muerto rumano con mancuernas', gear: 'Mancuernas', muscles: 'rumano-mancuernas', note: 'Cadera atrás y espalda neutra. Registra los kg por mancuerna. Detén el ejercicio si aparece dolor.'},
  'aductor-polea': {name: 'Aductor en polea', gear: 'Polea', muscles: 'aductores', side: true, note: 'Una pierna a la vez y torso estable. Registra los kg por lado. Detén el ejercicio si aparece dolor.'},
  'sentadilla-sumo': {name: 'Sentadilla sumo con mancuerna', gear: 'Mancuernas', muscles: 'sentadilla-sumo', note: 'Postura amplia; rodillas en línea con los pies. Detén el ejercicio si aparece dolor.'},
  'gemelos-prensa': {name: 'Elevación de talones en prensa', gear: 'Máquina de discos', muscles: 'gemelos', note: 'Pausa de 2 s abajo y 1 s arriba. Detén el ejercicio si aparece dolor.'},
  'gemelos-sentado': {name: 'Elevación de talones sentado', gear: 'Máquina', muscles: 'gemelos', note: 'Pausa de 2 s abajo y 1 s arriba. Detén el ejercicio si aparece dolor.'},
  'gemelos-smith': {name: 'Elevación de talones en Smith', gear: 'Smith', muscles: 'gemelos', note: 'Punta de los pies sobre un apoyo firme. Detén el ejercicio si aparece dolor.'},
};

// Orden de sugerencia: primero la opción más parecida que usa otra estación.
const alternatives = {
  'press-pecho': ['press-mancuernas-plano', 'banca-smith', 'press-inclinado-maquina'],
  'peck': ['cruce-poleas', 'aperturas-mancuernas', 'press-inclinado-maquina'],
  'militar-mancuernas': ['press-hombro-maquina', 'press-hombro-smith', 'press-arnold'],
  'laterales': ['laterales-polea', 'laterales-maquina', 'laterales-sentado'],
  'extension-triceps': ['triceps-maquina', 'triceps-mancuerna', 'triceps-cuerda'],
  'jalon': ['jalon-neutro', 'jalon-unilateral', 'pullover-polea'],
  'remo-polea-abierto': ['remo-maquina-abierto', 'remo-mancuernas-apoyado', 'remo-t'],
  'remo-unilateral': ['remo-unilateral-polea', 'remo-mancuernas-apoyado', 'remo-polea-neutro'],
  'encogimientos': ['encogimientos-barra', 'encogimientos-smith', 'encogimientos-polea'],
  'inclinado-curl': ['curl-polea', 'curl-predicador-maquina', 'curl-mancuernas'],
  'hack': ['prensa', 'sentadilla-smith', 'sentadilla-goblet'],
  'leg-extension': ['extension-polea', 'prensa-pies-bajos', 'sentadilla-goblet'],
  'leg-curl': ['curl-femoral-tumbado', 'curl-femoral-polea', 'rumano-mancuernas'],
  'aductores': ['aductor-polea', 'sentadilla-sumo'],
  'gemelos': ['gemelos-prensa', 'gemelos-sentado', 'gemelos-smith'],
  'predicador-unilateral': ['curl-concentrado', 'curl-polea-unilateral', 'curl-predicador-maquina'],
  'triceps-v': ['triceps-cuerda', 'triceps-maquina', 'frances-mancuernas'],
};

function exerciseAlternatives(id) { return Object.hasOwn(alternatives, id) ? alternatives[id] : []; }
function allowedExerciseSwaps(id) { return exerciseAlternatives(id); }

const SWAP_REASONS = Object.freeze({
  ocupada: 'Está ocupada',
  falta: 'No está en mi gimnasio',
  tiempo: 'Tengo poco tiempo',
  molestia: 'Siento una molestia',
  otro: 'Otro motivo',
});
// Con poco tiempo van primero los equipos que no requieren cargar discos.
const SLOW_SETUP = ['Barra', 'Smith', 'Máquina de discos'];

function swapReasonLabel(reason) { return Object.hasOwn(SWAP_REASONS, reason) ? SWAP_REASONS[reason] : ''; }

// Un ejercicio que ya está en la pauta aporta su foto, video e indicaciones.
function swapExercise(id) {
  const extra = Object.hasOwn(SWAP_EXERCISES, id) ? SWAP_EXERCISES[id] : null;
  const planned = EXERCISE_CATALOG.get(id);
  if (!extra && !planned) return null;
  const side = planned ? / por lado$/.test(planned.blocks[0].reps) : false;
  return {image: '', video: '', body: false, note: '', gear: '', side, ...extra, ...planned, id};
}

// Tras un cambio, la lista sigue por la opción siguiente.
function suggestedSwaps(chain, activeId, reason) {
  const next = chain.indexOf(activeId) + 1;
  const ordered = [...chain.slice(next), ...chain.slice(0, next)].filter(id => id !== activeId);
  if (reason !== 'tiempo') return ordered;
  const slow = id => Number(SLOW_SETUP.includes(swapExercise(id).gear));
  return ordered.sort((a, b) => slow(a) - slow(b));
}

// Conserva series, repeticiones y esfuerzo. Los kg sugeridos eran del ejercicio original.
function swappedExercise(original, replacementId) {
  if (!allowedExerciseSwaps(original.id).includes(replacementId)) return original;
  const {id, name, image, video, body, note, side} = swapExercise(replacementId);
  const blocks = original.blocks.map(({kg, ...block}) => ({...block,
    reps: block.reps.replace(/ por lado$/, '') + (side ? ' por lado' : '')}));
  return {...original, id, name, image, video, body, note, blocks};
}

// Lista de cambios de una sesión para el historial y los reportes.
function sessionSwaps(session, plan) {
  return plan.exercises.flatMap(original => {
    const id = session.exerciseSwaps?.[original.id];
    if (!id || !allowedExerciseSwaps(original.id).includes(id)) return [];
    return [{id, name: swapExercise(id).name, original: original.name, reason: swapReasonLabel(session.swapReasons?.[original.id])}];
  });
}

function validateExerciseSwaps(session, plan) {
  const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);
  const swaps = session.exerciseSwaps ?? {}, reasons = session.swapReasons ?? {};
  if (!isRecord(swaps) || !isRecord(reasons)) throw Error('Cambios de ejercicio inválidos.');
  const ids = plan.exercises.map(ex => ex.id);
  for (const [from, to] of Object.entries(swaps)) {
    if (!ids.includes(from) || !allowedExerciseSwaps(from).includes(to)) throw Error('Cambio de ejercicio inválido.');
  }
  for (const [from, reason] of Object.entries(reasons)) {
    if (!Object.hasOwn(swaps, from) || !swapReasonLabel(reason)) throw Error('Motivo de cambio inválido.');
  }
  if (new Set(ids.map(id => swaps[id] || id)).size !== ids.length) throw Error('Ejercicio repetido.');
}
