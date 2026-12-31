'use strict';
// Navigation uses the existing date/day keys: no record is moved or overwritten.
// Mes 1 = semanas 1–4 (misma pauta) · Mes 2 = 5–8 y Mes 3 = 9–12 (pauta por semana, month2.js y month3.js).
const MONTH_NOTES=[
 'Las cuatro semanas del Mes 1 mantienen la misma pauta. Elige una semana y un día; ajusta la fecha a tu entrenamiento real.',
 'Cada semana del Mes 2 trae sus repeticiones, kg sugeridos y RIR, calculados desde tu Semana 4. Si no existe la carga exacta, usa la más cercana. Si no completas las repeticiones, repite esa carga la semana siguiente.',
 'La Semana 1 es de descarga: menos series y sin llegar al fallo. Los kg sugeridos continúan los del Mes 2. Si en el Mes 2 no completaste esas cargas, usa la última que sí completaste y sube desde ahí.'
];
const HOME_NOTE='En Casa la pauta es la misma todas las semanas. Sube el peso o usa una banda más dura cuando completes el tope de repeticiones sin dolor.';
function trainingWeekIndex(value){return Math.floor((dayNumber(value)-dayNumber(programStart()))/7);}
const inProgram=i=>i>=0&&i<PROGRAM_WEEKS;
// Mes que se muestra: el de la fecha elegida; si está fuera del programa, el de hoy.
function shownTrainingMonth(){const s=trainingWeekIndex(date),c=trainingWeekIndex(today());return inProgram(s)?Math.floor(s/4):inProgram(c)?Math.floor(c/4):s<0?0:PROGRAM_MONTHS-1;}
function openTrainingWeek(index){
 if(!Number.isInteger(index)||!inProgram(index))return;
 const w=weekInfo(index);
 const existing=recordedSessions().filter(s=>s.day===day&&s.date>=w.start&&s.date<=w.end).at(-1);
 date=existing?.date||(today()>=w.start&&today()<=w.end?today():w.start);
 render();
}
function openTrainingMonth(month){const c=trainingWeekIndex(today());openTrainingWeek(Math.floor(c/4)===month&&inProgram(c)?c:month*4);}
function renderTrainingWeeks(){
 const selected=trainingWeekIndex(date),current=trainingWeekIndex(today()),month=shownTrainingMonth(),first=month*4;
 $('training-month-title').textContent='Mes '+(month+1);
 $('training-months').innerHTML=MONTH_PLANS.map((_,m)=>m).map(m=>'<button type="button" class="'+(m===month?'active':'')+'" data-training-month="'+m+'" aria-pressed="'+(m===month)+'">Mes '+(m+1)+'</button>').join('');
 $('training-months').querySelectorAll('button').forEach(b=>b.onclick=()=>openTrainingMonth(Number(b.dataset.trainingMonth)));
 $('training-current').textContent=Math.floor(current/4)===month&&inProgram(current)?'SEMANA '+(current%4+1)+' · ACTUAL':'4 SEMANAS';
 $('training-weeks').innerHTML=Array.from({length:4},(_,n)=>{
  const i=first+n,w=weekInfo(i),sessions=weekSessions(i),completed=new Set(sessions.filter(s=>s.finished).map(s=>dayInPlan(s.day))).size;
  const focus=MONTH_PLANS[month]&&!isHomeDay(day)?'<small class="training-focus">'+escapeHTML(MONTH_PLANS[month].FOCUS[n])+'</small>':'';
  return '<button type="button" class="training-week '+(i===selected?'active':'')+'" data-training-week="'+i+'" aria-pressed="'+(i===selected)+'"><span>Semana '+(n+1)+'</span><small>'+pretty(w.start)+' — '+pretty(w.end)+'</small><strong>'+(i===current?'Actual':i>current?'Próxima':'Anterior')+'</strong>'+focus+'<small>'+completed+' / 3 días completados</small></button>';
 }).join('');
 $('training-weeks').querySelectorAll('button').forEach(b=>b.onclick=()=>openTrainingWeek(Number(b.dataset.trainingWeek)));
 $('training-week-summary').textContent=inProgram(selected)
  ?'Mes '+(Math.floor(selected/4)+1)+' → Semana '+(selected%4+1)+(selected>=4&&!isHomeDay(day)?' · '+MONTH_PLANS[Math.floor(selected/4)].FOCUS[selected%4]:' · Empujes / Tirón / Pierna + brazos')
  :'La fecha seleccionada está fuera de las '+PROGRAM_WEEKS+' semanas del programa. Puedes consultar tus registros o volver a una de sus semanas.';
 $('training-month-note').textContent=isHomeDay(day)?HOME_NOTE:MONTH_NOTES[month];
}
renderTrainingWeeks();
