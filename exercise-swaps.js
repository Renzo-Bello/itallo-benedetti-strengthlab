'use strict';
// Variantes de cada ejercicio de Itallo (gimnasio y casa). El cambio vale solo para esa sesión.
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
  'triceps-mancuerna': {name: 'Extensión de tríceps sobre la cabeza con mancuerna', gear: 'Mancuernas', muscles: 'triceps-v', image: 'assets/ai-casa-triceps-mancuerna.jpg', note: 'Codos apuntando al frente; baja con control.'},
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
  'curl-mancuernas': {name: 'Curl de bíceps de pie con mancuernas', gear: 'Mancuernas', muscles: 'inclinado-curl', image: 'assets/ai-casa-curl-mancuernas.jpg', note: 'Sin balanceo. Registra los kg por mancuerna.'},
  'curl-concentrado': {name: 'Curl concentrado sentado', gear: 'Mancuernas', muscles: 'predicador-unilateral', side: true, note: 'Apoya el codo en la cara interna del muslo. Registra los kg de la mancuerna.'},
  'curl-polea-unilateral': {name: 'Curl unilateral en polea', gear: 'Polea', muscles: 'predicador-unilateral', side: true, note: 'Codo pegado al torso. Registra los kg por lado.'},
  // Pierna
  'prensa': {name: 'Prensa de piernas', gear: 'Máquina de discos', muscles: 'hack', note: 'Baja sin despegar la pelvis del respaldo. Detén el ejercicio si aparece dolor.'},
  'sentadilla-smith': {name: 'Sentadilla en Smith', gear: 'Smith', muscles: 'hack', note: 'Pies algo adelantados y recorrido cómodo. Detén el ejercicio si aparece dolor.'},
  'sentadilla-goblet': {name: 'Sentadilla goblet', gear: 'Mancuernas', muscles: 'hack', image: 'assets/ai-casa-goblet.jpg', note: 'Mancuerna delante del pecho y pie completo apoyado. Detén el ejercicio si aparece dolor.'},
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
  // Casa · pecho, hombros y tríceps (mancuernas y bandas, sin banco)
  'press-suelo': {name: 'Press de pecho con mancuernas en el suelo', gear: 'Mancuernas', muscles: 'press-pecho', image: 'assets/ai-casa-press-suelo.jpg', note: 'Rodillas flexionadas. Cuando los brazos toquen suavemente el suelo, empuja hacia arriba. Registra los kg por mancuerna.'},
  'press-suelo-unilateral': {name: 'Press en el suelo a una mano', gear: 'Mancuernas', muscles: 'press-pecho', side: true, note: 'Tronco quieto y rodillas flexionadas. Registra los kg de la mancuerna.'},
  'press-banda': {name: 'Press de pecho de pie con banda', gear: 'Banda', muscles: 'press-pecho', note: 'Pasa la banda por detrás de la espalda, a la altura del pecho, y empuja al frente. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'aperturas-banda': {name: 'Aperturas de pecho con banda', gear: 'Banda', muscles: 'peck', note: 'Banda fija detrás de ti a la altura del pecho. Codos semiflexionados; junta las manos al frente y vuelve lento. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'aperturas-suelo': {name: 'Aperturas con mancuernas en el suelo', gear: 'Mancuernas', muscles: 'peck', note: 'Codos semiflexionados; baja hasta que los brazos toquen suavemente el suelo. Registra los kg por mancuerna.'},
  'press-hombro-banda': {name: 'Press de hombros con banda', gear: 'Banda', muscles: 'militar-mancuernas', note: 'Pisa la banda y empuja hacia arriba sin arquear la espalda. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'militar-unilateral': {name: 'Press militar a una mano', gear: 'Mancuernas', muscles: 'militar-mancuernas', side: true, note: 'Abdomen firme, sin inclinar el tronco. Registra los kg de la mancuerna.'},
  'laterales-banda': {name: 'Vuelos laterales con banda', gear: 'Banda', muscles: 'laterales', note: 'Pisa la banda y sube los codos hasta la altura del hombro. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'triceps-banda': {name: 'Extensión de tríceps con banda', gear: 'Banda', muscles: 'triceps-v', note: 'Banda fija en lo alto de una puerta cerrada. Codos pegados al torso; extiende hasta abajo. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'frances-suelo': {name: 'Press francés con mancuernas en el suelo', gear: 'Mancuernas', muscles: 'triceps-v', note: 'Túmbate boca arriba y mueve solo los codos. Registra los kg por mancuerna.'},
  'patada-triceps': {name: 'Patada de tríceps con mancuerna', gear: 'Mancuernas', muscles: 'triceps-v', side: true, note: 'Inclina el tronco, brazo junto al cuerpo, y extiende el codo. Registra los kg de la mancuerna.'},
  // Casa · espalda, trapecio y bíceps
  'jalon-banda': {name: 'Jalón al pecho con banda', gear: 'Banda', muscles: 'jalon', note: 'Banda fija en lo alto de una puerta cerrada. De rodillas o sentado, lleva los codos hacia las costillas sin impulso. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'jalon-banda-unilateral': {name: 'Jalón a una mano con banda', gear: 'Banda', muscles: 'jalon', side: true, note: 'Banda fija en lo alto de una puerta cerrada. Lleva el codo a la cadera. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'pullover-suelo': {name: 'Pullover con mancuerna en el suelo', gear: 'Mancuernas', muscles: 'pullover-polea', note: 'Sujeta una mancuerna con ambas manos y llévala en arco hacia atrás, en un recorrido cómodo.'},
  'remo-banda': {name: 'Remo sentado con banda, agarre abierto', gear: 'Banda', muscles: 'remo-polea-abierto', note: 'Banda fija al frente, a la altura del pecho. Lleva los codos atrás y afuera con el torso estable. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'remo-banda-unilateral': {name: 'Remo a una mano con banda', gear: 'Banda', muscles: 'remo-unilateral', side: true, note: 'Banda fija al frente. Lleva el codo a la cadera sin rotar el torso. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'remo-inclinado': {name: 'Remo inclinado con dos mancuernas', gear: 'Mancuernas', muscles: 'remo-unilateral', note: 'Inclina el tronco desde las caderas, espalda neutra. Registra los kg por mancuerna.'},
  'remo-abierto-mancuernas': {name: 'Remo inclinado con codos abiertos', gear: 'Mancuernas', muscles: 'remo-polea-abierto', note: 'Espalda neutra; junta las escápulas arriba. Registra los kg por mancuerna.'},
  'remo-mancuerna': {name: 'Remo a una mano con mancuerna', gear: 'Mancuernas', muscles: 'remo-unilateral', side: true, image: 'assets/ai-remo-unilateral.jpg', note: 'Apoya la mano libre en una silla firme o en tu muslo y lleva el codo a la cadera. Registra los kg de la mancuerna.'},
  'encogimientos-banda': {name: 'Encogimientos con banda', gear: 'Banda', muscles: 'encogimientos', note: 'Pisa la banda; pausa 1–2 s arriba y baja lento. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'encogimientos-unilateral': {name: 'Encogimientos a una mano con mancuerna', gear: 'Mancuernas', muscles: 'encogimientos', side: true, note: 'Sin inclinar el tronco; pausa 1–2 s arriba. Registra los kg de la mancuerna.'},
  'curl-banda': {name: 'Curl de bíceps con banda', gear: 'Banda', muscles: 'inclinado-curl', note: 'Pisa la banda, codos pegados al torso y bajada lenta. Registra los kg que indica tu banda; si no los trae, registra 0.'},
  'curl-martillo': {name: 'Curl martillo con mancuernas', gear: 'Mancuernas', muscles: 'inclinado-curl', note: 'Palmas enfrentadas y sin balanceo. Registra los kg por mancuerna.'},
  // Casa · pierna
  'sentadilla-banda': {name: 'Sentadilla con banda', gear: 'Banda', muscles: 'hack', note: 'Pisa la banda y sujétala a la altura de los hombros. Registra los kg que indica tu banda; si no los trae, registra 0. Detén el ejercicio si aparece dolor.'},
  'sentadilla-mancuernas': {name: 'Sentadilla con mancuernas a los lados', gear: 'Mancuernas', muscles: 'hack', note: 'Pie completo apoyado y recorrido cómodo. Registra los kg por mancuerna. Detén el ejercicio si aparece dolor.'},
  'sentadilla-dividida': {name: 'Sentadilla dividida con mancuernas', gear: 'Mancuernas', muscles: 'hack', side: true, note: 'Un pie delante del otro, sin moverlos. Registra los kg por mancuerna. Detén el ejercicio si aparece dolor.'},
  'extension-banda': {name: 'Extensión de piernas sentado con banda', gear: 'Banda', muscles: 'leg-extension', side: true, note: 'Sentado en una silla firme, con la banda en el tobillo y fija detrás. Extiende la rodilla y vuelve lento. Registra los kg que indica tu banda; si no los trae, registra 0. Detén el ejercicio si aparece dolor.'},
  'curl-femoral-banda': {name: 'Curl femoral con banda', gear: 'Banda', muscles: 'leg-curl', side: true, note: 'Boca abajo o de pie, con la banda en el tobillo y fija al frente a ras de suelo. Lleva el talón al glúteo. Registra los kg que indica tu banda; si no los trae, registra 0. Detén el ejercicio si aparece dolor.'},
  'puente-gluteo': {name: 'Puente de glúteo con mancuerna', gear: 'Mancuernas', muscles: 'rumano-mancuernas', note: 'Mancuerna sobre la cadera; sube hasta alinear tronco y muslos. Detén el ejercicio si aparece dolor.'},
  'aductor-banda': {name: 'Aductor de pie con banda', gear: 'Banda', muscles: 'aductores', side: true, note: 'Banda en el tobillo, fija a un lado a ras de suelo. Cruza la pierna por delante, con apoyo si lo necesitas. Registra los kg que indica tu banda; si no los trae, registra 0. Detén el ejercicio si aparece dolor.'},
  'zancada-lateral': {name: 'Zancada lateral con mancuerna', gear: 'Mancuernas', muscles: 'sentadilla-sumo', side: true, note: 'Rango cómodo y pie de apoyo firme. Registra los kg de la mancuerna. Detén el ejercicio si aparece dolor.'},
  'gemelos-mancuernas': {name: 'Elevación de talones con mancuernas', gear: 'Mancuernas', muscles: 'gemelos', note: 'De pie, sube los talones con pausa de 1 s arriba y baja lento. Registra los kg por mancuerna. Detén el ejercicio si aparece dolor.'},
  'gemelos-banda': {name: 'Extensión de tobillo sentado con banda', gear: 'Banda', muscles: 'gemelos', side: true, note: 'Pierna estirada y banda en la planta del pie. Empuja la punta y vuelve lento. Registra los kg que indica tu banda; si no los trae, registra 0. Detén el ejercicio si aparece dolor.'},
  'gemelos-sentado-mancuernas': {name: 'Elevación de talones sentado con mancuernas', gear: 'Mancuernas', muscles: 'gemelos', note: 'Mancuernas sobre los muslos; pausa de 1 s arriba. Registra los kg por mancuerna. Detén el ejercicio si aparece dolor.'},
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

// En Casa: solo mancuernas y bandas, sin banco.
const HOME_ALTERNATIVES = {
  'press-suelo': ['press-banda', 'press-suelo-unilateral', 'aperturas-suelo'],
  'aperturas-banda': ['aperturas-suelo', 'press-banda', 'press-suelo-unilateral'],
  'militar-mancuernas': ['press-hombro-banda', 'press-arnold', 'militar-unilateral'],
  'laterales': ['laterales-banda', 'laterales-sentado'],
  'triceps-banda': ['triceps-mancuerna', 'frances-suelo', 'patada-triceps'],
  'jalon-banda': ['jalon-banda-unilateral', 'pullover-suelo', 'remo-inclinado'],
  'remo-banda': ['remo-abierto-mancuernas', 'remo-inclinado', 'remo-banda-unilateral'],
  'remo-mancuerna': ['remo-banda-unilateral', 'remo-inclinado', 'remo-abierto-mancuernas'],
  'encogimientos': ['encogimientos-banda', 'encogimientos-unilateral'],
  'curl-mancuernas': ['curl-banda', 'curl-concentrado', 'curl-martillo'],
  'sentadilla-goblet': ['sentadilla-banda', 'sentadilla-mancuernas', 'sentadilla-dividida'],
  'extension-banda': ['sentadilla-dividida', 'sentadilla-banda', 'sentadilla-mancuernas'],
  'curl-femoral-banda': ['rumano-mancuernas', 'puente-gluteo'],
  'aductor-banda': ['sentadilla-sumo', 'zancada-lateral'],
  'gemelos-mancuernas': ['gemelos-banda', 'gemelos-sentado-mancuernas'],
  'curl-concentrado': ['curl-banda', 'curl-mancuernas', 'curl-martillo'],
  'triceps-mancuerna': ['triceps-banda', 'frances-suelo', 'patada-triceps'],
};

function exerciseAlternatives(id, home) {
  const list = home ? HOME_ALTERNATIVES : alternatives;
  return Object.hasOwn(list, id) ? list[id] : [];
}
// Un ejercicio puede estar en ambos lugares; los registros guardados valen para los dos.
function allowedExerciseSwaps(id) { return [...exerciseAlternatives(id, false), ...exerciseAlternatives(id, true)]; }

const SWAP_REASONS = Object.freeze({
  ocupada: 'Está ocupada',
  falta: 'No tengo el equipo',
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
