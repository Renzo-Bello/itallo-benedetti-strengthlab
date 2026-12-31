'use strict';
// Mes 3 (semanas 9 a 12 del programa: 1 – 28 ene 2027). Mismos ejercicios que el Mes 2.
// Parte de los kg PAUTADOS en la Semana 4 del Mes 2 (anotados al lado de cada ejercicio),
// porque al armarlo no había registros de diciembre. Si Itallo no llegó a esas cargas,
// ajusta aquí los kg antes de publicar.
//
// Semana 1: descarga, con menos series y más RIR. Semana 2: retoma las cargas del Mes 2.
// Semana 3: suma repeticiones o carga. Semana 4: sube la carga, top sets a RIR 0.
const MONTH3 = (() => {
 const {T, B, M, week} = MONTH2;

 const FOCUS = [
  'Descarga: menos series y más margen',
  'Retoma las cargas del Mes 2',
  'Suma repeticiones o carga',
  'Semana exigente: top sets a RIR 0',
 ];

 const NOTES = {
  laterales: 'Registra los kg por mancuerna. Si no hay mancuernas de 10 kg, sigue con 9 kg y busca 15–20 repeticiones.',
  encogimientos: 'Trapecio. Sube los hombros hacia las orejas, pausa 1–2 s arriba y baja lento, sin girar los hombros. Registra los kg por mancuerna. Parte de tu última carga del Mes 2 y súbela cuando completes el tope de repeticiones en todas las series.',
  gemelos: 'Gemelo. En máquina de pie, o en la prensa o el hack squat si no hay máquina. Pausa de 2 s abajo con el talón estirado y 1 s arriba. Parte de tu última carga del Mes 2 y súbela cuando completes el tope de repeticiones en todas las series. Detén el ejercicio si aparece dolor.',
  'leg-curl': 'Recorrido cómodo y controlado. Si tu máquina no tiene 22,5 kg, sigue con 20 kg y suma repeticiones. Detén el ejercicio si aparece dolor.',
 };

 const DAYS = [
  {subtitle: 'Pecho · hombros · tríceps', exercises: {
   // Mes 2, Semana 4: 50×6 (RIR 0) · 45×8
   'press-pecho': [
    week([T('6', 45), B(1, '8', 40)], '3'),
    week([T('6', 50), B(2, '8–10', 45)], '1'),
    week([T('8', 50), B(2, '10', 45)], '1'),
    week([T('6', 55), B(2, '6–8', 50)], ['0', '1']),
   ],
   // 17,5×10–12
   peck: [
    week([M(2, '12', 15)], '2'),
    week([M(3, '10–12', 17.5)], 'F'),
    week([M(3, '12–15', 17.5)], 'F'),
    week([M(3, '8–10', 20)], 'F'),
   ],
   // 24×6 (RIR 0) · 18×10
   'militar-mancuernas': [
    week([T('6', 21), B(1, '8', 18)], '3'),
    week([T('6', 24), B(2, '6–8', 21)], '1'),
    week([T('7', 24), B(2, '8', 21)], '1'),
    week([T('8', 24), B(2, '8–10', 21)], ['0', '1']),
   ],
   // 9×15 (4 series)
   laterales: [
    week([M(2, '12', 9)], '2'),
    week([M(4, '12–15', 9)], 'F'),
    week([M(4, '10–12', 10)], 'F'),
    week([M(4, '12–15', 10)], 'F'),
   ],
   // 65×8–10 · 60×8–10
   'extension-triceps': [
    week([T('8', 60), B(2, '10', 55)], '2'),
    week([T('10', 65), B(3, '10', 60)], 'F'),
    week([T('8', 70), B(3, '10–12', 60)], 'F'),
    week([T('8–10', 70), B(3, '8–10', 65)], 'F'),
   ],
  }},
  {subtitle: 'Espalda · trapecio · bíceps', exercises: {
   // 105×8–10 (RIR 0) · 95×10
   jalon: [
    week([T('8', 95), B(2, '8', 90)], '3'),
    week([T('8', 105), B(3, '10', 95)], '1'),
    week([T('8–10', 105), B(3, '10–12', 95)], '1'),
    week([T('8', 110), B(3, '8–10', 100)], ['0', '1']),
   ],
   // 105×8–10
   'remo-polea-abierto': [
    week([M(2, '8', 95)], '3'),
    week([M(3, '8–10', 105)], '1'),
    week([M(3, '10', 105)], '1'),
    week([M(3, '8', 110)], '1'),
   ],
   // 21×8–10
   'remo-unilateral': [
    week([M(2, '10', 18)], '3'),
    week([M(3, '10', 21)], '1'),
    week([M(3, '10–12', 21)], '1'),
    week([M(3, '8', 24)], '1'),
   ],
   // Sin kg: la carga la fijó Itallo en el Mes 2
   encogimientos: [
    week([M(2, '12')], '3'),
    week([M(4, '10–12')], '1'),
    week([M(4, '12–15')], '1'),
    week([M(4, '10–12')], '0'),
   ],
   // 12×10–12
   'inclinado-curl': [
    week([M(2, '8', 12)], '2'),
    week([M(3, '10–12', 12)], 'F'),
    week([M(3, '12', 12)], 'F'),
    week([M(3, '6–8', 14)], 'F'),
   ],
  }},
  {subtitle: 'Piernas · gemelo · bíceps · tríceps', exercises: {
   // 75×10
   hack: [
    week([M(2, '8', 70)], '3'),
    week([M(3, '8–10', 75)], '1'),
    week([M(3, '10–12', 75)], '1'),
    week([M(3, '8', 80)], '1'),
   ],
   // 35×10
   'leg-extension': [
    week([M(2, '12', 30)], '2'),
    week([M(3, '10', 35)], 'F'),
    week([M(3, '10–12', 35)], 'F'),
    week([M(3, '12–15', 35)], 'F'),
   ],
   // 20×12–15
   'leg-curl': [
    week([M(2, '10', 20)], '2'),
    week([M(3, '8–10', 22.5)], 'F'),
    week([M(3, '10–12', 22.5)], 'F'),
    week([M(3, '12', 22.5)], 'F'),
   ],
   // 21×15 (4 series)
   aductores: [
    week([M(2, '12', 21)], '2'),
    week([M(3, '10–12', 24)], 'F'),
    week([M(3, '12–15', 24)], 'F'),
    week([M(4, '12–15', 24)], 'F'),
   ],
   // Sin kg: la carga la fijó Itallo en el Mes 2
   gemelos: [
    week([M(2, '12')], '3'),
    week([M(4, '10–12')], '1'),
    week([M(4, '12–15')], '1'),
    week([M(4, '10–12')], '0'),
   ],
   // 16×8
   'predicador-unilateral': [
    week([M(2, '8', 14)], '2'),
    week([M(3, '8–10', 16)], 'F'),
    week([M(3, '10', 16)], 'F'),
    week([M(3, '10–12', 16)], 'F'),
   ],
   // 70×8–10 · 65×10
   'triceps-v': [
    week([T('8', 65), B(1, '10', 60)], '2'),
    week([T('10', 70), B(2, '10–12', 65)], 'F'),
    week([T('8', 75), B(2, '12', 65)], 'F'),
    week([T('8–10', 75), B(2, '10', 70)], 'F'),
   ],
  }},
 ];

 return {FOCUS, day: (dayIndex, weekIndex) => MONTH2.build(DAYS, NOTES, dayIndex, weekIndex)};
})();

// Meses con pauta propia por semana. El Mes 1 (índice 0) usa la rutina base.
const MONTH_PLANS = [null, MONTH2, MONTH3];
const PROGRAM_MONTHS = MONTH_PLANS.length;
const PROGRAM_WEEKS = PROGRAM_MONTHS * 4;
