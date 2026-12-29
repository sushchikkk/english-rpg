import {alignWords,wordsOf} from './dictation-review.js?v=1';

// Independent single-sentence retry: no saved attempt, XP, or change to the original score.
export function mountDictationRetry(host,{isCurrent=()=>true,play=()=>{},onActive=()=>{}}={}){
 const doc=host.ownerDocument;
 host.hidden=true;
 host.innerHTML='<section class="record"><h3 data-dr-title>Повторить сложную фразу</h3><p class="muted">Прослушай только выбранное предложение. Исходная проверка скрыта, пока ты пишешь повторную попытку. Результат исходного диктанта не изменится.</p><div class="academy-toolbar"><button type="button" data-dr-play>▶ Прослушать предложение</button><button type="button" data-dr-close>← Вернуться к диктанту</button></div><label class="studio-label">Запиши услышанное<textarea data-dr-answer class="academy-note" rows="3" maxlength="800" placeholder="Type the sentence…"></textarea></label><div class="academy-toolbar"><button type="button" data-dr-check>Сравнить фразу</button><button type="button" data-dr-reset>Попробовать ещё раз</button></div><div data-dr-feedback aria-live="polite"></div></section>';
 const q=key=>host.querySelector('[data-dr-'+key+']'),answer=q('answer'),feedback=q('feedback');let current=null;
 const valid=()=>!!current&&isCurrent()&&host.isConnected;
 function invalidate(){feedback.replaceChildren();}
 function close(returnFocus=false){
  const item=current;current=null;host.hidden=true;answer.value='';invalidate();
  if(item)onActive(false,returnFocus,item.index);
 }
 function open(item){
  if(!isCurrent()||!item||!Number.isInteger(item.index)||item.index<0||typeof item.text!=='string'||!item.text.trim())return false;
  current={index:item.index,text:item.text};host.hidden=false;answer.value='';invalidate();
  q('title').textContent='Повторить предложение №'+(item.index+1);
  onActive(true,false,current.index);answer.focus();return true;
 }
 q('play').onclick=()=>{if(valid())play(current.index);};
 q('close').onclick=()=>close(true);
 q('reset').onclick=()=>{if(!valid())return;answer.value='';invalidate();answer.focus();};
 answer.oninput=()=>{if(valid())invalidate();};
 q('check').onclick=()=>{
  if(!valid())return;invalidate();
  const attempt=answer.value.trim();
  if(!attempt){feedback.textContent='Сначала запиши услышанное.';answer.focus();return;}
  if(attempt.length>800||wordsOf(attempt).length>120){feedback.textContent='Сократи попытку до 800 символов и 120 слов.';answer.focus();return;}
  const result=alignWords(current.text,attempt);
  const title=doc.createElement('h4');title.textContent='Повтор: '+result.score+'% совпадения слов';
  const original=doc.createElement('p');original.textContent='Оригинал: '+current.text;
  const detail=doc.createElement('div');
  for(const p of result.parts){const chip=doc.createElement('span');chip.className='studio-chip '+p.kind;chip.textContent=p.text;detail.append(chip);}
  const note=doc.createElement('p');note.className='muted';note.textContent='Это локальная тренировка отдельной фразы. Балл и запись исходного диктанта не изменились.';
  feedback.append(title,original,detail,note);
 };
 return {open,close,get active(){return !!current;}};
}
