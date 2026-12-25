import {adventureMonthBounds, clockSeconds, fillAdventure, planDurations, prioritizeAdventure} from './daily-adventure.js?v=13.6.0';
import {readAdventure, readAdventureMonth, sameAdventure, saveAdventure} from './adventure-sync.js';

const DAY=86400000;

export const universeRoutes={
 grammar:'grammar',
 vocabulary:'vocabulary',
 speaking:'speaking',
 listening:'listening',
 reading:'reading'
};

export const universeLabels={
 grammar:'Grammar Forge',
 vocabulary:'Vocabulary Engine',
 speaking:'Speaking Arena',
 listening:'Listening Lab',
 reading:'Reading Expedition'
};

export function localDay(value=new Date()){
 const date=value instanceof Date?value:new Date(value);
 if(Number.isNaN(date.getTime()))return '';
 const offset=date.getTimezoneOffset()*60000;
 return new Date(date.getTime()-offset).toISOString().slice(0,10);
}

export function initialUniverseState(){return {minutes:20,checked:[],note:''};}

export function normalizeUniverseState(value){
 const base=initialUniverseState();
 if(!value||typeof value!=='object')return base;
 const minutes=planDurations.includes(Number(value.minutes))?Number(value.minutes):base.minutes;
 const checked=Array.isArray(value.checked)?[...new Set(value.checked.filter(x=>typeof x==='string'&&x.length<80))].slice(0,64):[];
 return {minutes,checked,note:typeof value.note==='string'?value.note.slice(0,800):''};
}

export function studyStreak(sessions=[],now=new Date()){
 const days=new Set(sessions.filter(x=>x?.created_at && Number.isFinite(Date.parse(x.created_at)) && Date.parse(x.created_at)<=new Date(now).getTime()).map(x=>localDay(x.created_at)).filter(Boolean));
 let cursor=localDay(now),streak=0;
 while(days.has(cursor)){
  streak++;
  const date=new Date(cursor+'T12:00:00');
  cursor=localDay(new Date(date.getTime()-DAY));
 }
 return streak;
}

export function weakestSkill(profile={}){
 const progress=profile.skill_progress||{};
 return Object.keys(universeRoutes).sort((a,b)=>Number(progress[a]??0)-Number(progress[b]??0))[0]||'grammar';
}

export function buildUniverseMissions({profile={},nextLesson=null,vocabProgress=[],sessions=[],records=[]}={}){
 const due=vocabProgress.filter(x=>x?.due_at&&new Date(x.due_at)<=new Date()).length;
 const weak=weakestSkill(profile);
 const missions=[];
 if(nextLesson)missions.push({
  id:'campaign:'+nextLesson.id,
  kind:'campaign',
  icon:'✦',
  title:nextLesson.title,
  detail:`${nextLesson.skill||'Кампания'} · ${nextLesson.questions?.length||0} заданий`,
  action:'lesson',
  lessonId:nextLesson.id,
  minutes:20
 });
 if(due)missions.push({
  id:'vocabulary:due',kind:'vocabulary',icon:'◌',title:`Повтори ${Math.min(due,10)} карточек`,
  detail:`В очереди ${due} · интервалы определяет твоя история повторений`,action:'page',page:'vocabulary',minutes:10
 });
 else missions.push({
  id:'vocabulary:new',kind:'vocabulary',icon:'◌',title:'Добавь 5 новых слов в контекст',
  detail:'Открой словарь, выбери двуязычные карточки и составь свой пример.',action:'page',page:'vocabulary',minutes:10
 });
 missions.push({
  id:'skill:'+weak,kind:weak,icon:{grammar:'⌘',speaking:'◐',listening:'◖',reading:'▤',vocabulary:'◌'}[weak],
  title:`Укрепи ${universeLabels[weak]}`,
  detail:`Самый низкий ориентир сейчас: ${Number(profile.skill_progress?.[weak]??0)}%. Это маршрут, не официальный CEFR-результат.`,action:'page',page:universeRoutes[weak],minutes:15
 });
 const recent=records.filter(x=>x?.metadata?.review==='pending').length;
 missions.push({
  id:'reflection',kind:'reflection',icon:'✎',title:'Запиши один вывод после практики',
  detail:recent?`Есть ${recent} работ(ы) в ожидании разбора. Сформулируй, что проверишь в следующий раз.`:'Заметка остаётся только на этом устройстве и не начисляет XP.',action:'page',page:'journal',minutes:5
 });
 return missions;
}

