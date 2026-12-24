'use strict';
// Recordatorios de entrenamiento, pasos y videollamada.
// La app crea archivos de calendario (.ics): el teléfono avisa aunque la app esté cerrada.
(() => {
  const config = window.REMINDERS;
  if (!config) return;
  const el = id => document.getElementById(id);
  const DAYS = [
    {code: 'MO', short: 'Lun', name: 'lunes'}, {code: 'TU', short: 'Mar', name: 'martes'},
    {code: 'WE', short: 'Mié', name: 'miércoles'}, {code: 'TH', short: 'Jue', name: 'jueves'},
    {code: 'FR', short: 'Vie', name: 'viernes'}, {code: 'SA', short: 'Sáb', name: 'sábado'},
    {code: 'SU', short: 'Dom', name: 'domingo'},
  ];
  const needed = config.training.sessionsPerWeek;
  const domain = config.id + '.strengthlab';
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // ---------- Fechas (siempre en la hora local del teléfono)
  const pad = n => String(n).padStart(2, '0');
  const startOfDay = date => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const plusDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  const daysBetween = (from, to) => Math.round((to - from) / 86400000);
  const weekday = date => (date.getDay() + 6) % 7;
  const parseDate = value => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); };
  const icsDate = date => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const icsTime = time => time.replace(':', '') + '00';
  const longDate = date => date.toLocaleDateString('es-CL', {weekday: 'long', day: 'numeric', month: 'long'});
  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
  const whenLabel = days => days === 0 ? 'hoy' : days === 1 ? 'mañana' : 'en ' + days + ' días';

  // ---------- Horario elegido por el atleta
  function schedule() {
    const saved = state.trainingSchedule;
    const days = Array.isArray(saved?.days) ? [...new Set(saved.days)].filter(d => Number.isInteger(d) && d >= 0 && d < 7).sort() : [];
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(saved?.time) ? saved.time : config.training.defaultTime;
    return {days: days.slice(0, needed), time};
  }
  function saveSchedule(next) {
    const previous = state.trainingSchedule;
    state.trainingSchedule = next;
    if (!persist()) {
      state.trainingSchedule = previous;
      toast('No se pudieron guardar tus días.');
    }
    render();
  }
  const sessionName = index => ROUTINE[index]?.name || 'Sesión ' + (index + 1);

  // ---------- Videollamada
  function firstWeekdayOfMonth(year, month, day) {
    const first = new Date(year, month, 1);
    return plusDays(first, (day - weekday(first) + 7) % 7);
  }
  function nextMeeting(today) {
    const {firstDate, everyDays} = config.meeting;
    const first = parseDate(firstDate);
    if (today <= first) return first;
    if (everyDays) return plusDays(first, Math.ceil(daysBetween(first, today) / everyDays) * everyDays);
    // Mensual: el mismo día de la semana que firstDate, en la primera semana del mes.
    const date = firstWeekdayOfMonth(today.getFullYear(), today.getMonth(), weekday(first));
    return date >= today ? date : firstWeekdayOfMonth(today.getFullYear(), today.getMonth() + 1, weekday(first));
  }

  // ---------- Archivo de calendario (RFC 5545)
  const encoder = new TextEncoder();
  const escapeICS = text => text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  function fold(line) {
    const out = [];
    let current = '', size = 0;
    for (const char of line) {
      const bytes = encoder.encode(char).length;
      if (size + bytes > (out.length ? 74 : 75)) { out.push(current); current = ''; size = 0; }
      current += char;
      size += bytes;
    }
    return [...out, current].join('\r\n ');
  }
  const alarm = (text, trigger) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + escapeICS(text), 'TRIGGER:' + trigger, 'END:VALARM'];
  function event({uid, when, rule, title, details, url, busy = false, alarms}) {
    const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    return ['BEGIN:VEVENT', `UID:${uid}@${domain}`, 'DTSTAMP:' + stamp, ...when, 'RRULE:' + rule, 'SUMMARY:' + escapeICS(title),
      'DESCRIPTION:' + escapeICS(details), 'URL:' + (url || config.appUrl), 'TRANSP:' + (busy ? 'OPAQUE' : 'TRANSPARENT'), ...alarms, 'END:VEVENT'];
  }
  function calendar(name, events) {
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//StrengthLab//Recordatorios//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + escapeICS(name), ...events.flat(), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }
  // Primera fecha con ese día de la semana cuya hora todavía no pasó.
  function nextOccurrence(day, time, now) {
    const [hour, minute] = time.split(':').map(Number);
    let date = plusDays(now, (day - weekday(now) + 7) % 7);
    if (new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute) <= now) date = plusDays(date, 7);
    return date;
  }

  function trainingCalendar({days, time}, now) {
    return calendar('StrengthLab · Entrenamiento', days.map((day, index) => {
      const title = 'Hoy entrenas: ' + sessionName(index);
      return event({
        uid: 'entrenamiento-dia' + (index + 1),
        when: [`DTSTART:${icsDate(nextOccurrence(day, time, now))}T${icsTime(time)}`, 'DURATION:PT1H'],
        rule: 'FREQ=WEEKLY;BYDAY=' + DAYS[day].code,
        title,
        details: `Día ${index + 1} de tu semana. Abre StrengthLab para ver la pauta y registrar tus series: ${config.appUrl}`,
        alarms: [...alarm('En 30 minutos. ' + title, '-PT30M'), ...alarm(title, 'PT0M')],
      });
    }));
  }

  function stepsCalendar(now) {
    const {goal, time} = config.steps;
    const title = `¿Ya llevas tus ${goal} pasos?`;
    // Si la hora de hoy ya pasó, nextOccurrence salta una semana: entonces empieza mañana.
    const tomorrow = daysBetween(startOfDay(now), nextOccurrence(weekday(now), time, now)) > 0;
    return calendar('StrengthLab · Pasos', [event({
      uid: 'pasos-diarios',
      when: [`DTSTART:${icsDate(tomorrow ? plusDays(now, 1) : now)}T${icsTime(time)}`, 'DURATION:PT15M'],
      rule: 'FREQ=DAILY',
      title,
      details: `Tu meta es de ${goal} pasos al día. Si te faltan, sal a caminar un rato.`,
      alarms: alarm(title, 'PT0M'),
    })]);
  }

  function meetingCalendar(today) {
    const {everyDays, time, durationMinutes, url} = config.meeting;
    const next = nextMeeting(today);
    const title = 'Videollamada de seguimiento con Renzo';
    const when = time
      ? [`DTSTART:${icsDate(next)}T${icsTime(time)}`, `DURATION:PT${durationMinutes}M`]
      : ['DTSTART;VALUE=DATE:' + icsDate(next), 'DTEND;VALUE=DATE:' + icsDate(plusDays(next, 1))];
    const alarms = time
      ? [...alarm('Mañana: ' + title, '-P1D'), ...alarm('En 30 minutos: ' + title, '-PT30M')]
      : [...alarm('Mañana: ' + title, '-PT15H'), ...alarm('Hoy: ' + title, 'PT9H')];
    return calendar('StrengthLab · Videollamada', [event({
      uid: 'videollamada-seguimiento', when, url, title, alarms, busy: Boolean(time),
      rule: everyDays ? 'FREQ=DAILY;INTERVAL=' + everyDays : 'FREQ=MONTHLY;BYDAY=1' + DAYS[weekday(next)].code,
      details: `${url ? 'Enlace: ' + url : 'Renzo te enviará la hora y el enlace.'}\nLleva tu reporte semanal de StrengthLab para revisarlo juntos: ${config.appUrl}`,
    })]);
  }

  // Safari del iPhone abre el calendario desde el enlace. En otros navegadores se descarga el archivo.
  function bindCalendar(id, filename, build) {
    const link = el(id);
    link.addEventListener('click', event => {
      const content = build();
      if (!content) { event.preventDefault(); return; }
      const url = URL.createObjectURL(new Blob([content], {type: 'text/calendar;charset=utf-8'}));
      link.href = url;
      if (!isIOS) link.download = filename;
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
  }

  // ---------- Tarjetas
  function renderTraining(today) {
    const {days, time} = schedule(), ready = days.length === needed;
    el('training-days').innerHTML = DAYS.map((day, i) => {
      const order = days.indexOf(i);
      return `<button type="button" data-training-day="${i}" aria-pressed="${order >= 0}" aria-label="${capital(day.name)}">${day.short}</button>`;
    }).join('');
    el('training-time').value = time;
    el('training-plan').innerHTML = days.map((day, i) => `<li><strong>${capital(DAYS[day].name)}</strong> · ${escapeHTML(sessionName(i))}</li>`).join('');
    const button = el('training-calendar');
    button.setAttribute('aria-disabled', String(!ready));
    if (!ready) {
      const left = needed - days.length;
      el('training-today').textContent = 'Elige tus días de entrenamiento';
      el('training-detail').textContent = `Marca ${needed} días. Te ${left === 1 ? 'falta 1' : 'faltan ' + left}.`;
      return 'Elige tus días de entrenamiento';
    }
    const index = days.indexOf(weekday(today));
    let title;
    if (index >= 0) title = 'Hoy toca ' + sessionName(index);
    else {
      const ahead = days.map((day, i) => ({i, left: (day - weekday(today) + 7) % 7})).sort((a, b) => a.left - b.left)[0];
      title = `Hoy descansas · ${ahead.left === 1 ? 'mañana' : 'el ' + DAYS[days[ahead.i]].name} toca ${sessionName(ahead.i)}`;
    }
    el('training-today').textContent = title;
    el('training-detail').textContent = `Te avisa 30 minutos antes y a las ${time}.`;
    return title;
  }

  function renderSteps() {
    el('steps-title').textContent = config.steps.goal + ' pasos al día';
    el('steps-detail').textContent = `Te avisa todos los días a las ${config.steps.time}, con tiempo para salir a caminar si te faltan.`;
  }

  function renderMeeting(today) {
    const {time, url, everyDays} = config.meeting;
    const next = nextMeeting(today), left = daysBetween(today, next);
    el('meeting-frequency').textContent = 'VIDEOLLAMADA CON RENZO · ' + (everyDays ? `CADA ${everyDays} DÍAS` : 'CADA MES');
    el('meeting-next').textContent = capital(longDate(next)) + ' · ' + whenLabel(left);
    el('meeting-reminder').classList.toggle('soon', left <= 1);
    el('meeting-detail').textContent = (time ? `A las ${time}. Te avisa el día antes y 30 minutos antes.`
      : 'Renzo te enviará la hora y el enlace. Te avisa el día antes y ese mismo día, a las 09:00.') + ' Lleva tu reporte semanal.';
    const link = el('meeting-link'), safe = Plan.safeVideo(url);
    link.hidden = !safe;
    if (safe) link.href = safe;
    return `Videollamada con Renzo: ${longDate(next)} (${whenLabel(left)})`;
  }

  function render() {
    const today = startOfDay(new Date());
    const training = renderTraining(today);
    renderSteps();
    const meeting = renderMeeting(today);
    const strip = el('reminder-strip-text');
    if (strip) strip.innerHTML = `<strong>${escapeHTML(training)}</strong><span>${escapeHTML(meeting)}</span>`;
  }

  el('training-days').addEventListener('click', event => {
    const button = event.target.closest('[data-training-day]');
    if (!button) return;
    const day = Number(button.dataset.trainingDay), {days, time} = schedule();
    const selected = days.includes(day);
    if (!selected && days.length === needed) {
      toast(`Tu programa tiene ${needed} días. Quita uno para elegir otro.`);
      return;
    }
    saveSchedule({days: selected ? days.filter(d => d !== day) : [...days, day].sort(), time});
    el('training-days').querySelector(`[data-training-day="${day}"]`).focus({preventScroll: true});
  });
  el('training-time').addEventListener('change', event => {
    if (event.target.value) saveSchedule({days: schedule().days, time: event.target.value});
    else render();
  });
  bindCalendar('training-calendar', 'strengthlab-entrenamiento.ics', () => {
    const current = schedule();
    if (current.days.length === needed) return trainingCalendar(current, new Date());
    toast(`Marca tus ${needed} días de entrenamiento primero.`);
    return '';
  });
  bindCalendar('steps-calendar', 'strengthlab-pasos.ics', () => stepsCalendar(new Date()));
  bindCalendar('meeting-calendar', 'strengthlab-videollamada.ics', () => meetingCalendar(startOfDay(new Date())));

  render();
  // Si la app queda abierta de un día para otro, se actualiza al volver a ella.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  window.renderReminders = render;
})();
