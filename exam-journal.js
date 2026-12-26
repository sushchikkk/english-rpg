const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().trim();
const finiteNumber=value=>typeof value==='number'&&Number.isFinite(value)?value:null;
const validScore=row=>Number.isInteger(row.score)&&Number.isInteger(row.total)&&row.score>=0&&row.total>0&&row.score<=row.total;
const isPerfect=row=>row.passed===true&&validScore(row)&&row.score===row.total;
export function filterExamHistory(rows,lessons,{query='',level='',result='all',days='all'}={},now=Date.now()){
 const byId=new Map(lessons.map(l=>[l.id,l])),words=normalize(query).split(/\s+/).filter(Boolean);
 const start=new Date(now);if(days!=='all'){start.setHours(0,0,0,0);start.setDate(start.getDate()-Number(days)+1);}
 const entries=rows.filter(row=>{
  const l=byId.get(row.exam_id),date=Date.parse(row.created_at);
  if(days!=='all'&&(!Number.isFinite(date)||date<start.getTime()||date>now))return false;
  if(level&&l?.level!==level)return false;
  if(result==='passed'&&row.passed!==true||result==='failed'&&row.passed!==false||result==='perfect'&&!isPerfect(row))return false;
  const hay=normalize([l?.title,l?.skill,l?.level,row.exam_id].join(' '));
  return words.every(w=>hay.includes(w));
 }).sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0));
 return {entries,lessons:new Set(entries.map(row=>row.exam_id).filter(Boolean)).size,passed:entries.filter(row=>row.passed===true).length,perfect:entries.filter(isPerfect).length,xp:entries.reduce((sum,row)=>sum+Math.max(0,finiteNumber(row.reward)||0),0)};
}
// Only display explicitly recorded flags. No local answer key or reconstructed past answers.
export function recordedQuestionResults(row){
 if(!validScore(row)||!Array.isArray(row.correct_flags)||row.correct_flags.length!==row.total||
    !row.correct_flags.every(flag=>typeof flag==='boolean')||row.correct_flags.filter(Boolean).length!==row.score)return null;
 return row.correct_flags.map((correct,i)=>({number:i+1,correct,selected:Number.isInteger(row.selected_answers?.[i])&&row.selected_answers[i]>=0?row.selected_answers[i]+1:null}));
}
export function createExamJournal(host,lessons,escape,goLesson){
 let rows=[],loaded=false,error='',limit=20;
 const byId=new Map(lessons.map(l=>[l.id,l]));
 const levels=[...new Set(lessons.map(l=>l.level))].sort((a,b)=>a.localeCompare(b));
 host.classList.remove('rpg-scroll');
 host.innerHTML='<p class="muted">История результатов, записанных сервером. Повторные попытки и XP показаны отдельно от оценки владения языком.</p><div class="rpg-controls"><label>Поиск урока <input id="examHistoryQuery" type="search" maxlength="160" placeholder="Например, Participle"></label><label>Уровень <select id="examHistoryLevel"><option value="">Все уровни</option>'+levels.map(l=>'<option>'+escape(l)+'</option>').join('')+'</select></label><label>Результат <select id="examHistoryResult"><option value="all">Все попытки</option><option value="passed">Пройдено</option><option value="failed">Нужно повторить</option><option value="perfect">Максимальный балл</option></select></label><label>Период <select id="examHistoryPeriod"><option value="all">Всё время</option><option value="30">30 дней</option><option value="7">7 дней</option></select></label><button type="button" id="examHistoryClear">Сбросить фильтры</button></div><p id="examHistoryCount" class="muted" role="status"></p><div id="examHistoryRows"></div>';
 const find=id=>host.querySelector('#'+id),query=find('examHistoryQuery'),level=find('examHistoryLevel'),result=find('examHistoryResult'),period=find('examHistoryPeriod'),output=find('examHistoryRows'),count=find('examHistoryCount');
 const keys=new WeakMap();
 function render(preserve=false){
  const opened=new Set();if(preserve)for(const d of output.querySelectorAll('details.record[open]')){const k=keys.get(d);if(k)opened.add(k);}
  const focus=preserve?keys.get(host.ownerDocument.activeElement?.closest?.('details.record')):null;
  if(!loaded&&!rows.length){count.textContent=error?'Историю не удалось синхронизировать. Повтори загрузку профиля.':'История появится после синхронизации.';output.replaceChildren();return;}
  const summary=filterExamHistory(rows,lessons,{query:query.value,level:level.value,result:result.value,days:period.value});
  count.textContent=(loaded?'':'Показаны только последние загруженные данные. ')+'Найдено '+summary.entries.length+' из '+rows.length+' попыток.';
  const displayed=summary.entries.slice(0,limit);
  const date=value=>Number.isFinite(Date.parse(value))?new Date(value).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}):'Дата неизвестна';
  output.innerHTML='<div class="rpg-metrics"><div class="rpg-metric"><b>'+summary.entries.length+'</b><small>Попыток</small></div><div class="rpg-metric"><b>'+summary.lessons+'</b><small>Разных уроков</small></div><div class="rpg-metric"><b>'+summary.passed+'</b><small>Пройдено · '+summary.perfect+' без ошибок</small></div><div class="rpg-metric"><b>'+summary.xp+'</b><small>Начислено XP</small></div></div>'+
   (displayed.length?'<div class="record-list">'+displayed.map(row=>{
    const l=byId.get(row.exam_id),flags=recordedQuestionResults(row),status=row.passed===true?'Пройдено':row.passed===false?'Нужно повторить':'Статус неизвестен';
    return '<details class="record"><summary>'+escape(l?.title||row.exam_id||'Неизвестный урок')+' · '+(validScore(row)?row.score+'/'+row.total:'Балл неизвестен')+' · '+escape(status)+'</summary><p class="muted">'+escape(date(row.created_at))+' · '+escape(l?.level||'Уровень не указан')+' · '+Math.max(0,finiteNumber(row.reward)||0)+' XP</p>'+
     (flags?'<p>Записанные сервером результаты по номерам вопросов:</p><ul>'+flags.map(flag=>'<li>№ '+flag.number+' · '+(flag.correct?'верно':'ошибка')+(flag.selected!==null?' · вариант '+flag.selected:'')+'</li>').join('')+'</ul><p class="muted">Номера относятся к сохранённой попытке. Если содержание урока изменилось, текущие вопросы могут отличаться.</p>':'<p class="muted">Подробный результат по вопросам отсутствует в этой записи.</p>')+
     (l?'<button type="button" data-exam-lesson="'+escape(l.id)+'">Открыть урок для повторения</button>':'')+'</details>';
   }).join('')+'</div>':'<p class="muted">'+(rows.length?'По этим фильтрам ничего не найдено.':'Проверок пока нет.')+'</p>')+
   (summary.entries.length>limit?'<button type="button" id="examHistoryMore">Показать ещё '+Math.min(20,summary.entries.length-limit)+'</button>':'');
  [...output.querySelectorAll('details.record')].forEach((d,i)=>{const id=displayed[i].id;if(id==null)return;const k=String(id);keys.set(d,k);if(opened.has(k))d.open=true;if(focus===k)d.querySelector('summary')?.focus({preventScroll:true});});
  output.querySelectorAll('[data-exam-lesson]').forEach(button=>button.onclick=()=>goLesson(button.dataset.examLesson));
  const more=find('examHistoryMore');if(more)more.onclick=()=>{limit+=20;render(true);(find('examHistoryMore')||output.querySelector('details:last-child summary'))?.focus();};
 }
 function apply(){limit=20;render();}
 function clear(){query.value='';level.value='';result.value='all';period.value='all';apply();}
 query.oninput=apply;level.onchange=result.onchange=period.onchange=apply;find('examHistoryClear').onclick=clear;
 render();
 return {update(attempts,isLoaded,message){rows=attempts;loaded=isLoaded;error=message;render(true);},reset(){rows=[];loaded=false;error='';clear();}};
}
