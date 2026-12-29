import {checkArchitectureAnswer} from './sentence-architecture.js?v=15.5.49';

let fieldSequence=0;

// Model-based practice opened from a lesson or an error. No XP or formal grade.
export function mountTargetedPractice(host,pool,{startIndex=0}={}){
 if(!pool.length)return;
 const fieldId='targetedAnswer-'+(++fieldSequence);
 let index=Number.isInteger(startIndex)&&startIndex>=0&&startIndex<pool.length?startIndex:0;
 function show(){
  const q=pool[index];
  host.innerHTML='<form class="learning-form"><h3>Тренировка по теме</h3><p class="muted" data-targeted-count></p><label></label><input data-targeted-answer maxlength="400" required autocomplete="off"><div class="row"><button type="submit">Сверить с образцом</button><button type="button">Другое задание</button></div><p role="status" aria-live="polite"></p></form>';
  const form=host.querySelector('form'),input=form.querySelector('input'),status=form.querySelector('[role=status]');
  input.id=fieldId;
  form.querySelector('label').htmlFor=fieldId;
  form.querySelector('label').textContent=q.prompt;
  form.querySelector('[data-targeted-count]').textContent=(index+1)+' / '+pool.length+' · Самостоятельная практика без XP';
  form.onsubmit=event=>{
   event.preventDefault();
   if(!input.value.trim()){status.textContent='Сначала напиши ответ.';return;}
   const result=checkArchitectureAnswer(q,input.value);
   status.textContent=(result.correct?'Совпало. ':result.punctuation?'Слова совпали, проверь знаки препинания. Образец: '+q.answer+' ':'Образец: '+q.answer+' ')+q.explanation;
  };
  input.addEventListener('input',()=>{status.textContent='';});
  form.querySelector('[type=button]').onclick=()=>{index=(index+1)%pool.length;show();};
  input.focus();
 }
 show();
}
