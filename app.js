'use strict';
const KEY='strengthlab-itallo-v1';
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
let state=window.initialState, day=state.place==='casa'?DAYS_PER_PLACE:0, date=today(), tab='registro', storageReady=true;
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('es-CL',{maximumFractionDigits:2});
const pretty=d=>new Date(d+'T12:00:00').toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric'});
function setsFor(ex){return ex.blocks.flatMap(b=>Array.from({length:b.sets},()=>({type:b.type,reps:b.reps,kg:b.kg??''})));}
const targetText=set=>set.reps+(set.kg!==''&&set.kg!==undefined?' · '+fmt(set.kg)+' kg':'');
function session(){const key=date+'_'+day;return state.sessions[key]||(state.sessions[key]={date,day,entries:{},finished:false,cardioRequired:true,cardioDone:false,plan:Plan.forDate(day,date,state)});}
function entry(ex,i){const s=session();return (s.entries[ex.id]||(s.entries[ex.id]=[]))[i]||{kg:'',reps:'',rir:'',done:false};}
function persist(){return window.Cloud.save(state);}
function baseRoutineFor(s){return s.plan||(isHomeDay(s.day)?homeDay(dayInPlan(s.day)):ROUTINE[s.day]);}
function routineFor(s){
 const plan=baseRoutineFor(s);
 return s.exerciseSwaps?{...plan,exercises:plan.exercises.map(ex=>swappedExercise(ex,s.exerciseSwaps[ex.id]))}:plan;
}
function dayPlan(){return routineFor(session());}
let toastTimer;
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4200);}
function recordedSessions(){return Object.values(state.sessions).filter(s=>s.cardioDone||s.cardioSkipped||Object.values(s.entries).some(a=>a.some(x=>x&&(x.kg!==''||x.reps!==''||(x.rir??'')!==''||x.done)))).sort((a,b)=>a.date.localeCompare(b.date)||a.day-b.day);}
function completedCount(s){return Object.values(s.entries).flat().filter(x=>x&&x.done).length;}
function totalSets(d){return ROUTINE[d].exercises.reduce((n,e)=>n+setsFor(e).length,0);}
function lastSession(ex){return recordedSessions().filter(s=>s.date<date&&s.entries[ex.id]?.some(x=>x?.done)).at(-1);}
function exerciseImage(ex){return ROUTINE.flatMap(d=>d.exercises).find(e=>e.id===ex.id)?.image||ex.image;}
function rirOptions(value=''){return Plan.RIR.map(r=>`<option value="${r}" ${r===String(value)?'selected':''}>${r||'—'}</option>`).join('');}

