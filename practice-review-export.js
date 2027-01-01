import {productionAssessmentTasks} from './production-assessment-tasks.js?v=15.5.117';

const feedbackExample=JSON.stringify({
 format:'english-rpg-feedback-v1',
 comment:'Что уже получается и какие 1–2 места стоит исправить.',
 next_step:'Одно небольшое задание для следующей попытки.'
});

export function formatPracticeReview(row,skill){
 const task=row.metadata?.kind===skill+'_assessment'
  ?productionAssessmentTasks.find(task=>task.id===row.metadata.task_id&&task.skill===skill):null;
 const context=skill==='writing'
  ?'Материал: сохранённая письменная работа. В ней могут быть черновик и исправленная версия.'
  :'Материал: письменные заметки к разговорной практике. Аудио и подтверждённой транскрипции в пакете нет.';
 const request=skill==='writing'
  ?'Отметь сильную сторону, выдели не более двух важных ошибок с примерами и предложи одно следующее упражнение.'
  :'Разбери формулировки в самих заметках и предложи один следующий устный шаг. Не оценивай произношение, темп или свободную речь по этим заметкам.';
 const criteria=task?['Задание: '+task.prompt,'Рекомендуемый объём или время: '+task.conditions,
  'Критерии для обсуждения: '+task.criteria.join(' '),
  ...(skill==='speaking'?['Критерии устной речи применяй только при прослушивании живого ответа. По текстовым заметкам ограничься формулировками.']:[])]:[];
 return ['English RPG · Запрос на разбор',context,'Тема: '+String(row.title??'').trim(),...criteria,request,
  'Верни комментарий в таком формате JSON, чтобы его можно было сохранить у этой работы:',
  feedbackExample,'','--- Сохранённая работа ---',String(row.content??'').trim(),'--- Конец работы ---'].join('\n');
}

export function createPracticeReviewExport(doc,skill){
 const panel=doc.createElement('section');
 panel.className='practice-review-export';
 panel.hidden=true;
 panel.innerHTML='<h3>Пакет для преподавателя</h3><p class="muted">Перед отправкой проверь текст и при необходимости убери личные сведения.</p><label>Текст для разбора<textarea rows="9" spellcheck="false"></textarea></label><div class="row"><button type="button" data-review-copy>Скопировать</button><button type="button" data-review-download>Скачать TXT</button><button type="button" data-review-close>Закрыть</button></div><p role="status"></p>';
 const input=panel.querySelector('textarea');
 const status=panel.querySelector('[role=status]');
 let selection=null;
 function reset(restoreFocus=false){
  const button=selection?.button;
  selection=null;
  input.value='';
  status.textContent='';
  panel.hidden=true;
  if(restoreFocus&&button?.isConnected)button.focus();
 }
 panel.querySelector('[data-review-copy]').onclick=async()=>{
  const request=selection;
  const text=input.value;
  if(!request||!text.trim())return;
  try{
   await doc.defaultView.navigator.clipboard.writeText(text);
   if(selection===request)status.textContent='Скопировано.';
  }catch{
   if(selection!==request)return;
   input.focus();
   input.select();
   status.textContent='Текст выделен. Скопируй его вручную.';
  }
 };
 panel.querySelector('[data-review-download]').onclick=()=>{
  if(!selection||!input.value.trim())return;
  const {URL,Blob}=doc.defaultView;
  if(typeof URL.createObjectURL!=='function'){
   status.textContent='Скачивание недоступно. Можно скопировать текст.';
   return;
  }
  const url=URL.createObjectURL(new Blob([input.value],{type:'text/plain;charset=utf-8'}));
  const link=doc.createElement('a');
  link.href=url;
  link.download='english-rpg-'+skill+'-review.txt';
  panel.append(link);
  link.click();
  link.remove();
  doc.defaultView.setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 panel.querySelector('[data-review-close]').onclick=()=>reset(true);
 return {
  panel,
  open(row,button){
   if(!selection||selection.id!==row.id||row.id==null){
    selection={id:row.id,button};
    input.value=formatPracticeReview(row,skill);
    status.textContent='';
   }else selection.button=button;
   panel.hidden=false;
   input.focus();
  },
  reset
 };
}
