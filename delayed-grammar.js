import {addReviewDays} from './grammar-review.js';
import {localDay} from './universe-engine.js';
import {matchesTransform} from './sentence-transform.js?v=15.5.49';
import {recallExpansion} from './delayed-grammar-expansion.js?v=14.11.0';
import {mergeRecallOutcomes,normalizeRecallOutcomes,syncRecallOutcomes} from './recall-sync.js';

// Each pair tests the construction of its mapped campaign question in two new contexts.
export const recallVariants = {
 ...recallExpansion,
 'architecture-aux-base':[
  ['The museum opens at nine. → Сделай общий вопрос.','Does the museum open at nine?','После does нужна начальная форма open.'],
  ['Leo repairs bicycles. → Сделай общий вопрос.','Does Leo repair bicycles?','Окончание -s выражено в does. Сам глагол остаётся repair.']
 ],
 'architecture-past-base':[
  ['We took a taxi home. → Сделай общий вопрос.','Did we take a taxi home?','Did выражает прошлое, поэтому took меняется на take.'],
  ['You paid for the tickets. → Сделай общий вопрос.','Did you pay for the tickets?','После did и подлежащего нужна форма pay.']
 ],
 'architecture-progressive':[
  ['Listen! The kettle is boiling. → Сделай общий вопрос из The kettle is boiling.','Is the kettle boiling?','Поставь is перед подлежащим. Boiling сохраняет форму.'],
  ['The children are whispering. → Сделай общий вопрос.','Are the children whispering?','Перед множественным подлежащим поставь are.']
 ],
 'architecture-passive':[
  ['They built the pier in 1980. → Начни с The pier, убери исполнителя.','The pier was built in 1980.','Для Past Simple Passive нужны was и третья форма built.'],
  ['Someone moved the piano yesterday. → Начни с The piano, убери исполнителя.','The piano was moved yesterday.','Прошедшее время выражает was, пассив — was + moved.']
 ],
 'architecture-future-base':[
  ['The phone is ringing. Предложи ответить: I + answer it. Используй will.','I will answer it.','Для решения в момент речи подходит will + V1.'],
  ['The doorbell is ringing. Предложи открыть дверь: I + open the door. Используй will.','I will open the door.','Решение принято сейчас, поэтому will + open.']
 ]
};

function recallPasses(prior){
 if(prior?.correct!==true)return 0;
 // Preserve completed episodes recorded before the second recall was introduced.
 return prior.streak===1?1:2;
}