function availableExerciseSwaps(plan,original,active,reason){
 const otherIds=new Set(plan.exercises.filter(ex=>ex.id!==active.id).map(ex=>ex.id));
 return suggestedSwaps(exerciseAlternatives(original.id,isHomeDay(day)),active.id,reason).filter(id=>!otherIds.has(id)).map(swapExercise);
}
function swapSummary(name,reason){return `En lugar de ${escapeHTML(name)}${reason?' · '+escapeHTML(reason):''}`;}
function renderExerciseSwaps(current,plan,original,active){
 const changed=original.id!==active.id;
 const note=changed?`<p class="swap-note">${swapSummary(original.name,swapReasonLabel(current.swapReasons?.[original.id]))}</p>`:'';
 if(!changed&&!availableExerciseSwaps(plan,original,active).length)return '';
 if(Plan.hasExerciseRecord(current.entries[active.id]))return note+'<p class="swap-note muted">Puedes cambiar el ejercicio antes de registrar series.</p>';
 const reasons=Object.entries(SWAP_REASONS).filter(([id])=>id!=='ocupada'||!isHomeDay(day)).map(([id,label])=>`<button class="quiet" type="button" data-swap-reason="${id}" aria-pressed="false">${label}</button>`).join('');
 const back=changed?`<button class="quiet swap-back" type="button" data-swap-to="${original.id}">Volver a ${escapeHTML(original.name)}</button>`:'';
 return `${note}<details class="exercise-swap" data-swap-from="${original.id}"><summary>${changed?'Cambiar de nuevo':'Cambiar ejercicio'}</summary>
  <p id="swap-why-${original.id}">¿Por qué lo cambias?</p>
  <div class="swap-reasons" role="group" aria-labelledby="swap-why-${original.id}">${reasons}</div>
  <div class="swap-choices" aria-live="polite"></div>${back}</details>`;
}
function showSwapChoices(button){
 const panel=button.closest('[data-swap-from]'),reason=button.dataset.swapReason;
 const current=session(),base=baseRoutineFor(current),plan=routineFor(current);
 const index=base.exercises.findIndex(ex=>ex.id===panel.dataset.swapFrom);
 if(index<0)return;
 panel.querySelectorAll('[data-swap-reason]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
 const choices=availableExerciseSwaps(plan,base.exercises[index],plan.exercises[index],reason);
 const care=reason==='molestia'?'<p class="swap-care">Si hay dolor, no sigas con el ejercicio y <a href="https://wa.me/56957528873" target="_blank" rel="noopener noreferrer">escríbele a Renzo</a>. Si solo es una molestia, prueba con poca carga.</p>':'';
 panel.querySelector('.swap-choices').innerHTML=care+(choices.length
  ?`${care?'':'<p>Mantén las series, repeticiones y RIR. '+(isHomeDay(day)?'Ajusta la carga.':'Busca tu carga: los kg sugeridos eran del ejercicio original.')+'</p>'}<div class="swap-options">${choices.map((choice,i)=>`<button class="quiet swap-option" type="button" data-swap-to="${choice.id}"><strong>${escapeHTML(choice.name)}</strong><small>${i===0?'Sugerido · ':''}${escapeHTML(choice.gear)}</small></button>`).join('')}</div>`
  :'<p>Las variantes ya están en tu sesión de hoy. Escríbele a Renzo.</p>');
}
function changeExercise(originalId,replacementId,reason){
 const current=session(),base=baseRoutineFor(current),plan=routineFor(current);
 const index=base.exercises.findIndex(ex=>ex.id===originalId);
 if(index<0)return;
 const active=plan.exercises[index],original=base.exercises[index],restoring=replacementId===originalId;
 if(Plan.hasExerciseRecord(current.entries[active.id])){toast('Este ejercicio ya tiene series registradas.');return;}
 if(!restoring&&(!swapReasonLabel(reason)||!availableExerciseSwaps(plan,original,active,reason).some(ex=>ex.id===replacementId)))return;
 const exerciseSwaps={...current.exerciseSwaps},swapReasons={...current.swapReasons},entries={...current.entries};
 if(restoring){delete exerciseSwaps[originalId];delete swapReasons[originalId];}
 else{exerciseSwaps[originalId]=replacementId;swapReasons[originalId]=reason;}
 delete entries[active.id];
 const key=current.date+'_'+current.day;
 const next={...state,sessions:{...state.sessions,[key]:{...current,exerciseSwaps,swapReasons,entries,finished:false}}};
 if(!window.Cloud.save(next)){toast('No se pudo guardar el cambio.');return;}
 state=next;
 render();
 $('exercises').querySelector(`[data-photo="${replacementId}"]`)?.focus({preventScroll:true});
 toast(restoring?'Volviste al ejercicio de la pauta.':'Ejercicio cambiado para esta sesión.');
}
function renderPlace(){
 const home=isHomeDay(day),start=home?DAYS_PER_PLACE:0;
 document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.place==='casa')===home)));
 $('place-help').textContent=home?'Mancuernas y bandas elásticas · sin banco ni máquinas. Revisa que la banda no tenga cortes y que quede bien fija.':'Tu rutina de siempre · máquinas, poleas y pesos libres.';
 $('days').innerHTML=ROUTINE.map((d,i)=>`<button class="day ${i+start===day?'active':''}" aria-pressed="${i+start===day}" data-day="${i+start}"><small>DÍA 0${i+1}</small><strong>${escapeHTML(d.name)}</strong></button>`).join('');
 $('effort-note').textContent=home
  ?'Casa: RIR 1 en multiarticulares y F en aislados, igual todas las semanas. Cuando completes el tope de repeticiones en todas las series y sin dolor, sube el peso o usa una banda más dura. F = fallo técnico: termina cuando no puedas completar otra repetición con buena técnica.'
  :'Mes 1 · Semanas 1–4: RIR 1 en multiarticulares y F en aislados. Meses 2 y 3 · Semanas 5–12: cada serie trae su RIR y sus kg sugeridos. F = fallo técnico: termina cuando no puedas completar otra repetición con buena técnica.';
 $('cardio-name').textContent=cardioName(day);
 $('cardio-help').textContent=home?'15 minutos postentreno · bicicleta si tienes, o caminata a ritmo cómodo, solo si no provoca molestias.':'15 minutos postentreno · ritmo cómodo, solo si no provoca molestias.';
}
document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
 const home=b.dataset.place==='casa';
 day=dayInPlan(day)+(home?DAYS_PER_PLACE:0);state.place=home?'casa':'gimnasio';persist();render();
});
$('exercises').addEventListener('click',event=>{
 const reasonButton=event.target.closest('[data-swap-reason]');
 if(reasonButton)showSwapChoices(reasonButton);
 const swapButton=event.target.closest('[data-swap-to]');
 if(swapButton){
  const panel=swapButton.closest('[data-swap-from]');
  changeExercise(panel.dataset.swapFrom,swapButton.dataset.swapTo,panel.querySelector('[data-swap-reason][aria-pressed="true"]')?.dataset.swapReason);
 }
});
function render(){
 Plan.refreshEmptySessions(state);
 $('date').value=date;$('date').removeAttribute('max');
 renderPlace();
 $('days').querySelectorAll('button').forEach(b=>b.onclick=()=>{day=Number(b.dataset.day);render();});
 $('day-title').textContent=`${sessionTitle(day)} · ${dayPlan().name}`;$('day-description').textContent=dayPlan().subtitle;
 const activeSession=session(),activePlan=routineFor(activeSession),originals=baseRoutineFor(activeSession).exercises;
 $('exercises').innerHTML=activePlan.exercises.map((ex,index)=>{
  const exchange=renderExerciseSwaps(activeSession,activePlan,originals[index],ex);
  const image=exerciseImage(ex), video=Plan.safeVideo(ex.video||'');
  const previous=lastSession(ex), prev=previous?Math.max(...previous.entries[ex.id].filter(x=>x?.done).map(x=>Number(x.kg))):null;
  const note=[ex.note,ex.body?'Registra solo el lastre añadido: 0 kg si usas tu peso corporal.':''].filter(Boolean).join(' ');
  return `<article class="exercise"><button type="button" class="ex-head exercise-details" data-photo="${ex.id}" aria-label="Ver indicaciones de ${escapeHTML(ex.name)}"><span class="photo-btn">${image?`<img src="${image}" alt="${escapeHTML(ex.name)}" loading="lazy" width="88" height="88">`:`<span class="exercise-number-art">${String(index+1).padStart(2,'0')}</span>`}</span><span class="ex-meta"><span class="ex-number">EJERCICIO ${String(index+1).padStart(2,'0')}</span><h3>${escapeHTML(ex.name)}</h3><p>${setsFor(ex).length} series · ${ex.blocks.map(b=>b.sets+' × '+escapeHTML(b.reps)).join(' / ')}</p><span class="exercise-rest">Descanso: 3 min entre series · Ver técnica ↗</span></span></button>${muscleCard(ex.id)}${note?`<p class="note">${escapeHTML(note)}</p>`:''}${video?`<a class="exercise-video quiet" href="${escapeHTML(video)}" target="_blank" rel="noopener noreferrer">Ver video referencial ↗</a>`:''}${exchange}<div class="sets-scroll"><div class="sets"><div class="set-row labels"><span>#</span><span>BLOQUE</span><span>OBJETIVO</span><span>${ex.body?'LASTRE KG':'KG'}</span><span>REPS</span><span>RIR PAUTADO</span><span>RIR REAL</span><span>LISTO</span></div>${setsFor(ex).map((set,i)=>{const v=entry(ex,i);return `<div class="set-row ${v.done?'completed':''}" data-row="${ex.id}-${i}"><span class="set-no">${i+1}</span><span class="badge ${set.type==='Top set'?'top':''}">${escapeHTML(set.type)}</span><span class="target"><span class="target-reps">${escapeHTML(set.reps)}</span>${set.kg!==''&&set.kg!==undefined?' · <span class="target-kg">'+escapeHTML(fmt(set.kg))+' kg</span>':''}</span><label class="set-field kg-field"><span>${ex.body?'LASTRE KG':'KG'}</span><input type="number" min="0" max="2000" step="any" inputmode="decimal" value="${v.kg}" placeholder="—" data-ex="${ex.id}" data-set="${i}" data-field="kg" aria-label="${escapeHTML(ex.name)}, serie ${i+1}, kilos"></label><label class="set-field reps-field"><span>REPS</span><input type="number" min="0" max="1000" step="1" inputmode="numeric" value="${v.reps}" placeholder="—" data-ex="${ex.id}" data-set="${i}" data-field="reps" aria-label="${escapeHTML(ex.name)}, serie ${i+1}, repeticiones realizadas"></label><span class="rir-target" aria-label="RIR pautado, serie ${i+1}">${escapeHTML(ex.targetRir?.[i]||'—')}</span><label class="set-field rir-field"><span>RIR REAL</span><select class="rir-real" data-ex="${ex.id}" data-set="${i}" aria-label="${escapeHTML(ex.name)}, serie ${i+1}, RIR real">${rirOptions(v.rir)}</select></label><button class="done" data-ex="${ex.id}" data-set="${i}" aria-label="Completar ${escapeHTML(ex.name)}, serie ${i+1}" aria-pressed="${v.done}">${v.done?'✓':'○'}</button></div>`;}).join('')}<p class="previous">${previous?`ÚLTIMA SESIÓN · ${pretty(previous.date)} · máxima ${fmt(prev)} kg${ex.body?' de lastre':''}`:'SIN REGISTRO ANTERIOR'}</p></div></div></article>`;
 }).join('');
 $('exercises').querySelectorAll('input').forEach(input=>input.oninput=()=>{
  const ex=dayPlan().exercises.find(e=>e.id===input.dataset.ex), i=Number(input.dataset.set), val=input.value;
  if(!input.validity.valid){input.setAttribute('aria-invalid','true');return;}input.removeAttribute('aria-invalid');
  const v={...entry(ex,i),[input.dataset.field]:val===''?'':Number(val)};if(v.kg==='')v.done=false;
  session().entries[ex.id][i]=v;session().finished=false;persist();updateRow(ex.id,i,v);updateCompletion();
 });
 $('exercises').querySelectorAll('.rir-real').forEach(input=>input.onchange=()=>{const ex=dayPlan().exercises.find(e=>e.id===input.dataset.ex),i=Number(input.dataset.set);if(!Plan.RIR.includes(input.value))return;const v={...entry(ex,i),rir:input.value};session().entries[ex.id][i]=v;persist();});
 $('exercises').querySelectorAll('.done').forEach(b=>b.onclick=()=>{
  const ex=dayPlan().exercises.find(e=>e.id===b.dataset.ex),i=Number(b.dataset.set),v={...entry(ex,i)};
  if(!v.done&&v.kg===''){toast('Introduce los kilos de esta serie. Usa 0 si no añades carga.');b.parentElement.querySelector('input').focus();return;}
  if(b.parentElement.querySelector('[aria-invalid="true"]')){toast('Revisa el valor introducido.');return;}
  v.done=!v.done;session().entries[ex.id][i]=v;session().finished=false;persist();updateRow(ex.id,i,v);updateCompletion();
 });
 $('exercises').querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{const ex=dayPlan().exercises.find(e=>e.id===b.dataset.photo);const image=exerciseImage(ex);$('photo').querySelector('img').hidden=!image;if(image)$('photo').querySelector('img').src=image;$('photo').querySelector('img').alt=ex.name;$('photo-title').textContent=ex.name;$('photo-muscles').innerHTML=muscleCard(ex.id);$('photo-caption').textContent=(image?'Imagen de referencia · Generada con IA':'STRENGTHLAB · EJERCICIO');const tips=EXERCISE_TECHNIQUE[ex.id]||['Realiza cada repetición con control, manteniendo una postura estable.','Sigue las indicaciones de Renzo para este ejercicio.'];$('photo-technique').innerHTML=tips.map(t=>'<li>'+escapeHTML(t)+'</li>').join('');$('photo-coach-note').textContent=ex.note||'';$('photo-coach-note').hidden=!ex.note;const video=Plan.safeVideo(ex.video||'');let link=$('photo-video');if(!link){link=document.createElement('a');link.id='photo-video';link.className='quiet exercise-video';link.target='_blank';link.rel='noopener noreferrer';$('photo').appendChild(link);}link.hidden=!video;link.textContent='Ver video referencial ↗';if(video)link.href=video;$('photo').showModal();});
 $('cardio-done').checked=session().cardioDone===true;$('cardio-skipped').checked=session().cardioSkipped===true;updateCompletion();window.Cloud.applyRole();if(typeof updatePeriodCaption==='function')updatePeriodCaption();if(typeof renderTrainingWeeks==='function')renderTrainingWeeks();if(!storageReady)$('save-status').textContent='Almacenamiento no disponible. Descarga una copia desde Progreso antes de salir.';
}
function updateRow(id,i,v){const row=document.querySelector(`[data-row="${id}-${i}"]`);row.classList.toggle('completed',v.done);const b=row.querySelector('button');b.setAttribute('aria-pressed',v.done);b.textContent=v.done?'✓':'○';}
function updateCompletion(){const s=session(),n=completedCount(s),t=dayPlan().exercises.reduce((n,e)=>n+setsFor(e).length,0);$('completion').textContent=`${n} / ${t} SERIES`;$('meter').style.width=(n/t*100)+'%';$('finish').disabled=n!==t||(s.cardioRequired&&!s.cardioDone&&!s.cardioSkipped)||s.finished;$('finish').textContent=s.finished?'Sesión completada ✓':'Finalizar sesión ↗';}
$('cardio-done').onchange=()=>{session().cardioDone=$('cardio-done').checked;session().cardioSkipped=false;$('cardio-skipped').checked=false;session().cardioRequired=true;session().finished=false;persist();updateCompletion();window.Cloud.applyRole();};
$('cardio-skipped').onchange=()=>{session().cardioSkipped=$('cardio-skipped').checked;session().cardioDone=false;$('cardio-done').checked=false;session().finished=false;persist();updateCompletion();};
$('finish').onclick=()=>{if(session().cardioRequired&&!session().cardioDone&&!session().cardioSkipped)return;if(completedCount(session())!==dayPlan().exercises.reduce((n,e)=>n+setsFor(e).length,0))return;session().finished=true;if(persist()){toast('Sesión completada y guardada en este navegador.');updateCompletion();}else{session().finished=false;updateCompletion();}};
$('date').onchange=()=>{if(!$('date').value||!$('date').validity.valid){$('date').value=date;return;}date=$('date').value;render();};
function showTab(next){tab=next;document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false');});['coach','registro','progreso','reporte','recordatorios'].forEach(id=>$(id).hidden=tab!==id);if(tab==='progreso')renderProgress();if(tab==='reporte'&&typeof renderReportControls==='function')renderReportControls();}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
document.querySelectorAll('[data-tab-link]').forEach(b=>b.onclick=()=>{showTab(b.dataset.tabLink);window.scrollTo({top:0,behavior:'smooth'});});
document.querySelector('.brand').onclick=e=>{e.preventDefault();showTab('registro');};
$('close-photo').onclick=()=>$('photo').close();$('photo').onclick=e=>{if(e.target===$('photo'))$('photo').close();};
let uniqueExercises=[];
// Incluye las variantes que ya tienen series, para el gráfico y el reporte.
function fillExerciseSelect(){
 const select=$('exercise-select'),current=select.value;
 const past=recordedSessions().flatMap(s=>routineFor(s).exercises.filter(ex=>s.entries[ex.id]?.some(Boolean)));
 uniqueExercises=[...new Map([...past,...homeExercises(),...ROUTINE.flatMap(d=>d.exercises),...MONTH2.newExercises()].map(e=>[e.id,e])).values()].sort((a,b)=>a.name.localeCompare(b.name,'es'));
 select.innerHTML=uniqueExercises.map(e=>`<option value="${e.id}">${escapeHTML(e.name)}</option>`).join('');
 if(uniqueExercises.some(ex=>ex.id===current))select.value=current;
}
fillExerciseSelect();
$('exercise-select').onchange=drawChart;
function renderProgress(){fillExerciseSelect();const list=recordedSessions(),done=list.filter(s=>s.finished).length,sets=list.reduce((n,s)=>n+completedCount(s),0);$('stats').innerHTML=[['Sesiones completas',done],['Series registradas',sets],['Días entrenados',new Set(list.filter(s=>completedCount(s)>0).map(s=>s.date)).size]].map(([label,n])=>`<div class="stat"><strong>${n}</strong><span>${label}</span></div>`).join('');drawChart();$('history').innerHTML=list.length?list.slice().reverse().map(s=>`<div class="history-row"><div><b>${sessionTitle(s.day)} · ${escapeHTML(routineFor(s).name)}</b><small>${pretty(s.date)} · ${completedCount(s)} / ${routineFor(s).exercises.reduce((n,e)=>n+setsFor(e).length,0)} series · ${s.finished?'Completada':'En curso'} · ${isHomeDay(s.day)?'Cardio':'Bicicleta'}: ${s.cardioDone?'15 min ✓':s.cardioSkipped?'omitida por molestias':s.cardioRequired?'pendiente':'sin registro'}</small>${sessionSwaps(s,baseRoutineFor(s)).map(swap=>`<small>${escapeHTML(swap.name)}: ${swapSummary(swap.original,swap.reason).replace(/^E/,'e')}</small>`).join('')}</div><button class="quiet" data-session="${s.date}_${s.day}">Ver registro ↗</button></div>`).join(''):'<div class="empty">Sin sesiones registradas.</div>';$('history').querySelectorAll('button').forEach(b=>b.onclick=()=>{const s=state.sessions[b.dataset.session];day=s.day;date=s.date;render();showTab('registro');window.scrollTo({top:0,behavior:'smooth'});});}
function drawChart(){const id=$('exercise-select').value,ex=uniqueExercises.find(e=>e.id===id);const points=recordedSessions().filter(s=>s.entries[id]?.some(v=>v?.done)).map(s=>({date:s.date,day:s.day,kg:Math.max(...s.entries[id].filter(v=>v?.done).map(v=>Number(v.kg)))}));if(!points.length){$('chart').innerHTML='<div class="empty">Sin cargas registradas para este ejercicio.</div>';return;}const recent=points.slice(-12),max=Math.max(1,...recent.map(p=>p.kg))*1.15,w=720,h=240,left=48,right=24,top=20,bottom=40;const xy=recent.map((p,i)=>({x:recent.length===1?w/2:left+i*(w-left-right)/(recent.length-1),y:top+(h-top-bottom)*(1-p.kg/max),...p}));const grid=[0,.25,.5,.75,1].map(f=>{const y=top+(h-top-bottom)*(1-f);return `<line x1="${left}" y1="${y}" x2="${w-right}" y2="${y}" stroke="#34312a"/><text x="${left-9}" y="${y+4}" fill="#a19a8d" text-anchor="end" font-size="11">${fmt(max*f)}</text>`;}).join('');$('chart').innerHTML=`<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Evolución de ${escapeHTML(ex.name)} en kilogramos"><title>${escapeHTML(ex.name)}: ${recent.map(p=>pretty(p.date)+' '+fmt(p.kg)+' kg').join('; ')}</title>${grid}<polyline points="${xy.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="#c9a96e" stroke-width="2.5"/>${xy.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#c9a96e"><title>${pretty(p.date)} · ${sessionTitle(p.day)}: ${fmt(p.kg)} kg</title></circle><text x="${p.x}" y="${p.y-12}" text-anchor="middle" font-size="11" fill="#f5f0e8">${fmt(p.kg)}</text>${recent.length<7||i%2===0?`<text x="${p.x}" y="${h-12}" text-anchor="middle" font-size="10" fill="#a19a8d">${p.date.slice(8)}/${p.date.slice(5,7)}</text>`:''}`).join('')}</svg><p class="previous">ÚLTIMA CARGA · ${fmt(points.at(-1).kg)} kg${ex.body?' de lastre':''} · ${pretty(points.at(-1).date)}</p>`;}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('backup').onclick=()=>download('itallo-benedetti-copia-'+today()+'.json',JSON.stringify(state,null,2),'application/json');
$('export').onclick=()=>{const rows=[['Fecha','Lugar','Día','Ejercicio','Serie','Bloque','Repeticiones objetivo','Kg objetivo','Kg','Reps realizadas','RIR pautado','RIR real','Completada','En lugar de','Motivo del cambio']];for(const s of recordedSessions())for(const ex of routineFor(s).exercises){const swap=sessionSwaps(s,baseRoutineFor(s)).find(item=>item.id===ex.id);setsFor(ex).forEach((set,i)=>{const v=s.entries[ex.id]?.[i];if(v&&(v.kg!==''||v.reps!==''||(v.rir??'')!==''||v.done))rows.push([s.date,placeName(s.day),dayInPlan(s.day)+1,ex.name,i+1,set.type,set.reps,set.kg,v.kg,v.reps,ex.targetRir?.[i]||'',v.rir??'',v.done?'Sí':'No',swap?.original||'',swap?.reason||'']);});}for(const s of recordedSessions())if(s.cardioRequired||s.cardioDone)rows.push([s.date,placeName(s.day),dayInPlan(s.day)+1,cardioName(s.day),'','Final','15 min','','','','','',s.cardioDone?'Sí':s.cardioSkipped?'Omitida por molestias':'No','','']);if(rows.length===1){toast('Todavía no hay registros para descargar.');return;}download('itallo-benedetti-historial.csv','\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');};
function validateBackup(data){if(data?.coachPlan)Plan.upgrade(data.coachPlan);if(data?.athlete!=='itallo-benedetti')throw Error('La copia no corresponde a Itallo Benedetti Gomez');if(data?.programStart&&!/^\d{4}-\d{2}-\d{2}$/.test(data.programStart))throw Error('Fecha de inicio inválida');if(!data||data.version!==1||!data.sessions||typeof data.sessions!=='object'||Array.isArray(data.sessions))throw Error('Formato incorrecto');const sessions=Object.entries(data.sessions);if(sessions.length>10000)throw Error('Copia demasiado grande');for(const [key,s]of sessions){if(!s||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!Number.isInteger(s.day)||s.day<0||s.day>=DAYS_PER_PLACE*2||key!==s.date+'_'+s.day||typeof s.finished!=='boolean'||!s.entries||Array.isArray(s.entries))throw Error('Sesión inválida');if(('cardioSkipped' in s&&typeof s.cardioSkipped!=='boolean'))throw Error('Estado de bicicleta inválido');if(('cardioDone' in s&&typeof s.cardioDone!=='boolean')||('cardioRequired' in s&&typeof s.cardioRequired!=='boolean'))throw Error('Bicicleta inválida');if(s.plan)window.Cloud.validateDay(s.plan);validateExerciseSwaps(s,baseRoutineFor(s));const allowed=routineFor(s).exercises;for(const [id,arr]of Object.entries(s.entries)){const ex=allowed.find(e=>e.id===id);if(!ex||!Array.isArray(arr)||arr.length>setsFor(ex).length)throw Error('Ejercicio inválido');for(const v of arr){if(v===null)continue;if(v?.rir!==undefined&&!Plan.RIR.includes(v.rir))throw Error('RIR inválido');if(!v||typeof v.done!=='boolean'||!['kg','reps'].every(k=>v[k]===''||(typeof v[k]==='number'&&Number.isFinite(v[k])&&v[k]>=0&&v[k]<=(k==='kg'?2000:1000)))||v.done&&v.kg==='')throw Error('Carga inválida');}}}}
$('import').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5000000)throw Error('Archivo demasiado grande');const data=JSON.parse(await file.text());validateBackup(data);if(!confirm('¿Importar esta copia? Las sesiones con la misma fecha y día reemplazarán las guardadas aquí.'))return;state.sessions={...state.sessions,...data.sessions};if(data.coachPlan){state.coachPlan=Plan.apply(Plan.upgrade(data.coachPlan));Plan.refreshEmptySessions(state);}if(data.programStart)state.programStart=data.programStart;if(data.trainingSchedule)state.trainingSchedule=data.trainingSchedule;storageReady=true;persist();render();renderProgress();window.renderReminders?.();toast('Copia importada.');}catch(err){toast('No se pudo importar: '+err.message);}finally{e.target.value='';}};
window.acceptCloudState=next=>{state=next;fillExerciseSelect();render();if(tab==='progreso')renderProgress();if(tab==='reporte'&&typeof renderReportControls==='function'){renderReportControls();$('report-output').innerHTML='<div class="empty">Genera el reporte actualizado.</div>';}};
render();

window.showTrainingTab=showTab;
window.openTrainingSession=key=>{const s=state.sessions[key];if(!s)return;day=s.day;date=s.date;render();showTab('registro');window.scrollTo({top:0,behavior:'smooth'});};

