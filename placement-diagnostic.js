import {placementQuestions} from './placement-questions.js';
import {skillDiagnosticQuestions} from './skill-diagnostic-questions.js';
import {shuffled} from './mixed-grammar.js';

const skills={grammar:'Грамматика',vocabulary:'Лексика'};
const bands=[...new Set(placementQuestions.map(item=>item.band))];
const banks={placement:placementQuestions,...skillDiagnosticQuestions};
const labels={placement:'Входная диагностика',grammar:'Проверка грамматики',vocabulary:'Проверка лексики'};

export function scorePlacement(answers,mode='placement'){
 const bank=Object.hasOwn(banks,mode)?banks[mode]:null;
 if(!bank||!Array.isArray(answers)||answers.length!==bank.length)return null;
 const results=[];
 for(const [index,item] of bank.entries()){
  const choice=answers[index];
  if(!Number.isInteger(choice)||choice< -1||choice>=item.options.length)return null;
  results.push({item,choice,correct:choice===0});
 }
 const score=rows=>({correct:rows.filter(row=>row.correct).length,total:rows.length});
 return {
  results,
  skills:(mode==='placement'?Object.keys(skills):[mode]).map(key=>{
   const rows=results.filter(entry=>entry.item.skill===key);
   return {key,...score(rows),suggestion:rows.find(entry=>!entry.correct)?.item??null};
  }),
  bands:bands.map(band=>({band,...score(results.filter(entry=>entry.item.band===band))})).filter(row=>row.total),
  topics:[...new Set(bank.map(item=>item.topic).filter(Boolean))].map(topic=>{
   const rows=results.filter(entry=>entry.item.topic===topic);
   return {topic,...score(rows),suggestion:rows.find(entry=>!entry.correct)?.item??null};
  })
 };
}

// Drafts are separate from submitted results; restore only a complete valid
// permutation of the current bank, with canonical answer indices.
export function validatePlacementDraft(draft){
 if(!draft||!Object.hasOwn(banks,draft.mode)||typeof draft.attemptId!=='string'||!draft.attemptId||draft.attemptId.length>128)return null;
 const bank=banks[draft.mode];
 if(!Array.isArray(draft.round)||draft.round.length!==bank.length||!Array.isArray(draft.answers)||draft.answers.length!==bank.length||
  !Number.isInteger(draft.index)||draft.index<0||draft.index>=bank.length)return null;
 const byId=new Map(bank.map(item=>[item.id,item])),seen=new Set();
 for(const [i,row] of draft.round.entries()){
  const item=byId.get(row?.id),answer=draft.answers[i];
  if(!item||seen.has(row.id)||!Array.isArray(row.order)||row.order.length!==item.options.length||
   new Set(row.order).size!==item.options.length||!row.order.every(value=>Number.isInteger(value)&&value>=0&&value<item.options.length)||
   (answer!==null&&(!Number.isInteger(answer)||answer< -1||answer>=item.options.length))||(i<draft.index&&answer===null))return null;
  seen.add(row.id);
 }
 return draft;
}