export function matchesRecall(item,value){
 const answer=value.replace(/\bI['’]ll\b/gi,'I will');
 if(item.focusId==='architecture-relative-nondefining'){
  const expected=item.answer.split(',');
  const actual=answer.split(',');
  return expected.length===actual.length
   && expected.every((clause,i)=>matchesTransform({answer:clause},actual[i]));
 }
 return [item.answer,...item.alternatives].some(expected=>matchesTransform({answer:expected},answer));
}

export function delayedQueue(errors, practice, now=Date.now()){
 const today=localDay(now);
 return errors.flatMap(error=>{
  const pool=recallVariants[error.focus?.id];
  if(!pool)return [];
  const id=[error.id,error.focus.id,error.lastErrorAt].join('|');
  const prior=practice[id];
  const reviewed=prior?.day&&prior.day<=today&&Number.isInteger(prior.count)&&prior.count>0;
  const streak=reviewed?recallPasses(prior):0;
  const due=reviewed ? localDay(addReviewDays(new Date(prior.day+'T12:00:00').getTime(),streak===1?3:1))
   : localDay(addReviewDays(Date.parse(error.lastErrorAt),1));
  const [prompt,answer,explanation,alternatives=[]]=pool[(reviewed?prior.count:0)%pool.length];
  return [{id,due,status:streak===2?'done':due<=today?'due':'upcoming',streak,
   prompt,answer,explanation,alternatives,focusId:error.focus.id,lesson:error.l.title,lessonId:error.l.id,
   sourceId:error.id, construction:error.focus.topic, repeated:error.mistakes??1,
   completedOn:reviewed&&prior.streak===2&&prior.correct===true?prior.day:null,errorAt:error.lastErrorAt}];
 }).sort((a,b)=>a.due.localeCompare(b.due)||b.repeated-a.repeated||a.id.localeCompare(b.id));
}

export function createDelayedGrammar(host,getOwner,escape,onChange=()=>{},db){
 let owner=null;
 let practice={};
 let active=null;
 let errors=[];
 let loaded=false;
 let cloud={};
 const key=()=> 'english-rpg:grammar-recall:v1:'+owner;
 function persist(){
  try{localStorage.setItem(key(),JSON.stringify(practice));return true;}catch{return false;}
 }
 function refreshControls(){
  const sync=host.querySelector('[data-recall-sync]');
  if(sync)sync.disabled=!!cloud.busy||!!(active&&!active.finished);
  const start=host.querySelector('[data-recall-start]');
  if(start)start.disabled=!!cloud.busy;
  const message=host.querySelector('[data-recall-sync-status]');
  if(message)message.textContent=cloud.message??'';
 }
 async function sync(){
  if(!db||!owner||owner!==getOwner()||cloud.busy||(active&&!active.finished))return;
  const request=cloud,uid=owner;
  const current=()=>cloud===request&&uid===getOwner();
  request.busy=true;
  request.message='Синхронизирую результаты…';
  refreshControls();
  let updated=false;
  try{
   const results=await syncRecallOutcomes(db,uid,()=>practice,current);
   if(!current()||!results)return;
   practice=mergeRecallOutcomes(practice,results);
   persist();
   request.message='Результаты синхронизированы.';
   updated=true;
  }catch{
   if(current())request.message='Не удалось синхронизировать. Повтори попытку, когда будет связь.';
  }finally{
   if(current()){
    request.busy=false;
    if(updated){
     render(errors,loaded);
     onChange();
    }
    refreshControls();
   }
  }
 }
 function render(nextErrors,nextLoaded){
  if(owner!==getOwner()){
   owner=getOwner();
   practice={};
   active=null;
   cloud={};
   host.replaceChildren();
   if(owner){
    try{practice=normalizeRecallOutcomes(JSON.parse(localStorage.getItem(key())||'{}'));}catch{}
   }
  }
  errors=nextErrors;
  loaded=nextLoaded;
  const queue=loaded?delayedQueue(errors,practice):[];
  if(active&&queue.some(item=>item.id===active.id&&(active.finished||item.status==='due')))return;
  active=null;
  const due=queue.filter(item=>item.status==='due');
  const upcoming=queue.filter(item=>item.status==='upcoming');
  const done=queue.filter(item=>item.status==='done').length;
  host.innerHTML='<h2>Отложенная практика по ошибкам</h2><p class="muted">Первое упражнение открывается на следующий день после ошибки в кампании. После верного ответа через три дня откроется второй вариант.</p>'
   +(loaded?'<p>Доступно: '+due.length+' · Запланировано: '+upcoming.length+' · Выполнено: '+done+'</p>':'<p>Для подбора упражнений нужна история проверок.</p>')
   +(due.length?'<button type="button" data-recall-start>Начать повторение</button>':'')
   +(upcoming.length?'<p>Следующее повторение: <time datetime="'+upcoming[0].due+'">'+upcoming[0].due+'</time></p>':'')
   +'<div data-recall-exercise></div>'
   +(db&&owner?'<div class="academy-toolbar"><button type="button" data-recall-sync>Синхронизировать результаты</button></div><p class="muted">Синхронизация переносит даты и итоги повторений на другие устройства. Текст ответа не сохраняется.</p><p role="status" data-recall-sync-status></p>':'');
  const syncButton=host.querySelector('[data-recall-sync]');
  if(syncButton)syncButton.onclick=sync;
  refreshControls();
  const start=host.querySelector('[data-recall-start]');
  if(start)start.onclick=()=>{
   if(owner!==getOwner()||cloud.busy)return;
   const item=delayedQueue(errors,practice).find(row=>row.status==='due');
   if(!item){render(errors,loaded);return;}
   const task={id:item.id,finished:false};
   active=task;
   start.hidden=true;
   refreshControls();
   const exercise=host.querySelector('[data-recall-exercise]');
   exercise.innerHTML='<form class="learning-form"><p>'+escape(item.lesson)+'</p><label for="recallAnswer">'+escape(item.prompt)+'</label><input id="recallAnswer" maxlength="400" required autocomplete="off"><button type="submit">Проверить предложение</button><p role="status"></p><button type="button" hidden>Вернуться к очереди</button></form>';
   const form=exercise.querySelector('form');
   const input=form.querySelector('input');
   const back=form.querySelector('[type=button]');
   form.onsubmit=event=>{
    event.preventDefault();
    if(active!==task||owner!==getOwner()||task.finished||!input.value.trim())return;
    const correct=matchesRecall(item,input.value);
    const streak=correct?item.streak+1:0;
    task.finished=true;
    practice[item.id]={correct,streak,day:localDay(),count:(practice[item.id]?.count||0)+1};
    const saved=persist();
    if(cloud.message)cloud.message='Есть новые результаты на этом устройстве.';
    input.readOnly=true;
    form.querySelector('[type=submit]').disabled=true;
    form.querySelector('[role=status]').textContent=(correct?'Совпало. ':'Образец: '+item.answer+' ')+item.explanation
     +(correct?(streak===1?' Через три дня откроется второе упражнение.':' Оба повторения пройдены.'):' Завтра откроется другой вариант.')
     +(saved?'':' Результат доступен до выхода из аккаунта.');
    back.hidden=false;
    back.focus();
    refreshControls();
    onChange();
   };
   back.onclick=()=>{if(owner===getOwner()){active=null;render(errors,loaded);}};
   input.focus();
  };
 }
 return {
  render,
  evidence(){return loaded&&owner&&owner===getOwner()?delayedQueue(errors,practice):[];},
  nextDue(){
   if(!loaded||!owner||owner!==getOwner())return null;
   const due=delayedQueue(errors,practice).filter(item=>item.status==='due');
   return (!active?.finished&&due.find(item=>item.id===active?.id))||due[0]||null;
  },
  openDue(){
   if(!loaded||!owner||owner!==getOwner()||cloud.busy)return;
   if(active&&!active.finished){
    host.querySelector('#recallAnswer')?.focus();
    return;
   }
   active=null;
   render(errors,loaded);
   host.querySelector('[data-recall-start]')?.click();
  },
  reset(){owner=null;active=null;cloud={};practice={};errors=[];loaded=false;host.replaceChildren();}
 };
}
