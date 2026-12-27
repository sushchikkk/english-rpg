import {placementQuestions} from './placement-questions.js';
import {shuffled} from './mixed-grammar.js';

const skills={grammar:'Грамматика',vocabulary:'Лексика'};
const bands=[...new Set(placementQuestions.map(item=>item.band))];
const byId=new Map(placementQuestions.map(item=>[item.id,item]));

export function scorePlacement(answers){
 if(!Array.isArray(answers)||answers.length!==placementQuestions.length)return null;
 const results=[];
 for(const [index,item] of placementQuestions.entries()){
  const choice=answers[index];
  if(!Number.isInteger(choice)||choice< -1||choice>=item.options.length)return null;
  results.push({item,choice,correct:choice===0});
 }
 const score=rows=>({correct:rows.filter(row=>row.correct).length,total:rows.length});
 return {
  results,
  skills:Object.keys(skills).map(key=>{
   const rows=results.filter(entry=>entry.item.skill===key);
   return {key,...score(rows),suggestion:rows.find(entry=>!entry.correct)?.item??null};
  }),
  bands:bands.map(band=>({band,...score(results.filter(entry=>entry.item.band===band))}))
 };
}

export function mountPlacementDiagnostic(host,{escape,storage,goLesson,onComplete=()=>{},random=Math.random,now=Date.now}){
 let owner=null,history=[],round=null,index=0,result=null,answers=new Map(),storageOK=true;
 const doc=host.ownerDocument;
 host.innerHTML='<div class="card"><h2>Входная диагностика</h2><p class="muted">24 задания по грамматике и лексике. Итог помогает выбрать темы для занятий. Для оценки уровня нужны также задания на понимание, письмо и речь.</p>'
  +'<div data-placement-round></div><div data-placement-history></div></div>';
 const output=host.querySelector('[data-placement-round]'),historyHost=host.querySelector('[data-placement-history]');
 const key=()=> 'english-rpg:placement:v1:'+owner;
 const formatDate=value=>new Date(value).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
 function readHistory(){
  const raw=JSON.parse(storage.getItem(key())||'[]');
  if(!Array.isArray(raw))return [];
  return raw.slice(0,8).filter(entry=>Number.isFinite(entry?.at)&&entry.at>=0&&entry.at<=now()&&scorePlacement(entry.answers));
 }
 function save(choices){
  const entry={at:now(),answers:choices};
  try{
   const latest=readHistory();
   history=[entry,...latest,...history.filter(row=>!latest.some(item=>item.at===row.at&&JSON.stringify(item.answers)===JSON.stringify(row.answers)))].slice(0,8);
   storage.setItem(key(),JSON.stringify(history));
   storageOK=true;
  }catch{
   if(history[0]!==entry)history=[entry,...history].slice(0,8);
   storageOK=false;
  }
 }
 function renderHistory(){
  historyHost.replaceChildren();
  if(!owner)return;
  const message=doc.createElement('p');
  message.className='muted';
  message.textContent=storageOK?'До восьми последних результатов сохраняются в этом браузере для этого аккаунта.':'Хранилище недоступно. Новые результаты видны до выхода из аккаунта или перезагрузки.';
  historyHost.append(message);
  if(!history.length)return;
  const entries=doc.createElement('details'),caption=doc.createElement('summary'),list=doc.createElement('ul');
  caption.textContent='Последние попытки';
  for(const entry of history){
   const item=doc.createElement('li');
   item.textContent=formatDate(entry.at)+' · '+scorePlacement(entry.answers).skills.map(({key,correct,total})=>skills[key]+': '+correct+'/'+total).join(' · ');
   list.append(item);
  }
  entries.append(caption,list);historyHost.append(entries);
 }
 function start(){
  if(!owner)return;
  round=bands.flatMap(band=>shuffled(placementQuestions.filter(item=>item.band===band),random))
   .map(item=>({item,order:shuffled(item.options.map((_,i)=>i),random)}));
  answers=new Map();index=0;result=null;render(true);
 }
 function render(focus=false){
  const q=key=>output.querySelector('[data-placement-'+key+']');
  if(!owner){output.replaceChildren();return;}
  if(result){renderResult();return;}
  if(!round){
   output.innerHTML='<button type="button" data-placement-start>Начать диагностику</button>';
   q('start').onclick=start;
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
   +'<button type="button" data-placement-exit>Завершить без результата</button></div>';
  const next=q('next');
  output.querySelectorAll('input').forEach(input=>input.onchange=()=>{
   if(!input.isConnected||!input.checked)return;
   answers.set(item.id,Number(input.value));next.disabled=false;
  });
  q('prev').onclick=()=>{index--;render(true);};
  next.onclick=()=>{
   if(!next.isConnected||!answers.has(item.id))return;
   if(index<round.length-1){index++;render(true);return;}
   const choices=placementQuestions.map(item=>answers.get(item.id));
   result=scorePlacement(choices);
   if(result){save(choices);renderHistory();render();onComplete();}
  };
  q('exit').onclick=()=>{round=null;answers.clear();render(true);};
  if(focus)q('prompt').focus();
 }
 function renderResult(){
  output.innerHTML='<h3 tabindex="-1" data-placement-result>Результат диагностики</h3><div class="rpg-metrics">'
   +result.skills.map(({key,correct,total})=>'<div class="rpg-metric"><b>'+correct+'/'+total+'</b><small>'+skills[key]+'</small></div>').join('')
   +'</div><p class="muted">Сложность заданий · '+result.bands.map(({band,correct,total})=>band+' '+correct+'/'+total).join(' · ')+'</p>'
   +'<h4>С чего начать</h4><ul>'+result.skills.map(({key,suggestion})=>'<li>'+skills[key]+(suggestion
    ?' · <button type="button" data-placement-lesson="'+suggestion.id+'">Перейти к уроку по первой ошибке</button>'
    :' · Все задания выполнены верно')+'</li>').join('')+'</ul>'
   +'<details><summary>Посмотреть ошибки и объяснения</summary><ol>'
   +(result.results.some(row=>!row.correct)?result.results.filter(row=>!row.correct).map(({item,choice})=>
    '<li><b>'+escape(item.prompt)+'</b><p>Твой ответ: '+escape(choice===-1?'Не знаю':item.options[choice])
    +' · Образец: '+escape(item.options[0])+'</p><p>'+escape(item.why)+'</p></li>').join(''):'<li>Ошибок нет.</li>')
   +'</ol></details><button type="button" data-placement-start>Новая диагностика</button>';
  output.querySelector('[data-placement-start]').onclick=start;
  output.querySelectorAll('[data-placement-lesson]').forEach(button=>button.onclick=()=>goLesson(byId.get(button.dataset.placementLesson).lesson));
  output.querySelector('[data-placement-result]').focus();
 }
 return {
  latest(){
   const entry=history[0];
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
   owner=id;history=[];round=null;answers.clear();result=null;storageOK=true;
   if(owner){try{history=readHistory();}catch{storageOK=false;}}
   render();renderHistory();
  }
 };
}
