import {receptivePassages} from './receptive-test-content.js?v=15.5.117';
import {shuffled} from './mixed-grammar.js';

const labels={reading:'Чтение',listening:'Аудирование','reading-b1':'Чтение · B1','listening-b1':'Аудирование · B1'};
const baseSkill=kind=>kind==='reading-b1'?'reading':kind==='listening-b1'?'listening':kind;
export function scoreReceptive(kind,answers){
 const passages=Object.hasOwn(receptivePassages,kind)?receptivePassages[kind]:null;
 if(!passages||!Array.isArray(answers)||answers.length!==passages.length)return null;
 const results=[];
 for(const [index,passage] of passages.entries()){
  const choices=answers[index];
  if(!Array.isArray(choices)||choices.length!==passage.questions.length)return null;
  const responses=[];
  for(const [i,question] of passage.questions.entries()){
   const choice=choices[i];
   if(!Number.isInteger(choice)||choice< -1||choice>=question.options.length)return null;
   responses.push({question,choice,correct:choice===0});
  }
  results.push({passage,responses,correct:responses.filter(row=>row.correct).length});
 }
 return {
  results,
  correct:results.reduce((sum,entry)=>sum+entry.correct,0),
  total:results.reduce((sum,entry)=>sum+entry.responses.length,0)
 };
}

// A draft is not an exam result. Preserve the shuffled option order and completed
// listens, but never trust a malformed or outdated snapshot.
export function validateReceptiveDraft(draft){
 if(!draft||typeof draft.attemptId!=='string'||!draft.attemptId||draft.attemptId.length>128||!Object.hasOwn(receptivePassages,draft.kind))return null;
 const passages=receptivePassages[draft.kind];
 if(!Number.isInteger(draft.phase)||draft.phase<0||draft.phase>=passages.length||
    !Array.isArray(draft.ids)||draft.ids.length!==passages.length||
    !Array.isArray(draft.answers)||draft.answers.length!==passages.length||
    !Array.isArray(draft.order)||draft.order.length!==passages.length||
    !Array.isArray(draft.plays)||draft.plays.length!==passages.length)return null;
 for(const [i,p] of passages.entries()){
  if(draft.ids[i]!==p.id||!Array.isArray(draft.answers[i])||draft.answers[i].length!==p.questions.length||
     !Array.isArray(draft.order[i])||draft.order[i].length!==p.questions.length||
     !Number.isInteger(draft.plays[i])||draft.plays[i]<0||draft.plays[i]>2)return null;
  if(baseSkill(draft.kind)==='reading'&&draft.plays[i]!==0)return null;
  for(const [j,q] of p.questions.entries()){
   const answer=draft.answers[i][j],permutation=draft.order[i][j];
   if(answer!==null&&(!Number.isInteger(answer)||answer< -1||answer>=q.options.length))return null;
   if(!Array.isArray(permutation)||permutation.length!==q.options.length||
      new Set(permutation).size!==q.options.length||
      !permutation.every(x=>Number.isInteger(x)&&x>=0&&x<q.options.length))return null;
   if(i<draft.phase&&answer===null)return null;
   if(baseSkill(draft.kind)==='listening'&&answer!==null&&draft.plays[i]===0)return null;
  }
 }
 return draft;
}

