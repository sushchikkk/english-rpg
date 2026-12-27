import {shuffled} from './mixed-grammar.js';
import {matchesTransform,normalizeTransform} from './sentence-transform.js?v=20261226-transform8';

export const builderExercises=[
 ['svo','A1','Подлежащее, глагол, дополнение','campaign-0-3','Моя сестра печёт хлеб по воскресеньям.',
  ['My sister','bakes','bread','on Sundays.'],'Подлежащее + глагол + дополнение + время.',
  'Bakes стоит после подлежащего. Обычное место обстоятельства времени — после дополнения.'],
 ['complement','A1','Be и описание','campaign-0-3','Ключи лежат в верхнем ящике.',
  ['The keys','are','in the top drawer.'],'Подлежащее + be + место.',
  'Keys — множественное число, поэтому нужна форма are.'],
 ['frequency','A1','Наречия частоты','campaign-7-0','Нина обычно садится у окна.',
  ['Nina','usually','sits','by the window.'],'Подлежащее + наречие частоты + смысловой глагол.',
  'Usually ставится перед sits. С be место меняется: Nina is usually by the window.'],
 ['does','A1','Общие вопросы','campaign-0-4','Эта дверь открывается автоматически?',
  ['Does','this door','open','automatically?'],'Does + подлежащее + V1?',
  'Does несёт признак третьего лица. Поэтому open употребляется без окончания -s.'],
 ['progressive','A1','Действие сейчас','campaign-7-1','Соседи сейчас красят забор.',
  ['The neighbours','are','painting','the fence','now.'],'Подлежащее + be + V-ing.',
  'Для действия в процессе нужны are и форма painting.',['The neighbors are painting the fence now.']],
 ['did','A2','Вопрос о месте в прошлом','campaign-1-1','Где ты нашёл этот билет?',
  ['Where','did','you','find','this ticket?'],'Where + did + подлежащее + V1?',
  'Did выражает прошлое. После него используй find, хотя в утверждении было бы found.'],
 ['last-next','A2','Last, next, this, every','campaign-7-2','Мы посетили музей в прошлую субботу.',
  ['We','visited','the museum','last Saturday.'],'Past Simple + last + день.',
  'С last Saturday, next Saturday, this Saturday и every Saturday перед днём обычно нет on.'],
 ['time-prepositions','A2','Предлоги времени','campaign-7-8','Занятие начинается в семь часов в пятницу.',
  ['The class','starts','at seven','on Friday.'],'At + точное время; on + день.',
  'At относится к часу, on — к дню. Для месяца используется in: in June.',
  ['The class starts at 7 on Friday.','The class starts at seven o’clock on Friday.']],
 ['negative-question','A2','Отрицательные вопросы','campaign-7-7','Разве мы не можем подождать снаружи?',
  ['Can’t','we','wait','outside?'],'Сокращённое отрицание + подлежащее + V1?',
  'Can’t перед we естественно передаёт удивление. В полной форме not следует после подлежащего.',
  ['Can we not wait outside?']],
 ['yet','B1','Present Perfect и yet','campaign-1-3','Поезд ещё не прибыл.',
  ['The train','has not','arrived','yet.'],'Подлежащее + has/have not + V3 + yet.',
  'Yet стоит в конце отрицания и показывает, что прибытия по-прежнему ждут.',
  ['The train has yet to arrive.','The train hasn’t arrived yet.']],
 ['embedded','B1','Косвенные вопросы','campaign-2-3','Ты знаешь, где останавливается автобус?',
  ['Do you know','where','the bus','stops?'],'Внешний вопрос + where + подлежащее + глагол.',
  'Инверсия действует только во внешнем вопросе. Во внутренней части the bus стоит перед stops.'],
 ['perfect-passive','B1','Present Perfect Passive','campaign-2-2','Дверь уже отремонтировали.',
  ['The door','has','already','been','repaired.'],'Подлежащее + has/have + already + been + V3.',
  'В центре внимания дверь. Already обычно стоит после has, а repaired остаётся третьей формой.',
  ['The door has been repaired already.']],
 ['mixed-conditional','B2','Смешанное условие','campaign-2-1','Если бы я сохранил тот чек, сейчас я мог бы вернуть куртку.',
  ['If I had kept','that receipt,','I could return','the jacket now.'],'If + Past Perfect, could + V1.',
  'Причина относится к прошлому, а её возможный результат — к настоящему.',
  ['If I had kept that receipt, I would be able to return the jacket now.']],
 ['perfect-participle','B2','Предшествующее действие','campaign-2-4','Просмотрев расписание, мы решили поехать поездом.',
  ['Having checked','the timetable,','we decided','to take the train.'],'Having + V3, подлежащее + сказуемое.',
  'Проверили расписание до принятия решения. We — подлежащее обоих действий.',
  ['After checking the timetable, we decided to take the train.','Having looked at the timetable, we decided to take the train.']],
 ['modal-deduction','B2','Предположение о прошлом','campaign-2-5','Судя по всему, они забыли запереть заднюю дверь.',
  ['They','must have forgotten','to lock','the back door.'],'Подлежащее + must have + V3.',
  'Must have forgotten выражает уверенный вывод о прошлом, а не обязанность.',
  ['They must have forgotten to lock the rear door.']],
 ['relative-extra','B2','Добавочная информация','campaign-2-4','Моя тётя, которая живёт в Утрехте (это дополнительная информация), приезжает завтра.',
  ['My aunt,','who lives in Utrecht,','is coming','tomorrow.'],'Подлежащее, who + глагол, сказуемое.',
  'Добавочную информацию о человеке выделяем запятыми. В таком обороте не используем that.',
  ['My aunt, who lives in Utrecht, is arriving tomorrow.']],
 ['negative-inversion','C1','Инверсия события','campaign-3-0','Лишь после закрытия магазина я понял, что оставил там сумку.',
  ['Only after','the shop had closed','did I realise','that I had left','my bag there.'],'Only after + придаточное + did + подлежащее + V1.',
  'Ограничительное Only after в начале вызывает инверсию только в главной части.',
  ['Only after the shop closed did I realise that I had left my bag there.','Only after the shop had closed did I realize that I had left my bag there.','Only after the shop closed did I realize that I had left my bag there.']],
 ['conditional-inversion','C1','Условие без if','campaign-3-0','Если бы мы знали об отмене, мы бы не поехали на вокзал.',
  ['Had we known','about the cancellation,','we would not have gone','to the station.'],'Had + подлежащее + V3, would have + V3.',
  'Had we known — формальная инверсия, эквивалентная If we had known.',
  ['If we had known about the cancellation, we would not have gone to the station.']],
 ['cleft-emphasis','C1','Усиление фокуса','campaign-4-1','Именно отсутствие информации, а не цена заставило нас отказаться от предложения.',
  ['It was','the lack of information,','rather than the price,','that made us','turn down the offer.'],'It was + выделяемый элемент + that + сказуемое.',
  'Cleft sentence выделяет причину; rather than добавляет контраст.',
  ['It was the lack of information, not the price, that made us turn down the offer.','It was the lack of information, rather than the price, that made us reject the offer.']],
 ['formal-subjunctive','C1','Формальное требование','campaign-3-1','Комитет рекомендовал, чтобы отчёт был опубликован до конца месяца.',
  ['The committee recommended','that the report','be published','by the end of the month.'],'Recommend that + подлежащее + be + V3.',
  'Формальное сослагательное наклонение использует начальную форму be; в британском английском также допустимо should be.',
  ['The committee recommended that the report should be published by the end of the month.']],
 ['relative-essential','B2','Уточняющее придаточное','campaign-2-4','Только пассажиры, которые заранее забронировали билеты, могут сесть в поезд.',
  ['Only passengers','who booked their tickets','in advance','can board the train.'],'Подлежащее + who (необходимое уточнение) + сказуемое.',
  'Who booked their tickets in advance ограничивает группу пассажиров. В английском запятые здесь изменили бы смысл.',
  ['Only passengers who booked tickets in advance can board the train.']],
 ['semicolon-link','C1','Связанные самостоятельные части','campaign-4-0','Магазин уже закрылся; мы решили вернуться на следующий день. Соедини части точкой с запятой.',
  ['The shop','had already closed;','we decided','to come back the next day.'],'Самостоятельное предложение; самостоятельное предложение.',
  'Обе части грамматически самостоятельны и тесно связаны по смыслу. Запятая без союза здесь создаёт comma splice.',
  ['The shop had already closed; we decided to return the next day.']],
 ['colon-explain','C1','Пояснение после двоеточия','campaign-4-0','Проблема была очевидна: у нас совсем не осталось времени. Используй двоеточие.',
  ['The problem','was obvious:','we had','no time left.'],'Законченное утверждение: его пояснение.',
  'После двоеточия идёт объяснение причины или содержания первой части. Перед двоеточием должно быть законченное утверждение.',
  ['The problem was obvious: we had run out of time.','The problem was obvious: we had no time remaining.']]
].map(([id,level,title,lessonId,prompt,parts,pattern,explanation,alternatives=[]])=>({
 id,level,title,lessonId,prompt,parts,pattern,explanation,alternatives,answer:parts.join(' ')
}));

