'use strict';
// Configuración de los recordatorios. Tras cambiarla, quien ya los añadió a su calendario
// debe borrar la serie anterior y volver a tocar «Añadir al calendario».
window.REMINDERS = {
  id: 'itallo-benedetti',
  appUrl: 'https://renzo-bello.github.io/itallo-benedetti-strengthlab/',
  // Los días y la hora los elige el atleta en la app.
  training: {sessionsPerWeek: 3, defaultTime: '18:00'},
  steps: {goal: '10.000', time: '19:00'},
  // Cada 30 días desde firstDate. Con time ('15:00') y url (enlace de Meet) el aviso los incluye.
  meeting: {firstDate: '2027-01-06', everyDays: 30, time: '', durationMinutes: 30, url: ''},
};