export function mountPlacementDiagnostic(host,{escape,storage,goLesson,onComplete=()=>{},random=Math.random,now=Date.now}){
 let owner=null,history={},round=null,index=0,result=null,answers=new Map(),storageOK=true,mode='placement',draftOK=true,attemptId=null,saveFailed=false;
 const doc=host.ownerDocument;
 host.innerHTML='<div class="card"><h2>Диагностика грамматики и лексики</h2><p class="muted">Пройди общую диагностику из 24 заданий или выбери один навык. Для оценки уровня также нужны задания на понимание, письмо и речь.</p>'
  +'<div data-placement-round></div><div data-placement-history></div></div>';
 const output=host.querySelector('[data-placement-round]'),historyHost=host.querySelector('[data-placement-history]');
 const key=kind=>kind==='placement'?'english-rpg:placement:v1:'+owner:'english-rpg:diagnostic:'+kind+':v1:'+owner;
 const draftKey=()=> 'english-rpg:placement:draft:v1:'+owner;
 function persistDraft(clear=false){
  if(!owner)return;
  try{
   storage.setItem(draftKey(),JSON.stringify(clear?null:{
    mode,attemptId,index,round:round.map(({item,order})=>({id:item.id,order})),
    answers:round.map(({item})=>answers.get(item.id)??null)
   }));
   draftOK=true;
  }catch{draftOK=false;}
  const notice=output.querySelector('[data-placement-draft-status]');
  if(notice)notice.textContent=draftOK?'Черновик сохранён в этом браузере.':'Черновик только в памяти: при перезагрузке ответы могут пропасть.';
 }
 function restoreDraft(){
  try{
   const draft=validatePlacementDraft(JSON.parse(storage.getItem(draftKey())||'null'));
   if(!draft||history[draft.mode]?.some(entry=>entry.attemptId===draft.attemptId))return;
   ({mode,index,attemptId}=draft);
   const byId=new Map(banks[mode].map(item=>[item.id,item]));
   round=draft.round.map(({id,order})=>({item:byId.get(id),order}));
   answers=new Map(round.flatMap(({item},i)=>draft.answers[i]===null?[]:[[item.id,draft.answers[i]]]));
  }catch{draftOK=false;}
 }
 const formatDate=value=>new Date(value).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
 function readHistory(kind){
  const raw=JSON.parse(storage.getItem(key(kind))||'[]');
  if(!Array.isArray(raw))return [];
  return retainHistory(raw,kind);
 }
 function retainHistory(rows,kind){
  const seen=new Set();
  return rows.filter(entry=>Number.isFinite(entry?.at)&&entry.at>=0&&entry.at<=now()&&scorePlacement(entry.answers,kind)).sort((a,b)=>b.at-a.at).filter(row=>{if(!row.attemptId)return true;if(seen.has(row.attemptId))return false;seen.add(row.attemptId);return true;}).slice(0,8);
 }
 function save(choices){
  const entry={at:now(),answers:choices,attemptId};
  try{
   const latest=readHistory(mode);
   const known=new Set(latest.map(row=>JSON.stringify(row)));
   const next=retainHistory([entry,...latest.filter(row=>row.attemptId!==attemptId),...(history[mode]??[]).filter(row=>row.attemptId!==attemptId&&!known.has(JSON.stringify(row)))],mode);
   storage.setItem(key(mode),JSON.stringify(next));
   history[mode]=next;
   storageOK=true;return true;
  }catch{
   storageOK=false;return false;
  }
 }
 function renderHistory(){
  historyHost.replaceChildren();
  if(!owner)return;
  const message=doc.createElement('p');
  message.className='muted';
  message.textContent=storageOK?'До восьми результатов каждого теста сохраняются в этом браузере для этого аккаунта.':'История недоступна или пока не сохранена. Несохранённые результаты не считаются надёжной записью.';
  historyHost.append(message);
  const attempts=Object.entries(history).flatMap(([kind,entries])=>entries.map(entry=>({kind,...entry}))).sort((a,b)=>b.at-a.at);
  if(!attempts.length)return;
  const entries=doc.createElement('details'),caption=doc.createElement('summary'),list=doc.createElement('ul');
  caption.textContent='Последние попытки';
  for(const entry of attempts){
   const item=doc.createElement('li');
   item.textContent=formatDate(entry.at)+' · '+labels[entry.kind]+' · '+scorePlacement(entry.answers,entry.kind).skills.map(({key,correct,total})=>skills[key]+': '+correct+'/'+total).join(' · ');
   list.append(item);
  }
  entries.append(caption,list);historyHost.append(entries);
 }
 function start(kind){
  if(!owner||!Object.hasOwn(banks,kind))return;
  mode=kind;
  round=bands.flatMap(band=>shuffled(banks[mode].filter(item=>item.band===band),random))
   .map(item=>({item,order:shuffled(item.options.map((_,i)=>i),random)}));
  answers=new Map();index=0;result=null;saveFailed=false;attemptId=globalThis.crypto.randomUUID();persistDraft();render(true);
 }
 function render(focus=false){
  const q=key=>output.querySelector('[data-placement-'+key+']');
  if(!owner){output.replaceChildren();return;}
  if(result){renderResult();return;}
  if(!round){
   output.innerHTML='<div class="row"><button type="button" data-placement-start="placement">Начать общую диагностику</button>'
    +'<button type="button" data-placement-start="grammar">Грамматика · 12 заданий</button>'
    +'<button type="button" data-placement-start="vocabulary">Лексика · 12 заданий</button></div>'
    +(draftOK?'':'<p class="muted" role="status">Не удалось обновить сохранённый черновик. После перезагрузки может появиться прежняя попытка.</p>');
   output.querySelectorAll('[data-placement-start]').forEach(button=>button.onclick=()=>start(button.dataset.placementStart));
   if(focus)q('start').focus();
   return;
  }
  const {item,order}=round[index];
  output.innerHTML='<p class="muted">Задание '+(index+1)+'/'+round.length+' · '+skills[item.skill]+'</p>'
   +'<fieldset class="rpg-question"><legend tabindex="-1" data-placement-prompt>'+escape(item.prompt)+'</legend>'
   +[...order,-1].map(value=>'<label class="rpg-choice"><input type="radio" name="placement-choice" value="'+value+'"'
    +(answers.get(item.id)===value?' checked':'')+'><span>'+escape(value===-1?'Не знаю':item.options[value])+'</span></label>').join('')
   +'</fieldset><div class="row"><button type="button" data-placement-prev'+(index===0?' disabled':'')+'>Назад</button>'
   +'<button type="button" data-placement-next'+(answers.has(item.id)?'':' disabled')+'>'+(index===round.length-1?'Посмотреть результат':'Дальше')+'</button>'
   +'<button type="button" data-placement-exit>Завершить без результата</button></div>'
   +'<p class="muted" data-placement-draft-status role="status">'+(draftOK?'Черновик сохранён в этом браузере.':'Черновик только в памяти: при перезагрузке ответы могут пропасть.')+'</p>';
  const next=q('next');
  output.querySelectorAll('input').forEach(input=>input.onchange=()=>{
   if(!input.isConnected||!input.checked)return;
   answers.set(item.id,Number(input.value));next.disabled=false;persistDraft();
  });
  const prev=q('prev'),exit=q('exit');
  prev.onclick=()=>{if(prev.isConnected&&index>0){index--;persistDraft();render(true);}};
  next.onclick=()=>{
   if(!next.isConnected||!answers.has(item.id))return;
   if(index<round.length-1){index++;persistDraft();render(true);return;}
   const choices=banks[mode].map(item=>answers.get(item.id));
   result=scorePlacement(choices,mode);
   if(result){saveFailed=!save(choices);if(!saveFailed)persistDraft(true);renderHistory();render();if(!saveFailed)onComplete();}
  };
  exit.onclick=()=>{if(!exit.isConnected)return;persistDraft(true);if(!draftOK){q('draft-status').textContent='Не удалось удалить черновик. Попробуй выйти снова.';return;}round=null;answers.clear();render(true);};
  if(focus)q('prompt').focus();
 }
 function renderResult(){
  output.innerHTML='<h3 tabindex="-1" data-placement-result>Результат · '+labels[mode]+'</h3><div class="rpg-metrics">'
   +result.skills.map(({key,correct,total})=>'<div class="rpg-metric"><b>'+correct+'/'+total+'</b><small>'+skills[key]+'</small></div>').join('')
   +'</div><p class="muted">Сложность заданий · '+result.bands.map(({band,correct,total})=>band+' '+correct+'/'+total).join(' · ')+'</p>'
   +'<h4>С чего начать</h4><ul>'+(mode==='placement'?result.skills:result.topics).map(({key,topic,correct,total,suggestion})=>'<li>'
    +(topic?escape(topic)+' · '+correct+'/'+total:skills[key])+(suggestion
    ?' · <button type="button" data-placement-lesson="'+suggestion.id+'">Перейти к уроку по первой ошибке</button>'
    :' · Все задания выполнены верно')+'</li>').join('')+'</ul>'
   +'<details><summary>Посмотреть ошибки и объяснения</summary><ol>'
   +(result.results.some(row=>!row.correct)?result.results.filter(row=>!row.correct).map(({item,choice})=>
    '<li><b>'+escape(item.prompt)+'</b><p>Твой ответ: '+escape(choice===-1?'Не знаю':item.options[choice])
    +' · Образец: '+escape(item.options[0])+'</p><p>'+escape(item.why)+'</p></li>').join(''):'<li>Ошибок нет.</li>')
   +'</ol></details>'
   +(saveFailed?'<p class="muted" role="status" data-placement-save-warning>'+ (draftOK?'История не сохранена. Ответы остались в черновике, и их можно восстановить после перезагрузки.':'История не сохранена. Ответы могут пропасть, если закрыть страницу.')+'</p><button type="button" data-placement-retry-save>Повторить сохранение</button><button type="button" data-placement-discard>К выбору без сохранения результата</button>'
    :'<button type="button" data-placement-start>Повторить тест</button><button type="button" data-placement-menu>К выбору теста</button>');
  const retry=output.querySelector('[data-placement-retry-save]'),discard=output.querySelector('[data-placement-discard]');
  if(retry)retry.onclick=()=>{
   if(!retry.isConnected||!owner||!result||!saveFailed)return;
   saveFailed=!save(banks[mode].map(item=>answers.get(item.id)));
   if(!saveFailed){persistDraft(true);onComplete();}
   renderHistory();renderResult();output.querySelector('[data-placement-retry-save]')?.focus();
  };
  if(discard)discard.onclick=()=>{
   if(!discard.isConnected||!saveFailed)return;
   persistDraft(true);
   if(!draftOK){output.querySelector('[data-placement-save-warning]').textContent='Не удалось удалить черновик. Попробуй снова или сохрани результат.';return;}
   round=null;result=null;saveFailed=false;answers.clear();renderHistory();render(true);
  };
  const again=output.querySelector('[data-placement-start]'),menu=output.querySelector('[data-placement-menu]');
  if(again)again.onclick=()=>{if(again.isConnected)start(mode);};
  if(menu)menu.onclick=()=>{if(!menu.isConnected)return;round=null;result=null;render(true);};
  output.querySelectorAll('[data-placement-lesson]').forEach(button=>button.onclick=()=>goLesson(banks[mode].find(item=>item.id===button.dataset.placementLesson).lesson));
  output.querySelector('[data-placement-result]').focus();
 }
 return {
  latest(){
   const entry=history.placement?.[0];
   if(!entry)return null;
   const {results}=scorePlacement(entry.answers);
   return {at:entry.at,bands:bands.map(band=>({
    band,...Object.fromEntries(Object.keys(skills).map(key=>{
     const items=results.filter(row=>row.item.band===band&&row.item.skill===key);
     return [key,{correct:items.filter(row=>row.correct).length,total:items.length}];
    }))
   }))};
  },
  setAccount(id){
   if(owner===id)return;
   owner=id;history={};round=null;answers.clear();result=null;storageOK=true;mode='placement';draftOK=true;attemptId=null;saveFailed=false;
   if(owner)for(const kind of Object.keys(banks)){try{history[kind]=readHistory(kind);}catch{storageOK=false;}}
   if(owner)restoreDraft();
   render();renderHistory();
  }
 };
}