export function durationPlan(missions,minutes){
 const target=Number(minutes)||20;
 let used=0;
 return missions.map((mission,index)=>{
  const estimate=index===0?Math.max(5,Math.min(mission.minutes,target)):mission.minutes;
  const included=index===0||used+estimate<=target;
  if(included)used+=estimate;
  return {...mission,included};
 });
}

export function createUniverse({$,e,db,getUser,getProfile,getNextLesson,getReview,getRecall,getVocabProgress,getSessions,getRecords,goLesson,goPage,goRecall}={}){
 let state=initialUniverseState();
 let owner=null;
 let day='';
 let timer=null;
 let tick=null;
 let generation=0;
 let cloud={};
 const key=()=>owner?`english-rpg:universe:${owner}:${day}`:'';
 const load=()=>{
  owner=getUser?.()?.id||null;
  day=localDay();
  timer=null;
  cloud={revision:null,backup:null,busy:false,message:'',month:day.slice(0,7)};
  if(!owner){state=initialUniverseState();return;}
  try{
   const saved=JSON.parse(localStorage.getItem(key())||'null');
   state=normalizeUniverseState(saved);
   if(Number.isInteger(saved?.revision)&&saved.revision>0)cloud.revision=saved.revision;
   if(saved?.backup&&typeof saved.backup==='object')cloud.backup=normalizeUniverseState(saved.backup);
   const clock=saved?.timer;
   if(clock && typeof clock.id==='string' && clock.id.length>0 && clock.id.length<80
    && Number.isInteger(clock.limit) && clock.limit>0 && clock.limit<=1800
    && Number.isInteger(clock.left) && clock.left>=0 && clock.left<=clock.limit
    && Number.isFinite(clock.endsAt) && clock.endsAt>=0)timer={...clock,title:typeof clock.title==='string'?clock.title.slice(0,200):''};
  }catch{state=initialUniverseState();}
 };
 const save=()=>{
  try{
   if(owner)localStorage.setItem(key(),JSON.stringify({...state,timer,revision:cloud.revision,backup:cloud.backup}));
   return !!owner;
  }catch{return false;}
 };
 const paintCloud=()=>{
  const panel=$('universeCloud');
  if(!panel)return;
  panel.querySelector('[role=status]').textContent=cloud.message;
  panel.querySelectorAll('button').forEach(button=>button.disabled=cloud.busy);
  panel.querySelector('[data-cloud-undo]').hidden=!cloud.backup;
 };

 async function syncAdventure(mode){
  if(!db||!owner||cloud.busy)return;
  if(day!==localDay()){render();return;}
  const scope={owner,day};
  const request=cloud;
  const isCurrent=()=>cloud===request&&getUser()?.id===scope.owner&&localDay()===scope.day;
  request.busy=true;
  request.message='Связываюсь с облаком…';
  paintCloud();
  let restored=false;
  try{
   if(mode==='save'){
    const snapshot=normalizeUniverseState(state);
    const result=await saveAdventure(db,scope,snapshot,request.revision,isCurrent);
    if(!isCurrent())return;
    if(result.conflict){
     request.message='На другом устройстве есть другая версия. Чтобы сравнить, загрузи её. Текущий черновик можно будет вернуть.';
    }else{
     request.revision=result.revision;
     save();
     request.message=sameAdventure(snapshot,state)?'Облачная копия сохранена.':'Копия сохранена. Более свежие правки ещё на этом устройстве.';
     if(request.historyOpen&&request.month===scope.day.slice(0,7))loadHistory(request.month);
    }
   }else{
    const remote=await readAdventure(db,scope);
    if(!isCurrent())return;
    if(!remote){request.message='На эту дату облачной копии пока нет.';return;}
    const incoming=normalizeUniverseState(remote);
    if(!sameAdventure(state,incoming)){
     request.backup=normalizeUniverseState(state);
     state=incoming;
     restored=true;
    }
    request.revision=remote.revision;
    save();
    request.message='Загружена облачная копия на сегодня.';
   }
  }catch{
   if(isCurrent())request.message='Не удалось связаться с облаком. Можно продолжить в этом браузере и повторить синхронизацию позже.';
  }finally{
   request.busy=false;
   if(isCurrent()){
    if(restored)render();
    else paintCloud();
   }
  }
 }

 function paintHistory(){
  const host=$('universeSavedPlans');
  if(!host)return;
  const history=cloud.history;
  const form=$('universeHistoryForm');
  form.querySelector('button').disabled=!!history?.loading;
  if(!history||history.loading||history.error){
   host.textContent=history?.loading?'Загружаю планы…':history?.error?'Не удалось загрузить планы. Попробуй ещё раз.':'';
   return;
  }
  const minutesByDay=new Map();
  for(const entry of getSessions?.()??[]){
   const day=localDay(entry.created_at);
   minutesByDay.set(day,(minutesByDay.get(day)??0)+Math.max(0,Number(entry.minutes)||0));
  }
  host.innerHTML=history.rows.length
   ? '<ul>'+history.rows.map(row=>'<li><time datetime="'+e(row.day)+'">'+e(row.day)+'</time> · план '+e(row.minutes)+' мин · отметок '+row.checked.length+' · в учебном журнале '+(minutesByDay.get(row.day)??0)+' мин</li>').join('')+'</ul>'
   : 'За этот месяц облачных планов нет.';
 }

 async function loadHistory(month){
  const bounds=adventureMonthBounds(month);
  if(!bounds||!owner||cloud.history?.loading)return;
  const request=cloud;
  const uid=owner;
  const isCurrent=()=>cloud===request&&getUser()?.id===uid;
  request.month=month;
  request.history={loading:true};
  paintHistory();
  try{
   const rows=await readAdventureMonth(db,uid,bounds.start,bounds.end);
   if(isCurrent())request.history={rows};
  }catch{
   if(isCurrent())request.history={error:true};
  }
  if(isCurrent())paintHistory();
 }
 const render=()=>{
  const host=$?.('universeControl');
  if(!host)return;
  const uid=getUser?.()?.id||null;
  clearInterval(tick);
  const renderGeneration=++generation;
  if(uid!==owner||day!==localDay())load();
  // Old DOM handlers must never write a previous account or day.
  const current=()=>renderGeneration===generation && uid===(getUser?.()?.id||null) && day===localDay();
  const ensureCurrent=()=>{if(current())return true;if(renderGeneration===generation)render();return false;};
  const profile=getProfile?.()||{};
  const sessions=getSessions?.()||[];
  const missions=buildUniverseMissions({profile,nextLesson:getNextLesson?.()||null,vocabProgress:[...(getVocabProgress?.()||[])],sessions,records:getRecords?.()||[]});
  const review=getReview?.();
  if(review)missions.unshift({id:'review:'+review.id, kind:'grammar', icon:'◎', title:'Повтори: '+review.title,
   detail:review.reason, action:'review', page:'mastery', lessonId:review.id, minutes:15});
  const recall=getRecall?.();
  if(recall){
   const when=recall.due<day?'Просрочено':'На сегодня';
   missions.unshift({id:'recall:'+recall.sourceId,kind:'grammar',icon:'◎',title:'Отложенная практика: '+recall.construction,
    detail:when+' · '+recall.lesson+(recall.repeated>1?' · ошибок в вопросе: '+recall.repeated:''),
    action:'recall',page:'mastery',minutes:5});
  }
  const plan=fillAdventure(prioritizeAdventure(missions),state.minutes);
  const checked=plan.filter(x=>state.checked.includes(x.id)).length;
  const skill=weakestSkill(profile), done=state.checked.length, total=plan.length||1;
  const average=Math.round(Object.values(profile.skill_progress||{}).reduce((sum,value)=>sum+Number(value||0),0)/5);
  host.innerHTML=`<section class="universe-hero"><div><div class="eyebrow">ENGLISH UNIVERSE · PERSONAL ROUTE</div><h1>Прокладывай маршрут, а не просто ставь галочки</h1><p>Один живой маршрут связывает кампанию, повторение слов и навыки, которым сейчас нужно больше внимания. Отметки приватны для этого браузера и не меняют XP или облачный прогресс.</p><div class="universe-pills"><span>✦ ${e(universeLabels[skill])} в фокусе</span><span>◷ ${studyStreak(sessions)} дней подряд</span><span>◎ ${average}% средний ориентир</span></div></div><div class="universe-orbit" aria-hidden="true"><i></i><b>${checked}/${total}</b><small>шагов</small></div></section><div class="universe-metrics"><article><small>СЕГОДНЯ</small><b>${done}</b><span>личных отметок</span></article><article><small>МАРШРУТ</small><b>${state.minutes} мин</b><span>можно менять без потери данных</span></article><article><small>КОМПАС</small><b>${e(universeLabels[skill])}</b><span>следующая полезная практика</span></article><article><small>ПРОГРЕСС</small><b>${Math.round(checked/total*100)}%</b><span>сессии на сегодня</span></article></div><section class="universe-panel"><div class="universe-panel-head"><div><div class="eyebrow">MISSION CONTROL</div><h2>Собери сегодняшнюю экспедицию</h2></div><div class="universe-durations" role="group" aria-label="Длина учебной сессии">${[5,20,60,180].map(minutes=>`<button type="button" data-universe-duration="${minutes}" aria-pressed="${state.minutes===minutes}">${minutes} мин</button>`).join('')}</div></div><p class="muted">Выбирай реальное время. Доска не обещает результат и не подменяет выполненную практику.</p><div class="universe-missions">${plan.map(mission=>`<article class="universe-mission ${state.checked.includes(mission.id)?'is-done':''}"><button type="button" class="universe-check" data-universe-check="${e(mission.id)}" aria-pressed="${state.checked.includes(mission.id)}" aria-label="Отметить: ${e(mission.title)}">${state.checked.includes(mission.id)?'✓':'○'}</button><div class="universe-mission-icon" aria-hidden="true">${mission.icon}</div><div class="universe-mission-copy"><small>${e(mission.kind.toUpperCase())}</small><h3>${e(mission.title)}</h3><p>${e(mission.detail)}</p></div>${mission.action==='lesson'?`<button type="button" class="universe-go" data-universe-lesson="${e(mission.lessonId)}">Открыть миссию</button>`:`<button type="button" class="universe-go" data-universe-page="${e(mission.page)}">Перейти</button>`}</article>`).join('')}</div><div class="universe-progress"><div class="bar"><i style="width:${Math.round(checked/total*100)}%"></i></div><span>${checked===total?'Маршрут на сегодня собран. Вернись завтра за новой связкой задач.':`Готово ${checked} из ${total}. Отмечай только то, что действительно сделал(а).`}</span></div></section><section class="universe-grid"><article class="universe-panel universe-constellation"><div class="eyebrow">SKILL CONSTELLATION</div><h2>Карта пяти навыков</h2><p class="muted">Позиции строятся из уже сохранённого учебного профиля; это не автоматическая оценка уровня.</p><div class="universe-stars">${Object.keys(universeRoutes).map(name=>{const value=Math.max(0,Math.min(100,Number(profile.skill_progress?.[name]||0)));return `<button type="button" data-universe-page="${universeRoutes[name]}" class="universe-star ${name===skill?'is-focus':''}" style="--star:${value}%"><span>${e(universeLabels[name])}</span><b>${value}%</b><i><em></em></i></button>`;}).join('')}</div></article><article class="universe-panel universe-log"><div class="eyebrow">CAPTAIN'S NOTE</div><h2>Что заметил(а) сегодня?</h2><p class="muted">Короткая личная заметка хранится только в этом браузере для текущего аккаунта. Она не отправляется в базу и не видна другим.</p><label for="universeNote">Мой вывод</label><textarea id="universeNote" maxlength="800" placeholder="Например: I can hear the difference between did and do now.">${e(state.note)}</textarea><div class="universe-note-footer"><span id="universeNoteStatus">${state.note?'Сохранено на этом устройстве.':'До 800 символов.'}</span><button type="button" data-universe-clear>Очистить заметку</button></div></article></section>`;
  const durations=host.querySelector('.universe-durations');
  durations.innerHTML=planDurations.map(minutes=>`<button type="button" data-universe-duration="${minutes}" aria-pressed="${state.minutes===minutes}">${minutes} мин</button>`).join('');
  const rows=host.querySelectorAll('.universe-mission');
  rows.forEach((row,i)=>{
   const mission=plan[i];
   row.querySelector('small').append(' · '+mission.minutes+' мин');
   const action=row.querySelector('.universe-go');
   if(!mission.action)action.remove();
   else if(mission.action==='review'){
    action.removeAttribute('data-universe-page');
    action.onclick=()=>goLesson(mission.lessonId);
   }
   else if(mission.action==='recall'){
    action.removeAttribute('data-universe-page');
    action.setAttribute('data-universe-recall','');
    action.textContent='Начать повторение';
    action.onclick=()=>{if(ensureCurrent())goRecall?.();};
   }
  });
  const clock=document.createElement('section');
  clock.className='academy-toolbar';
  clock.innerHTML='<label for="universeTimerStep">Таймер шага</label><select id="universeTimerStep"></select><output id="universeClock" aria-live="off"></output><button type="button" id="universeTimerToggle"></button><button type="button" id="universeTimerReset">Сбросить таймер</button>';
  host.querySelector('.universe-progress').after(clock);
  const step=clock.querySelector('select');
  const toggle=clock.querySelector('#universeTimerToggle');
  const reset=clock.querySelector('#universeTimerReset');
  const options=plan.filter(m=>m.id===timer?.id||!state.checked.includes(m.id));
  if(timer&&!options.some(m=>m.id===timer.id))options.unshift({id:timer.id,title:timer.title||'Текущий таймер (вне маршрута)'});
  step.innerHTML=options.map(m=>`<option value="${e(m.id)}">${e(m.title)}</option>`).join('');
  if(timer)step.value=timer.id;
  const paintClock=()=>{
   const selected=plan.find(m=>m.id===step.value);
   const left=timer?.id===step.value ? clockSeconds(timer) : (selected?.minutes??0)*60;
   const running=timer?.id===step.value && timer?.endsAt && left>0;
   clock.querySelector('output').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
   toggle.textContent=running?'Пауза':left===0?'Начать заново':timer?.id===step.value?'Продолжить':'Старт';
   toggle.disabled=!selected&&(!timer||left===0||timer.id!==step.value);
   reset.disabled=!timer;
   step.disabled=!!running;
   return {selected,left,running};
  };
  step.onchange=paintClock;
  toggle.onclick=()=>{
   if(!ensureCurrent()||toggle.disabled)return;
   const {selected,left,running}=paintClock();
   if(running)timer={...timer,left,endsAt:0};
   else{
    const limit=timer?.id===step.value&&left>0?timer.limit:selected.minutes*60;
    const seconds=left||limit;
    timer={id:step.value,title:selected?.title||timer?.title,limit,left:seconds,endsAt:Date.now()+seconds*1000};
   }
   save();
   paintClock();
  };
  reset.onclick=()=>{if(!ensureCurrent())return;timer=null;save();render();host.querySelector('#universeTimerToggle')?.focus();};
  paintClock();
  const thisTick=setInterval(()=>{
   if(!host.isConnected||renderGeneration!==generation){clearInterval(thisTick);return;}
   if(host.closest('[hidden]'))return;
   if(!current()){render();return;}
   paintClock();
  },1000);
  tick=thisTick;
  host.querySelectorAll('[data-universe-duration]').forEach(button=>button.onclick=()=>{if(!ensureCurrent())return;state.minutes=Number(button.dataset.universeDuration);save();render();host.querySelector('[data-universe-duration="'+state.minutes+'"]')?.focus();});
  host.querySelectorAll('[data-universe-check]').forEach(button=>button.onclick=()=>{if(!ensureCurrent())return;const id=button.dataset.universeCheck;state.checked=state.checked.includes(id)?state.checked.filter(x=>x!==id):[...state.checked,id];save();render();});
  host.querySelectorAll('[data-universe-lesson]').forEach(button=>button.onclick=()=>goLesson?.(button.dataset.universeLesson));
  host.querySelectorAll('[data-universe-page]').forEach(button=>button.onclick=()=>goPage?.(button.dataset.universePage));
  const note=host.querySelector('#universeNote');
  note?.addEventListener('input',()=>{
   if(!ensureCurrent())return;
   state.note=note.value.slice(0,800);
   const stored=save();
   const status=host.querySelector('#universeNoteStatus');
   if(status)status.textContent=stored?'Сохранено на этом устройстве.':'Браузер недоступен для сохранения. Можно сохранить в облаке.';
  });
  host.querySelector('[data-universe-clear]')?.addEventListener('click',()=>{if(!ensureCurrent())return;state.note='';save();render();});
  host.querySelector('.universe-hero p').textContent='Маршрут связывает кампанию, повторение слов и навыки, которым сейчас нужно больше внимания. Отмеченные шаги не начисляют XP.';
  host.querySelector('.universe-log > p').textContent='Заметка сохраняется в этом браузере. Чтобы открыть её вместе с маршрутом на другом устройстве, сохрани облачную копию.';
  if(db&&owner){
   const panel=document.createElement('section');
   panel.id='universeCloud';
   panel.className='universe-panel';
   panel.style.marginTop='16px';
   panel.innerHTML='<h2>План на другом устройстве</h2><p class="muted">Облачная копия содержит выбранное время, отметки и заметку. Таймер относится к этому браузеру.</p><div class="row"><button type="button" data-cloud-save>Сохранить в облаке</button><button type="button" data-cloud-load>Загрузить из облака</button><button type="button" data-cloud-undo hidden>Вернуть местный черновик</button></div><p role="status"></p>';
   host.append(panel);
   panel.querySelector('[data-cloud-save]').onclick=()=>{if(ensureCurrent())syncAdventure('save');};
   panel.querySelector('[data-cloud-load]').onclick=()=>{if(ensureCurrent())syncAdventure('load');};
   panel.querySelector('[data-cloud-undo]').onclick=()=>{
    if(!ensureCurrent()||!cloud.backup)return;
    const before=state;
    state=cloud.backup;
    cloud.backup=before;
    cloud.message='Вернулся местный черновик. Облачная копия обновится, если нажать «Сохранить в облаке».';
    save();
    render();
   };
   paintCloud();
   const history=document.createElement('details');
   history.open=!!cloud.historyOpen;
   history.className='universe-panel';
   history.style.marginTop='16px';
   history.innerHTML='<summary>История сохранённых планов</summary><form id="universeHistoryForm" class="academy-toolbar"><label for="universeMonth">Месяц</label><input id="universeMonth" type="month" min="2000-01" max="2099-12" required><button type="submit">Показать</button></form><div id="universeSavedPlans" role="status"></div>';
   host.append(history);
   $('universeMonth').value=cloud.month;
   history.ontoggle=()=>{
    if(!history.isConnected||!ensureCurrent())return;
    cloud.historyOpen=history.open;
    if(history.open&&!cloud.history)loadHistory(cloud.month);
   };
   $('universeHistoryForm').onsubmit=event=>{event.preventDefault();if(ensureCurrent())loadHistory($('universeMonth').value);};
   paintHistory();
  }
 };
 return {render,reset(){clearInterval(tick);generation++;owner=null;day='';timer=null;cloud={};state=initialUniverseState();}};
}