const punctuationRequired=new Set(['relative-extra','relative-essential','semicolon-link','colon-explain']);
function punctuationSignature(value){
 return String(value??'').normalize('NFKC').trim().replace(/[.!?]$/,'').split(/([,;:.!?])/).map((part,index)=>index%2?part:normalizeTransform(part));
}
export function checkBuilderAnswer(item,value){
 const wordMatch=matchesTransform(item,value);
 if(!wordMatch)return {correct:false,punctuation:false};
 if(!punctuationRequired.has(item.id))return {correct:true,punctuation:false};
 const signature=JSON.stringify(punctuationSignature(value));
 const correct=[item.answer,...(item.alternatives??[])].some(answer=>JSON.stringify(punctuationSignature(answer))===signature);
 return {correct,punctuation:!correct};
}

export function fragmentOrder(parts,random=Math.random){
 const order=shuffled(parts.map((_,i)=>i),random);
 if(order.every((index,i)=>parts[index]===parts[i])){
  const second=order.findIndex(index=>parts[index]!==parts[order[0]]);
  if(second>0)[order[0],order[second]]=[order[second],order[0]];
 }
 return order;
}

export function makeBuilderRound(random=Math.random,advanced=false){
 const tasks=(advanced?['B1','B2','C1']:['A1','A2','B1']).flatMap(level=>
  shuffled(builderExercises.filter(task=>task.level===level),random).slice(0,2)
   .map((item,i)=>({item,typing:i===1})));
 return shuffled(tasks,random);
}

