// Original, formative writing missions. No automated language assessment or XP.
export const writingQuests=[
 {id:'platform-three',level:'A2–B1',title:'The Bag at Platform Three',min:120,max:150,
  prompt:'You arrived in a new city for a market. The bus driver gave you the wrong bag. At the station a stranger recognised it and asked you for help. Write a message to a friend explaining what happened, what you asked, and how you got your bag back.',
  plan:['Set the scene: where were you going and why?','Explain how you noticed the problem and what you asked.','Describe how the situation ended and how you felt.'],
  checks:['У каждого полного предложения есть подлежащее и сказуемое.','В прямом вопросе вспомогательный глагол стоит перед подлежащим; в косвенном — обычный порядок слов.','После did стоит начальная форма глагола; без did я проверил форму прошедшего времени.','События идут в понятном порядке; я проверил времена основных действий и фона.','Обещанные детали задания на месте, текст читается как сообщение другу.']},
 {id:'midnight-exhibition',level:'B1',title:'The Midnight Exhibition',min:150,max:200,
  prompt:'Your friend invited you to an art exhibition that was supposed to open at midnight. When you arrived, the doors were locked and a note on the wall gave you an unexpected clue. Write a story for a community blog. Explain what had happened before you arrived, how you followed the clue, and what you discovered.',
  plan:['Introduce the event and your expectations.','Build the mystery: background, clue, decision.','Resolve the story and describe why it mattered.'],
  checks:['Я различил основную цепочку событий и действия, которые уже произошли раньше.','Я проверил вспомогательные глаголы и формы после них.','Я проверил артикли и ссылки на предметы, появляющиеся впервые и повторно.','Союзы и местоимения ясно связывают части истории.','История имеет начало, развитие и финал; читателю понятна разгадка.']},
 {id:'market-proposal',level:'B1–B2',title:'A Market for Everyone',min:180,max:230,
  prompt:'Your town plans to replace a neglected public square with a private car park. Write a proposal to the local council suggesting a weekend market for independent artists and second-hand traders instead. Explain two benefits, acknowledge a realistic concern and offer a practical solution.',
  plan:['State the proposal and its purpose.','Explain two benefits using concrete examples.','Acknowledge one concern, propose a solution, conclude politely.'],
  checks:['Моя позиция и два разных аргумента ясны.','Я проверил формы после модальных глаголов и согласование подлежащего со сказуемым.','Я проверил порядок слов, артикли и формы существительных.','Я признал реальное возражение и предложил выполнимое решение.','Тон подходит для обращения в городской совет; абзацы связаны.']}
];
export function countWritingWords(value){return (String(value).match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[]).length;}
const empty=()=>({draft:'',revision:'',stage:'draft',checks:[],lastSaved:''});
export function normalizeWritingState(raw,quest){
 const x=raw&&typeof raw==='object'?raw:{},str=v=>typeof v==='string'?v.slice(0,20000):'';
 return {draft:str(x.draft),revision:str(x.revision),stage:x.stage==='revision'&&str(x.draft).trim()?'revision':'draft',
  checks:Array.isArray(x.checks)?[...new Set(x.checks.filter(n=>Number.isInteger(n)&&n>=0&&n<quest.checks.length))]:[],lastSaved:typeof x.lastSaved==='string'?x.lastSaved.slice(0,85000):''};
}
export function writingPacket(q,s){
 return ['Writing quest: '+q.title+' ('+q.level+')',q.prompt,'Target: '+q.min+'–'+q.max+' words.',
  'Original draft ('+countWritingWords(s.draft)+' words):\n'+s.draft.trim(),
  ...(s.stage==='revision'?['My revised version ('+countWritingWords(s.revision)+' words):\n'+s.revision.trim()]:[]),
  'Please evaluate the version I submitted, consider the original only for comparison, and tell me whether I fulfilled the task. Identify the TWO most important recurring grammar errors with examples from my text, the corrected form and a short explanation in Russian. Do not rewrite the entire text before explaining. Suggest one focused follow-up exercise. Do not assign XP or claim a verified CEFR level.'].join('\n\n');
}
export function createWritingWorkshop({host,getUser,saveRecord,goJournal}){
 let owner=null,quest=writingQuests[0],state=empty(),storageOK=true,busy=false,epoch=0;
 const find=id=>host.querySelector('#'+id),key=(uid,q)=>'rpg-writing-v1:'+uid+':'+q.id;
 const read=(uid,q)=>{try{return normalizeWritingState(JSON.parse(localStorage.getItem(key(uid,q))||'null'),q);}catch{storageOK=false;return empty();}};
 function persist(){if(!owner||owner!==getUser()?.id)return;try{localStorage.setItem(key(owner,quest),JSON.stringify(state));storageOK=true;}catch{storageOK=false;}if(find('writingStorage'))find('writingStorage').textContent=storageOK?'Черновик сохранён в этом браузере для этого аккаунта.':'Локальное сохранение недоступно. Скопируй текст перед уходом.';}
 function snapshot(){return JSON.stringify([state.draft.trim(),state.stage==='revision'?state.revision.trim():null]);}
 function valid(){return !!(state.stage==='revision'?state.revision:state.draft).trim();}
 function update(){
  const q=quest,d=find('writingDraft'),rev=find('writingRevision');
  for(const [el,id] of [[d,'writingCount'],[rev,'writingRevisionCount']])if(el&&find(id)){
   const n=countWritingWords(el.value);find(id).textContent=n+' слов · цель '+q.min+'–'+q.max+(n>=q.min&&n<=q.max?' · по объёму подходит':'');
  }
  find('writingReview').disabled=busy||!state.draft.trim();find('writingSave').disabled=busy||!valid()||state.lastSaved===snapshot();
  find('writingSave').textContent=state.lastSaved===snapshot()?'✓ Эта версия в журнале':'Сохранить версию в журнал';
  find('writingCopy').disabled=!valid();
  if(find('writingChecklistCount'))find('writingChecklistCount').textContent=state.checks.length+'/'+q.checks.length+' отмечено тобой (не оценка)';
  find('writingStorage').textContent=storageOK?'Черновик хранится локально в этом браузере для этого аккаунта.':'Локальное сохранение недоступно. Скопируй текст перед уходом.';
 }
 function render(){
  if(!owner){host.replaceChildren();return;}
  const q=quest,inReview=state.stage==='revision';
  host.innerHTML='<div class="eyebrow">WRITING QUEST · 11.4</div><h2>Письменное приключение</h2><p class="rpg-note">Один цельный текст, затем самостоятельная редактура. Не смотри подсказки до первого черновика.</p>'+
   '<label for="writingQuest">Выбери историю</label><select id="writingQuest"></select><h3 id="writingTitle"></h3><p id="writingPrompt"></p><p class="muted" id="writingTarget"></p>'+
   '<details><summary>План текста (без готовых предложений)</summary><ol id="writingPlan"></ol></details>'+
   '<label for="writingDraft">01 · Первый черновик</label><textarea id="writingDraft" class="academy-note" maxlength="20000" rows="8" placeholder="Write your story in English…"></textarea><p class="muted" id="writingCount"></p>'+
   '<button type="button" id="writingReview">'+(inReview?'Редактировать первый черновик (версия сохранится)':'Закончил черновик → самопроверка')+'</button>'+
   (inReview?'<div class="writing-review"><h3>02 · Самопроверка</h3><p class="rpg-note">Проверяй текст по одному пункту за раз. Галочка — твоя отметка, а не подтверждение правильности. После редакции проверь отмеченное снова.</p><div id="writingChecks"></div><p class="muted" id="writingChecklistCount"></p><button type="button" id="writingResetChecks">Сбросить отметки (текст останется)</button><label for="writingRevision">03 · Исправленная версия</label><textarea id="writingRevision" class="academy-note" rows="8" maxlength="20000" placeholder="Revise your draft…"></textarea><p class="muted" id="writingRevisionCount"></p></div>':'')+
   '<p id="writingStorage" class="muted" role="status"></p><div class="academy-toolbar"><button type="button" id="writingCopy">Пакет для преподавателя</button><button type="button" id="writingSave">Сохранить версию в журнал</button><button type="button" id="writingJournal">Открыть журнал →</button></div><div id="writingExport" hidden><label for="writingPacket">Скопируй в ChatGPT или отправь преподавателю вручную</label><textarea id="writingPacket" class="academy-note" rows="7" readonly></textarea></div><p id="writingStatus" class="muted" role="status"></p><p class="rpg-note">Текст и отметки — практика. Без автоматической оценки, XP и изменения CEFR.</p>';
  const select=find('writingQuest');writingQuests.forEach(x=>{const option=document.createElement('option');option.value=x.id;option.textContent=x.level+' · '+x.title;select.append(option);});select.value=q.id;select.disabled=busy;
  find('writingTitle').textContent=q.title;find('writingPrompt').textContent=q.prompt;find('writingTarget').textContent='Цель: '+q.min+'–'+q.max+' слов.';
  q.plan.forEach(text=>{const li=document.createElement('li');li.textContent=text;find('writingPlan').append(li);});
  const invalidateExport=()=>{find('writingExport').hidden=true;find('writingPacket').value='';find('writingStatus').textContent='';};
  const edit=(field,id)=>{const el=find(id);el.value=state[field];el.readOnly=busy||(field==='draft'&&inReview);el.oninput=()=>{if(busy||owner!==getUser()?.id)return;state[field]=el.value;invalidateExport();persist();update();};};
  edit('draft','writingDraft');if(inReview){edit('revision','writingRevision');q.checks.forEach((text,i)=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=state.checks.includes(i);input.disabled=busy;input.onchange=()=>{state.checks=input.checked?[...new Set([...state.checks,i])]:state.checks.filter(n=>n!==i);persist();update();};label.append(input,document.createTextNode(text));find('writingChecks').append(label);});find('writingResetChecks').disabled=busy;find('writingResetChecks').onclick=()=>{state.checks=[];find('writingChecks').querySelectorAll('input').forEach(x=>x.checked=false);persist();update();};}
  select.onchange=()=>{if(busy)return;persist();quest=writingQuests.find(x=>x.id===select.value)||writingQuests[0];state=read(owner,quest);render();};
  find('writingReview').onclick=()=>{if(!state.draft.trim()||busy)return;if(inReview){state.stage='draft';}else{state.stage='revision';if(!state.revision.trim())state.revision=state.draft;state.checks=[];}persist();render();if(state.stage==='revision')find('writingRevision').focus();};
  find('writingJournal').onclick=goJournal;
  find('writingCopy').onclick=async()=>{if(!valid())return;const t=find('writingPacket'),status=find('writingStatus'),stamp=epoch;t.value=writingPacket(q,state);find('writingExport').hidden=false;t.focus();t.select();try{await navigator.clipboard.writeText(t.value);if(epoch===stamp&&t.isConnected)status.textContent='✓ Пакет скопирован. Вставь его в чат преподавателя.';}catch{if(epoch===stamp&&t.isConnected)status.textContent='Пакет готов. Скопируй выделенный текст вручную.';}};
  find('writingSave').onclick=async()=>{if(busy||!valid()||state.lastSaved===snapshot()||owner!==getUser()?.id)return;const stamp=epoch,savedState=state,savedQuest=quest,mark=snapshot();busy=true;render();const liveStatus=find('writingStatus');liveStatus.textContent='Сохраняю…';let ok=false;try{ok=await saveRecord('grammar','Writing quest · '+savedQuest.title,writingPacket(savedQuest,savedState),{kind:'writing_quest',quest_id:savedQuest.id,stage:savedState.stage,review:'pending',verified:false,word_count:countWritingWords(savedState.stage==='revision'?savedState.revision:savedState.draft)},liveStatus);}catch{if(epoch===stamp)liveStatus.textContent='Не удалось сохранить. Черновик остался.';}finally{if(epoch!==stamp||owner!==getUser()?.id)return;busy=false;const result=liveStatus.textContent;if(ok){state.lastSaved=mark;persist();}render();find('writingStatus').textContent=result||'Черновик остался; попробуй снова.';}};
  update();
 }
 function setAccount(uid){epoch++;owner=uid||null;busy=false;storageOK=true;quest=writingQuests[0];state=owner?read(owner,quest):empty();render();}
 return {setAccount};
}