export function mountReceptiveTest(host,{escape,storage,speak,cancel,goPractice,onComplete=()=>{},random=Math.random,now=Date.now}){
 const doc=host.ownerDocument;
 host.innerHTML='<div class="card"><h2>Проверка чтения и аудирования</h2><p class="muted">Выбери смешанный тест A2/B2 или отдельный B1. В каждом тесте два текста и восемь вопросов. Разбор открывается после сдачи. Для аудирования используется голос браузера.</p><div data-rt-test></div><div data-rt-history></div></div>';
 const test=host.querySelector('[data-rt-test]'),historyHost=host.querySelector('[data-rt-history]');
 const find=key=>test.querySelector('[data-rt-'+key+']');
 let owner=null,kind=null,phase=0,answers=[],order=[],plays=[],result=null,playing=false,epoch=0,history=[],storageOK=true,draftOK=true,attemptId=null;
 const key=()=> 'english-rpg:receptive:v1:'+owner;
 const draftKey=()=>key()+':draft';
 function persistDraft(clear=false){
  if(!owner)return;
  try{
   storage.setItem(draftKey(),JSON.stringify(clear?null:{
    kind,phase,answers,order,plays,attemptId,ids:receptivePassages[kind].map(p=>p.id)
   }));
   draftOK=true;
  }catch{draftOK=false;}
  const notice=find('draft-status');
  if(notice)notice.textContent=draftOK?'Черновик сохранён в этом браузере.':'Черновик только в памяти: при перезагрузке ответы могут пропасть.';
 }
 function restoreDraft(){
  try{
   const draft=validateReceptiveDraft(JSON.parse(storage.getItem(draftKey())||'null'));
   if(draft&&!history.some(row=>row.attemptId===draft.attemptId)){
    ({kind,phase,answers,order,plays,attemptId}=draft);
   }
  }catch{draftOK=false;}
 }
 const formatDate=value=>new Date(value).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
 // Keep eight attempts per test mode: B1 practice must not evict mixed-band
 // evidence. Stable sorting preserves the most recent insertion on equal dates.
 function retainHistory(rows){
  const counts=new Map(),seen=new Set();
  return rows.filter(row=>Number.isFinite(row?.at)&&row.at>=0&&row.at<=now()&&scoreReceptive(row.kind,row.answers))
   .sort((a,b)=>b.at-a.at).filter(row=>{
    if(row.attemptId&&seen.has(row.attemptId))return false;
    const count=counts.get(row.kind)||0;
    if(count>=8)return false;
    counts.set(row.kind,count+1);
    if(row.attemptId)seen.add(row.attemptId);
    return true;
   });
 }
 function readHistory(){
  const saved=JSON.parse(storage.getItem(key())||'[]');
  if(!Array.isArray(saved))return [];
  return retainHistory(saved);
 }
 function save(){
  const entry={kind,answers,at:now(),attemptId};
  try{
   const latest=readHistory(),known=new Set(latest.map(row=>JSON.stringify(row)));
   const next=retainHistory([entry,...latest.filter(row=>row.attemptId!==attemptId),...history.filter(row=>row.attemptId!==attemptId&&!known.has(JSON.stringify(row)))]);
   storage.setItem(key(),JSON.stringify(next));
   history=next;
   storageOK=true;return true;
  }catch{
   // Keep only previously confirmed history when a write fails.
   storageOK=false;return false;
  }
 }
 function renderHistory(){
  historyHost.replaceChildren();
  if(!owner)return;
  const notice=doc.createElement('p');
  notice.className='muted';
  notice.textContent=storageOK?'До восьми завершённых попыток каждого из четырёх тестов хранятся в этом браузере для этого аккаунта.':'История недоступна или пока не сохранена. Несохранённые результаты не считаются надёжной записью.';
  historyHost.append(notice);
  if(!history.length)return;
  const details=doc.createElement('details'),summary=doc.createElement('summary'),list=doc.createElement('ul');
  summary.textContent='История тестов';
  for(const row of history){
   const score=scoreReceptive(row.kind,row.answers),entry=doc.createElement('li');
   entry.textContent=formatDate(row.at)+' · '+labels[row.kind]+' · '+score.correct+'/'+score.total;
   list.append(entry);
  }
  details.append(summary,list);historyHost.append(details);
 }
 function leave(){
  epoch++;
  if(!playing)return;
  playing=false;cancel();
  const audio=find('audio-status');
  if(audio){
   audio.textContent='Воспроизведение остановлено.';
   find('play').disabled=plays[phase]>=2;
   find('stop').disabled=true;
  }
 }
 function start(next){
  if(!owner||!Object.hasOwn(receptivePassages,next))return;
  leave();
  kind=next;phase=0;result=null;attemptId=globalThis.crypto?.randomUUID?.()||String(now())+'-'+Math.random().toString(36).slice(2);
  const passages=receptivePassages[kind];
  answers=passages.map(passage=>passage.questions.map(()=>null));
  order=passages.map(passage=>passage.questions.map(q=>shuffled(q.options.map((_,i)=>i),random)));
  plays=passages.map(()=>0);
  persistDraft();render(true);
 }
 function render(focus=false){
  if(!owner){test.replaceChildren();return;}
  if(result){renderResult();return;}
  if(!kind){
   test.innerHTML='<div class="row"><button type="button" data-rt-start="reading">Чтение · A2/B2</button><button type="button" data-rt-start="listening">Аудирование · A2/B2</button><button type="button" data-rt-start="reading-b1">Чтение · B1</button><button type="button" data-rt-start="listening-b1">Аудирование · B1</button></div>';
   test.querySelectorAll('[data-rt-start]').forEach(button=>button.onclick=()=>start(button.dataset.rtStart));
   if(focus)test.querySelector('button').focus();
   return;
  }
  const passages=receptivePassages[kind],passage=passages[phase],listening=baseSkill(kind)==='listening';
  test.innerHTML='<h3 data-rt-title tabindex="-1">'+labels[kind]+' · Текст '+(phase+1)+'/'+passages.length+' · '+passage.band+'</h3>'
   +(listening?'<div class="row"><button type="button" data-rt-play>Прослушать</button><button type="button" data-rt-stop>Остановить</button></div>'
    +'<p class="muted" data-rt-audio-status role="status"></p>':'<p class="studio-text">'+escape(passage.text)+'</p>')
   +passage.questions.map((question,i)=>'<fieldset class="rpg-question" data-rt-question="'+i+'"><legend>'+escape(question.prompt)+'</legend>'
    +[...order[phase][i],-1].map(value=>'<label class="rpg-choice"><input type="radio" name="rt-'+i+'" value="'+value+'"'
     +(answers[phase][i]===value?' checked':'')+'><span>'+escape(value===-1?'Не знаю':question.options[value])+'</span></label>').join('')+'</fieldset>').join('')
   +'<div class="row"><button type="button" data-rt-prev'+(phase===0?' disabled':'')+'>Назад</button>'
   +'<button type="button" data-rt-next>'+(phase===passages.length-1?'Показать результат':'Следующий текст')+'</button>'
   +'<button type="button" data-rt-exit>Завершить без результата</button></div>'
   +'<p class="muted" data-rt-draft-status role="status">'+(draftOK?'Черновик сохранён в этом браузере.':'Черновик только в памяти: при перезагрузке ответы могут пропасть.')+'</p>';
  const next=find('next');
  const update=()=>{
   const locked=listening&&plays[phase]===0;
   test.querySelectorAll('fieldset').forEach(field=>field.disabled=locked);
   next.disabled=locked||answers[phase].some(answer=>answer===null);
   if(listening){
    find('play').disabled=playing||plays[phase]>=2;
    find('stop').disabled=!playing;
   }
  };
  test.querySelectorAll('input').forEach(input=>input.onchange=()=>{
   if(!input.isConnected||!input.checked||input.closest('fieldset').disabled)return;
   answers[phase][Number(input.closest('fieldset').dataset.rtQuestion)]=Number(input.value);
   persistDraft();update();
  });
  if(listening){
   const audio=find('audio-status');
   const progress=()=>{audio.textContent=plays[phase]===0?'Полностью прослушай текст, затем ответь на вопросы.':'Полных прослушиваний: '+plays[phase]+'/2.';};
   progress();
   find('play').onclick=()=>{
    if(playing||plays[phase]>=2||!audio.isConnected)return;
    const token=++epoch;
    playing=true;audio.textContent='Воспроизведение…';update();
    const finish=ok=>{
     if(epoch!==token||!playing||!audio.isConnected)return;
     playing=false;
     if(ok){plays[phase]++;persistDraft();progress();}
     else audio.textContent='Не удалось закончить озвучку. Проверь поддержку синтеза речи и попробуй снова.';
     update();
    };
    if(speak(passage.text,1,'en-GB',finish)===false)finish(false);
   };
   find('stop').onclick=()=>{leave();update();};
  }
  find('prev').onclick=()=>{if(phase>0){leave();phase--;persistDraft();render(true);}};
  next.onclick=()=>{
   if(!next.isConnected||next.disabled)return;
   leave();
   if(phase<passages.length-1){phase++;persistDraft();render(true);return;}
   result=scoreReceptive(kind,answers);
   if(result){const saved=save();if(saved)persistDraft(true);renderHistory();render();if(saved)onComplete();}
  };
  find('exit').onclick=()=>{leave();persistDraft(true);kind=null;render(true);};
  update();
  if(focus)find('title').focus();
 }
 function renderResult(){
  test.innerHTML='<h3 tabindex="-1" data-rt-result>'+labels[kind]+' · '+result.correct+'/'+result.total+'</h3>'
   +result.results.map(({passage,responses,correct})=>'<details><summary>'+escape(passage.title)+' · '+correct+'/'+responses.length+'</summary>'
    +'<p class="studio-text">'+escape(passage.text)+'</p><ol>'+responses.map(({question,choice,correct:match})=>'<li><b>'+escape(question.prompt)+'</b><p>'
     +(match?'✓ ':'Твой ответ: '+escape(choice===-1?'Не знаю':question.options[choice])+' · Верно: ')
     +escape(question.options[0])+'</p><p>'+escape(question.why)+'</p></li>').join('')+'</ol></details>').join('')
   +(!storageOK?'<p class="muted" data-rt-save-warning role="status">'+(draftOK?'Результат не записан в историю. Ответы сохранены в черновике: повтори сохранение сейчас или после перезагрузки.':'Результат не записан в историю; ответы могут пропасть при перезагрузке. Повтори сохранение сейчас.')+'</p><div class="row"><button type="button" data-rt-retry-save>Повторить сохранение</button><button type="button" data-rt-discard>К выбору без сохранения результата</button></div>':'<div class="row"><button type="button" data-rt-practice>Открыть практику</button><button type="button" data-rt-menu>К выбору теста</button></div>');
  const retry=find('retry-save');
  if(retry)retry.onclick=()=>{
   if(!retry.isConnected||!owner||!result)return;
   const saved=save();if(saved)persistDraft(true);
   renderHistory();renderResult();if(saved)onComplete();
   find('retry-save')?.focus();
  };
  const discard=find('discard'),practice=find('practice'),menu=find('menu');
  if(discard)discard.onclick=()=>{
   if(!discard.isConnected||storageOK)return;
   persistDraft(true);
   if(!draftOK){find('save-warning').textContent='Не удалось удалить черновик. Повтори сохранение или попробуй удалить черновик ещё раз.';return;}
   try{history=readHistory();storageOK=true;}catch{storageOK=false;}
   kind=null;result=null;renderHistory();render(true);onComplete();
  };
  if(practice)practice.onclick=()=>{if(practice.isConnected)goPractice(baseSkill(kind));};
  if(menu)menu.onclick=()=>{if(menu.isConnected){kind=null;result=null;render(true);}};
  find('result').focus();
 }
 return {
  latest(kind,band){
   const entry=history.find(row=>band?baseSkill(row.kind)===kind&&receptivePassages[row.kind].some(p=>p.band===band):row.kind===kind);
   if(!entry)return null;
   const {results}=scoreReceptive(entry.kind,entry.answers),bands=new Map();
   for(const {passage,responses,correct} of results){
    const value=bands.get(passage.band)||{band:passage.band,total:0,correct:0};
    value.total+=responses.length;value.correct+=correct;bands.set(passage.band,value);
   }
   return {at:entry.at,bands:[...bands.values()]};
  },
  leave,
  setAccount(id){
   leave();owner=id;kind=null;result=null;answers=[];order=[];plays=[];phase=0;history=[];storageOK=true;draftOK=true;attemptId=null;
   if(owner){try{history=readHistory();}catch{storageOK=false;}restoreDraft();}
   render();renderHistory();
  }
 };
}