// A saved round stores identifiers and the learner's input, never a trusted grade.
// Reject changed exercise content and malformed drafts rather than grading old prompts.
const builderDraftVersion=1;
function encodeTask({item,typing}){return {id:item.id,typing,signature:JSON.stringify(item)};}
function decodeTasks(raw){
 if(!Array.isArray(raw)||raw.length<1||raw.length>6)return null;
 const tasks=raw.map(task=>{
  const item=builderExercises.find(item=>item.id===task?.id);
  return item&&typeof task.typing==='boolean'&&task.signature===JSON.stringify(item)?{item,typing:task.typing}:null;
 });
 if(tasks.some(task=>!task)||new Set(tasks.map(task=>task.item.id)).size!==tasks.length)return null;
 return tasks;
}
function encodeResults(results){return results.map(({value,assisted})=>({value,assisted}));}
function decodeResults(raw,tasks){
 if(!Array.isArray(raw)||raw.length>tasks.length)return null;
 const results=raw.map((answer,i)=>{
  if(typeof answer?.value!=='string'||answer.value.length>200||typeof answer.assisted!=='boolean')return null;
  return {task:tasks[i],value:answer.value,assisted:answer.assisted,...checkBuilderAnswer(tasks[i].item,answer.value)};
 });
 return results.some(result=>!result)?null:results;
}
function packRound(round,draft){
 return {version:builderDraftVersion,tasks:round.tasks.map(encodeTask),index:round.index,results:encodeResults(round.results),
  first:round.first?{tasks:round.first.results.map(result=>encodeTask(result.task)),results:encodeResults(round.first.results)}:null,draft};
}
function unpackRound(raw){
 if(raw?.version!==builderDraftVersion)return null;
 const tasks=decodeTasks(raw.tasks);
 if(!tasks||!Number.isInteger(raw.index)||raw.index<0||raw.index>tasks.length)return null;
 const results=decodeResults(raw.results,tasks);
 if(!results||results.length<raw.index||results.length>Math.min(tasks.length,raw.index+1))return null;
 let first=null;
 if(raw.first){
  const original=decodeTasks(raw.first.tasks);
  const answers=original&&decodeResults(raw.first.results,original);
  if(!answers||answers.length!==original.length)return null;
  if(tasks.some(task=>!answers.some(result=>!result.correct&&result.task.item.id===task.item.id&&result.task.typing===task.typing)))return null;
  first={correct:answers.filter(result=>result.correct).length,total:answers.length,results:answers};
 }
 const draft=raw.draft,item=tasks[raw.index]?.item;
 let current=null;
 if(item&&draft&&Array.isArray(draft.order)&&draft.order.length===item.parts.length&&new Set(draft.order).size===item.parts.length&&draft.order.every(i=>Number.isInteger(i)&&i>=0&&i<item.parts.length)&&Array.isArray(draft.selected)&&new Set(draft.selected).size===draft.selected.length&&draft.selected.every(i=>draft.order.includes(i))&&typeof draft.value==='string'&&draft.value.length<=200&&typeof draft.usedHint==='boolean'){
  current={order:draft.order,selected:draft.selected,value:draft.value,usedHint:draft.usedHint};
 }
 if(results.length>raw.index){
  if(!current)return null;
  const task=tasks[raw.index],value=task.typing?current.value:current.selected.map(index=>item.parts[index]).join(' ');
  if((!task.typing&&current.selected.length!==item.parts.length)||value!==results[raw.index].value)return null;
 }
 return {round:{tasks,index:raw.index,results,first},draft:current};
}

