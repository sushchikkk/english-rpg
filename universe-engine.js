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
 const minutes=[5,20,60,180].includes(Number(value.minutes))?Number(value.minutes):base.minutes;
 const checked=Array.isArray(value.checked)?[...new Set(value.checked.filter(x=>typeof x==='string'&&x.length<80))]:[];
 return {minutes,checked,note:typeof value.note==='string'?value.note.slice(0,800):''};
}

export function studyStreak(sessions=[],now=new Date()){
 const days=new Set(sessions.map(x=>localDay(x?.created_at)).filter(Boolean));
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

export function createUniverse({$,e,getUser,getProfile,getNextLesson,getVocabProgress,getSessions,getRecords,goLesson,goPage}={}){
 let state=initialUniverseState();
 let owner=null;
 const key=()=>owner?`english-rpg:universe:${owner}:${localDay()}`:'';
 const load=()=>{
  owner=getUser?.()?.id||null;
  if(!owner){state=initialUniverseState();return;}
  try{state=normalizeUniverseState(JSON.parse(localStorage.getItem(key())||'null'));}catch{state=initialUniverseState();}
 };
 const save=()=>{try{if(owner)localStorage.setItem(key(),JSON.stringify(state));}catch{}}
 const render=()=>{
  const host=$?.('universeControl');
  if(!host)return;
  const uid=getUser?.()?.id||null;
  if(uid!==owner)load();
  const profile=getProfile?.()||{};
  const sessions=getSessions?.()||[];
  const missions=buildUniverseMissions({profile,nextLesson:getNextLesson?.()||null,vocabProgress:[...(getVocabProgress?.()||[])],sessions,records:getRecords?.()||[]});
  const plan=durationPlan(missions,state.minutes).filter(x=>x.included);
  const checked=plan.filter(x=>state.checked.includes(x.id)).length;
  const skill=weakestSkill(profile), done=state.checked.length, total=plan.length||1;
  const average=Math.round(Object.values(profile.skill_progress||{}).reduce((sum,value)=>sum+Number(value||0),0)/5);
  host.innerHTML=`<section class="universe-hero"><div><div class="eyebrow">ENGLISH UNIVERSE · PERSONAL ROUTE</div><h1>Прокладывай маршрут, а не просто ставь галочки</h1><p>Один живой маршрут связывает кампанию, повторение слов и навыки, которым сейчас нужно больше внимания. Отметки приватны для этого браузера и не меняют XP или облачный прогресс.</p><div class="universe-pills"><span>✦ ${e(universeLabels[skill])} в фокусе</span><span>◷ ${studyStreak(sessions)} дней подряд</span><span>◎ ${average}% средний ориентир</span></div></div><div class="universe-orbit" aria-hidden="true"><i></i><b>${checked}/${total}</b><small>шагов</small></div></section><div class="universe-metrics"><article><small>СЕГОДНЯ</small><b>${done}</b><span>личных отметок</span></article><article><small>МАРШРУТ</small><b>${state.minutes} мин</b><span>можно менять без потери данных</span></article><article><small>КОМПАС</small><b>${e(universeLabels[skill])}</b><span>следующая полезная практика</span></article><article><small>ПРОГРЕСС</small><b>${Math.round(checked/total*100)}%</b><span>сессии на сегодня</span></article></div><section class="universe-panel"><div class="universe-panel-head"><div><div class="eyebrow">MISSION CONTROL</div><h2>Собери сегодняшнюю экспедицию</h2></div><div class="universe-durations" role="group" aria-label="Длина учебной сессии">${[5,20,60,180].map(minutes=>`<button type="button" data-universe-duration="${minutes}" aria-pressed="${state.minutes===minutes}">${minutes} мин</button>`).join('')}</div></div><p class="muted">Выбирай реальное время. Доска не обещает результат и не подменяет выполненную практику.</p><div class="universe-missions">${plan.map(mission=>`<article class="universe-mission ${state.checked.includes(mission.id)?'is-done':''}"><button type="button" class="universe-check" data-universe-check="${e(mission.id)}" aria-pressed="${state.checked.includes(mission.id)}" aria-label="Отметить: ${e(mission.title)}">${state.checked.includes(mission.id)?'✓':'○'}</button><div class="universe-mission-icon" aria-hidden="true">${mission.icon}</div><div class="universe-mission-copy"><small>${e(mission.kind.toUpperCase())}</small><h3>${e(mission.title)}</h3><p>${e(mission.detail)}</p></div>${mission.action==='lesson'?`<button type="button" class="universe-go" data-universe-lesson="${e(mission.lessonId)}">Открыть миссию</button>`:`<button type="button" class="universe-go" data-universe-page="${e(mission.page)}">Перейти</button>`}</article>`).join('')}</div><div class="universe-progress"><div class="bar"><i style="width:${Math.round(checked/total*100)}%"></i></div><span>${checked===total?'Маршрут на сегодня собран. Вернись завтра за новой связкой задач.':`Готово ${checked} из ${total}. Отмечай только то, что действительно сделал(а).`}</span></div></section><section class="universe-grid"><article class="universe-panel universe-constellation"><div class="eyebrow">SKILL CONSTELLATION</div><h2>Карта пяти навыков</h2><p class="muted">Позиции строятся из уже сохранённого учебного профиля; это не автоматическая оценка уровня.</p><div class="universe-stars">${Object.keys(universeRoutes).map(name=>{const value=Math.max(0,Math.min(100,Number(profile.skill_progress?.[name]||0)));return `<button type="button" data-universe-page="${universeRoutes[name]}" class="universe-star ${name===skill?'is-focus':''}" style="--star:${value}%"><span>${e(universeLabels[name])}</span><b>${value}%</b><i><em></em></i></button>`;}).join('')}</div></article><article class="universe-panel universe-log"><div class="eyebrow">CAPTAIN'S NOTE</div><h2>Что заметил(а) сегодня?</h2><p class="muted">Короткая личная заметка хранится только в этом браузере для текущего аккаунта. Она не отправляется в базу и не видна другим.</p><label for="universeNote">Мой вывод</label><textarea id="universeNote" maxlength="800" placeholder="Например: I can hear the difference between did and do now.">${e(state.note)}</textarea><div class="universe-note-footer"><span id="universeNoteStatus">${state.note?'Сохранено на этом устройстве.':'До 800 символов.'}</span><button type="button" data-universe-clear>Очистить заметку</button></div></article></section>`;
  host.querySelectorAll('[data-universe-duration]').forEach(button=>button.onclick=()=>{state.minutes=Number(button.dataset.universeDuration);save();render();});
  host.querySelectorAll('[data-universe-check]').forEach(button=>button.onclick=()=>{const id=button.dataset.universeCheck;state.checked=state.checked.includes(id)?state.checked.filter(x=>x!==id):[...state.checked,id];save();render();});
  host.querySelectorAll('[data-universe-lesson]').forEach(button=>button.onclick=()=>goLesson?.(button.dataset.universeLesson));
  host.querySelectorAll('[data-universe-page]').forEach(button=>button.onclick=()=>goPage?.(button.dataset.universePage));
  const note=host.querySelector('#universeNote');
  note?.addEventListener('input',()=>{state.note=note.value.slice(0,800);save();const status=host.querySelector('#universeNoteStatus');if(status)status.textContent='Сохранено на этом устройстве.';});
  host.querySelector('[data-universe-clear]')?.addEventListener('click',()=>{state.note='';save();render();});
 };
 return {render,reset(){owner=null;state=initialUniverseState();}};
}