export function mountSentenceBuilder(host,{goLesson,random=Math.random,storage=null}){
 const doc=host.ownerDocument;
 host.innerHTML='<h2>Sentence Architecture: конструктор фразы</h2><p class="muted">Собери английское предложение или напиши свой вариант. Проверка сверяет фразу с моделью задания.</p>'
  +'<div class="rpg-controls"><label>Тема <select data-sb-choice></select></label>'
  +'<label>Режим <select data-sb-mode><option value="build">Из фрагментов</option><option value="type">Самостоятельный перевод</option></select></label></div>'
  +'<div class="row"><button type="button" data-sb-start>Смешанный раунд A1–B1 · 6 заданий</button><button type="button" data-sb-advanced>Сложный раунд B1–C1 · 6 заданий</button><button type="button" data-sb-exit hidden>Вернуться к выбору темы</button></div>'
  +'<p class="muted" data-sb-progress aria-live="polite"></p><p class="muted" data-sb-local role="status"></p>'
  +'<div data-sb-practice></div>';
 const find=key=>host.querySelector('[data-sb-'+key+']');
 const choice=find('choice'),mode=find('mode'),practice=find('practice'),start=find('start'),advanced=find('advanced'),exit=find('exit'),progress=find('progress');
 let round=null,account=null,currentDraft=null;
 const draftKey=()=>account?'english-rpg:sentence-builder:v1:'+encodeURIComponent(account):null;
 function persist(){
  const key=draftKey();
  if(!key||!storage){find('local').textContent='Раунд хранится только до закрытия страницы.';return;}
  try{storage.setItem(key,JSON.stringify(round?packRound(round,currentDraft):null));find('local').textContent=round?'Раунд сохранён в этом браузере для твоего аккаунта.':'';}
  catch{find('local').textContent='Браузер не сохранил раунд: не закрывай страницу, если хочешь продолжить.';}
 }
 function switchAccount(next){
  const id=typeof next==='string'&&next?next:null;
  if(id===account)return;
  account=id;round=null;currentDraft=null;choice.value=builderExercises[0].id;mode.value='build';
  let restored=null,unavailable=false,invalid=false;
  try{if(draftKey()&&storage){const raw=JSON.parse(storage.getItem(draftKey())||'null');restored=unpackRound(raw);invalid=raw!==null&&!restored;}}catch{unavailable=true;}
  if(restored){round=restored.round;currentDraft=restored.draft;}
  render();
  if(unavailable)find('local').textContent='Не удалось прочитать сохранённый раунд.';
  else if(invalid)find('local').textContent='Сохранённый раунд несовместим с текущими заданиями; начни новый.';
  else if(restored){if(!find('local').textContent.includes('не сохранил'))find('local').textContent='Восстановлен раунд из этого браузера.';}
  else find('local').textContent='';
 }

 for(const item of builderExercises){
  const option=doc.createElement('option');
  option.value=item.id;
  option.textContent=item.level+' · '+item.title;
  choice.append(option);
 }
 function render(){
  choice.disabled=mode.disabled=!!round;
  start.hidden=advanced.hidden=!!round;
  exit.hidden=!round;
  progress.textContent='';
  if(round&&round.index===round.tasks.length){showSummary();return;}
  const task=round?.tasks[round.index];
  const item=task?.item??builderExercises.find(item=>item.id===choice.value);
  const typing=task?.typing??(mode.value==='type');
  if(round)progress.textContent=(round.first?'Повтор ошибок':'Смешанный раунд')+' · '+(round.index+1)+'/'+round.tasks.length+' · '+item.level+' · '+(typing?'перевод':'фрагменты');
  const saved=round?currentDraft:null;
  const order=saved?.order??fragmentOrder(item.parts,random);
  let selected=saved?.selected.slice()??[],locked=false,usedHint=saved?.usedHint??false;
  practice.innerHTML='<h3 data-sb-prompt></h3><details data-sb-hint><summary>Схема (подсказка)</summary><p data-sb-pattern></p></details>'
   +'<div data-sb-constructor><p>Доступные фрагменты</p><div class="row" data-sb-pool></div>'
   +'<p>Твоё предложение</p><div class="row" data-sb-answer></div></div>'
   +'<label class="studio-label" data-sb-type>Твой перевод<input data-sb-typed maxlength="200" autocomplete="off"></label>'
   +'<div class="row"><button type="button" data-sb-check>Проверить</button>'
   +'<button type="button" data-sb-reset>Начать заново</button><button type="button" data-sb-lesson>Связанный урок</button>'
   +(round?'<button type="button" data-sb-next hidden>Дальше</button>':'')+'</div>'
   +'<p class="muted" data-sb-feedback role="status"></p>';
  find('prompt').textContent=item.prompt;
  find('pattern').textContent=item.pattern;
  const hint=find('hint');
  hint.addEventListener('toggle',()=>{if(hint.isConnected&&!locked&&hint.open){usedHint=true;saveCurrent();}});
  hint.querySelector('summary').addEventListener('click',()=>{if(hint.isConnected&&!locked&&!hint.open){usedHint=true;saveCurrent();}});
  find('constructor').hidden=typing;
  find('type').hidden=!typing;
  find('reset').hidden=!!round;
  const feedback=find('feedback'),input=find('typed'),check=find('check'),pool=find('pool'),answer=find('answer');
  input.value=saved?.value??'';
  function saveCurrent(){
   if(!round||!input.isConnected)return;
   currentDraft={order:order.slice(),selected:selected.slice(),value:input.value,usedHint:usedHint||hint.open};persist();
  }
  function applySelection(){
   if(locked||!input.isConnected)return;
   feedback.textContent='';
   check.disabled=typing?!input.value.trim():selected.length!==item.parts.length;
   saveCurrent();
  }
  function renderParts(){
   const makeButton=(index,picked)=>{
    const button=doc.createElement('button');
    button.type='button';
    button.textContent=item.parts[index];
    button.setAttribute('aria-label',(picked?'Убрать: ':'Добавить: ')+item.parts[index]);
    button.onclick=()=>{
     if(!button.isConnected||locked)return;
     if(picked)selected=selected.filter(value=>value!==index);
     else selected.push(index);
     renderParts();
     (pool.querySelector('button')??check).focus();
    };
    return button;
   };
   pool.replaceChildren(...order.filter(index=>!selected.includes(index)).map(index=>makeButton(index,false)));
   answer.replaceChildren(...selected.map(index=>makeButton(index,true)));
   applySelection();
  }
  function showFeedback(result){const correct=result.correct;
   feedback.textContent=(correct?'Совпало. ':result.punctuation?'Слова совпали, проверь знаки препинания: '+item.answer+' ':'Сравни с образцом: '+item.answer+' ')+item.explanation;
  }
  function lockAnswer(){
   locked=check.disabled=input.readOnly=true;
   find('constructor').querySelectorAll('button').forEach(button=>button.disabled=true);
   const next=find('next');
   next.hidden=false;
   next.textContent=round.index===round.tasks.length-1?'Показать итог':'Дальше';
  }
  check.onclick=()=>{
   if(check.disabled||locked||!check.isConnected)return;
   const value=typing?input.value:selected.map(index=>item.parts[index]).join(' ');
   const result=checkBuilderAnswer(item,value);showFeedback(result);
   if(!round)return;
   round.results.push({task,value,...result,assisted:usedHint||hint.open});
   lockAnswer();saveCurrent();find('next').focus();
  };
  input.oninput=applySelection;
  input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();check.click();}};
  find('reset').onclick=()=>{render();(typing?find('typed'):find('pool').querySelector('button'))?.focus();};
  find('lesson').onclick=()=>goLesson(item.lessonId);
  const next=find('next');
  if(next)next.onclick=()=>{
   if(!locked||!next.isConnected)return;
   round.index++;currentDraft=null;persist();
   render();
   find('prompt')?.focus();
  };
  find('prompt').tabIndex=-1;
  if(typing)applySelection();
  else renderParts();
  if(round&&round.results.length>round.index){showFeedback(round.results[round.index]);lockAnswer();}
 }
 function showSummary(){
  const score={correct:round.results.filter(result=>result.correct).length,total:round.tasks.length};
  const mistakes=round.results.filter(result=>!result.correct).map(result=>result.task);
  const first=round.first??{...score,results:round.results.slice()};
  const unassisted=results=>results.filter(result=>result.correct&&!result.assisted).length;
  function showReview(results,label){
   const section=doc.createElement('details');
   section.open=results.some(result=>!result.correct);
   const heading=doc.createElement('summary');heading.textContent=label;
   const list=doc.createElement('div');list.className='stack';
   for(const result of results){
    const {item,typing}=result.task;
    const block=doc.createElement('article');
    const title=doc.createElement('h4');title.textContent=(result.correct?'✓ ':'✗ ')+item.title+' · '+item.level;
    const lines=[
     'Задание: '+item.prompt,
     'Твой ответ: '+result.value,
     'Образец: '+item.answer,
     (result.punctuation?'Слова совпали; ошибка в знаках препинания. ':'')+'Разбор: '+item.explanation,
     (typing?'Самостоятельный перевод':'Из фрагментов')+' · '+(result.assisted?'с подсказкой':'без подсказки')
    ];
    block.append(title);
    for(const line of lines){const paragraph=doc.createElement('p');paragraph.textContent=line;block.append(paragraph);}
    const lesson=doc.createElement('button');lesson.type='button';lesson.textContent='Открыть связанный урок';lesson.onclick=()=>goLesson(item.lessonId);
    block.append(lesson);list.append(block);
   }
   section.append(heading,list);find('review').append(section);
  }
  practice.innerHTML='<h3 data-sb-summary tabindex="-1">Первый раунд: '+first.correct+'/'+first.total+'</h3>'
   +'<p data-sb-independent>Без подсказки: '+unassisted(first.results)+'/'+first.total+'</p>'
   +(round.first?'<p>Повтор ошибок: '+score.correct+'/'+score.total+' · без подсказки: '+unassisted(round.results)+'/'+score.total+'</p>':'')
   +'<p class="muted">Совпадение с моделью задания, не оценка CEFR. Ответы остаются в текущем браузере до выхода из раунда; не синхронизируются с сервером.</p>'
   +(mistakes.length?'<p>Темы для повтора:</p><ul data-sb-mistakes></ul><button type="button" data-sb-retry>Повторить ошибки</button>':'')
   +'<div data-sb-review></div>';
  showReview(first.results,'Ответы первого раунда');
  if(round.first)showReview(round.results,'Ответы последнего повтора');
  if(mistakes.length){
   for(const {item} of mistakes){
    const li=doc.createElement('li');
    li.textContent=item.title;
    find('mistakes').append(li);
   }
   const retry=find('retry');retry.onclick=()=>{if(!retry.isConnected)return;round={tasks:mistakes,index:0,results:[],first};currentDraft=null;render();find('prompt').focus();};
  }
  find('summary').focus();
 }
 const begin=hard=>{round={tasks:makeBuilderRound(random,hard),index:0,results:[],first:null};currentDraft=null;render();find('prompt').focus();};
 start.onclick=()=>begin(false);
 advanced.onclick=()=>begin(true);
 exit.onclick=()=>{round=null;currentDraft=null;persist();render();start.focus();};
 choice.onchange=mode.onchange=()=>{if(!round)render();};
 render();
 return {setAccount:switchAccount,reset(){round=null;currentDraft=null;persist();choice.value=builderExercises[0].id;mode.value='build';render();}};
}
