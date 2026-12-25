// Ultimate Expansion: independent reverse lexicon and server-graded Arena.
export const normalizeReference=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/ё/g,'е').replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ');
export function createReferenceSearch(entries){
 const index=entries.map(row=>({row,head:normalizeReference(row[0]),translations:row[2].map(normalizeReference)}));
 const exactIndex=new Map();
 for(const item of index){for(const key of new Set([item.head,...item.translations])){if(!exactIndex.has(key))exactIndex.set(key,[]);exactIndex.get(key).push(item.row);}}
 return value=>{
  const q=normalizeReference(value);if(!q)return {rows:[],exact:false};
  const exact=exactIndex.get(q);if(exact)return {rows:exact,exact:true};
  return {rows:index.filter(x=>x.head.startsWith(q)||x.translations.some(t=>t.startsWith(q))).map(x=>x.row),exact:false};
 };
}
export function createExpansion(api){
 const {$,e,db,getUser,getLessons,getWords,goLesson,goPage}=api;
 let dictionary=null,lookup=null,referenceSearch=null,loadPromise=null,arena=null,busy=false,epoch=0,searchVersion=0;
 const norm=normalizeReference;
 const levels=[[0,'A0–A1'],[7,'A1–A2'],[1,'A2–B1'],[2,'B1–B2'],[3,'B2'],[4,'B2+–C1'],[5,'C1–C2'],[6,'C2+']];
 const label=c=>levels.find(x=>x[0]===Number(c))?.[1]||'—';
 async function loadDictionary(){
  if(dictionary)return dictionary;
  if(!loadPromise)loadPromise=(async()=>{const r=await fetch('./openrussian-reference.json');if(!r.ok)throw Error('Справочник недоступен: '+r.status);const d=await r.json();if(!Array.isArray(d.entries)||d.license!=='CC BY-SA 4.0')throw Error('Формат справочника неверен');const m=new Map();for(const row of d.entries){const key=norm(row[0]);if(!m.has(key))m.set(key,[]);m.get(key).push(row);}lookup=m;referenceSearch=createReferenceSearch(d.entries);dictionary=d;return d;})().finally(()=>{loadPromise=null;});
  return loadPromise;
 }
 function rowsMarkup(rows){return rows.map(([word,pos,ru])=>'<article class="exp-dict-row"><div><b>'+e(word)+'</b><small>'+e(pos==='other'?'без уточнения':pos)+'</small></div><p>'+ru.map(e).join(' · ')+'</p></article>').join('');}
 function showReference(q=''){
  const host=$('reverseDictionary');if(!host)return;
  host.innerHTML='<div class="eyebrow">OPEN LEXICON · RU / EN</div><h2>Русско-английский справочник</h2><p class="rpg-note">Дополнительный индекс OpenRussian, автоматически развёрнутый из русско-английских словарных статей. Возможные переводы, не проверенные значения конкретной английской статьи. Не используется для начисления XP или автоматической проверки перевода.</p><div class="exp-search"><input type="search" id="reverseQuery" placeholder="Например: work, journey, путешествие" maxlength="100"><button type="button" id="reverseGo">Найти</button></div><div id="reverseResult" aria-live="polite"></div><p class="muted">Источник: <a href="https://en.openrussian.org/dictionary-data" target="_blank" rel="noopener noreferrer">OpenRussian</a> · <a href="./OPENRUSSIAN-LICENSE.txt" target="_blank" rel="noopener">CC BY-SA 4.0</a> · <a href="./openrussian-reference.json" download>Данные и происхождение</a></p>';
  $('reverseQuery').value=q;
  const input=$('reverseQuery'),result=$('reverseResult');let found=null,limit=50;
  const renderResults=()=>{if(!found)return;const {rows,exact}=found;result.innerHTML='<p class="muted">'+rows.length+' совпадений · показано '+Math.min(limit,rows.length)+' · '+(exact?'точные совпадения':'по началу слова')+'</p>'+rowsMarkup(rows.slice(0,limit))+(rows.length?'':'<p>Нет совпадений.</p>')+(rows.length>limit?'<button type="button" id="reverseMore">Показать ещё 50</button>':'');const more=$('reverseMore');if(more)more.onclick=()=>{limit+=50;renderResults();$('reverseMore')?.focus();};};
  const search=async()=>{const query=norm(input.value),version=++searchVersion;found=null;limit=50;const current=()=>version===searchVersion&&$('reverseQuery')===input&&norm(input.value)===query;
   if(!query){result.textContent='Введи английское или русское слово.';return;}result.textContent='Загрузка справочника…';
   try{await loadDictionary();if(!current())return;found=referenceSearch(query);renderResults();}catch(err){if(current())result.textContent=err.message;}};
  input.oninput=()=>{searchVersion++;found=null;result.textContent='Нажми «Найти» для поиска.';};
  $('reverseGo').onclick=search;input.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();search();}};if(q)search();else result.textContent='Поиск по английским и русским соответствиям; ё и е считаются одинаковыми.';
 }
 function attachReference(host){
  if(!host)return;
  for(const card of host.querySelectorAll('[data-word-card]')){
   if(card.querySelector('[data-reverse-lookup]'))continue;
   const w=getWords().find(x=>String(x.id)===card.dataset.wordCard);if(!w)continue;
   const btn=document.createElement('button'),res=document.createElement('div');btn.type='button';btn.dataset.reverseLookup='1';btn.className='ultimate-bookmark';btn.textContent='RU · варианты перевода';res.className='exp-card-translation';res.hidden=true;card.appendChild(btn);card.appendChild(res);
   btn.onclick=async()=>{if(!res.hidden){res.hidden=true;return;}res.hidden=false;res.textContent='Загрузка…';btn.disabled=true;try{await loadDictionary();const rows=lookup.get(norm(w.word))||[];res.innerHTML=rows.length?'<small>Возможные соответствия OpenRussian (проверь контекст):</small>'+rowsMarkup(rows):'<small>В дополнительном справочнике нет совпадения.</small>';}catch(err){res.textContent=err.message;}finally{btn.disabled=false;}};
  }
 }
 function renderArena(){
  const h=$('arenaPanel');if(!h)return;
  if(!arena){
   h.innerHTML='<div class="eyebrow">CHALLENGE ARENA · SERVER VERIFIED</div><h2>Выбери испытание</h2><p class="rpg-note">Каждое испытание — новая случайная выборка вопросов региона с перемешанными вариантами ответа. Доступно для диагностики на любом уровне, даже до открытия соответствующей главы. Не даёт XP, не открывает главы и не подтверждает CEFR.</p><div class="exp-levels">'+levels.map(([c,l])=>'<label class="exp-level"><input type="radio" name="arenaLevel" value="'+c+'" '+(c===1?'checked':'')+'><span><b>'+l+'</b><small>Проверка региона</small></span></label>').join('')+'</div><div class="exp-search"><label>Вопросов <select id="arenaCount"><option>5</option><option>10</option><option selected>15</option><option>20</option></select></label><button type="button" id="arenaStart">Начать испытание</button></div><p id="arenaStatus" class="muted" role="status"></p>';
   $('arenaStart').onclick=async()=>{if(busy)return;const u=getUser()?.id,n=Number($('arenaCount').value),c=Number(h.querySelector('input[name="arenaLevel"]:checked')?.value);if(!u||!Number.isInteger(c))return;const stamp=epoch;busy=true;$('arenaStart').disabled=true;$('arenaStatus').textContent='Формирование на сервере…';try{const {data,error}=await db.rpc('start_rpg_arena',{p_chapter:c,p_count:n});if(error)throw error;if(stamp!==epoch||getUser()?.id!==u)return;arena={...data,chapter:c,index:0,answers:Array(data.questions.length).fill(null),result:null};renderArena();}catch(err){if(stamp===epoch)$('arenaStatus').textContent=err.message;}finally{if(stamp===epoch){busy=false;if($('arenaStart'))$('arenaStart').disabled=false;}}};return;
  }
  const a=arena,n=a.questions.length;
  if(a.result){
   h.innerHTML='<div class="eyebrow">RESULT · '+label(a.chapter)+'</div><div class="exp-result"><div><h2>'+a.result.score+' / '+n+'</h2><p>'+Math.round(a.result.score/n*100)+'% · серверный результат</p></div><div class="exp-score-ring" style="--pct:'+100*a.result.score/n+'%"><b>'+Math.round(a.result.score/n*100)+'%</b></div></div><p class="rpg-note">XP не начислены. Пройденные тесты кампании не изменились.</p><div class="exp-error-list">'+a.questions.map((q,i)=>'<article class="ultimate-row"><div><small>'+e(q.topic)+'</small><b>'+(a.result.correct[i]?'✓ ':'✗ ')+e(q.prompt)+'</b><p>Твой ответ: '+e(q.choices[a.answers[i]])+'</p></div></article>').join('')+'</div><button id="arenaAgain" type="button">Новое испытание</button>';$('arenaAgain').onclick=()=>{arena=null;renderArena();};return;
  }
  const i=a.index,q=a.questions[i],count=a.answers.filter(x=>x!==null).length;
  h.innerHTML='<div class="eyebrow">ARENA · '+label(a.chapter)+'</div><div class="panel-head"><h2>Вопрос '+(i+1)+' / '+n+'</h2><small class="muted">'+count+' отвечено · до '+new Date(a.expires_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})+'</small></div><div class="bar"><i style="width:'+100*count/n+'%"></i></div><div class="exp-question-nav">'+a.questions.map((_,j)=>'<button type="button" class="'+(j===i?'current ':'')+(a.answers[j]!==null?'answered':'')+'" data-arena-index="'+j+'">'+(j+1)+'</button>').join('')+'</div><article class="rpg-question"><small class="muted">'+e(q.topic)+'</small><h2>'+e(q.prompt)+'</h2>'+q.choices.map((v,j)=>'<label class="rpg-choice"><input type="radio" name="arenaAnswer" value="'+j+'" '+(a.answers[i]===j?'checked':'')+'><span>'+e(v)+'</span></label>').join('')+'</article><div class="academy-toolbar"><button type="button" id="arenaPrev" '+(i===0?'disabled':'')+'>← Назад</button><button type="button" id="arenaNext" '+(i===n-1?'disabled':'')+'>Далее →</button><button type="button" id="arenaSubmit" '+(count<n||busy?'disabled':'')+'>Сдать испытание</button><button type="button" id="arenaCancel" '+(busy?'disabled':'')+'>Выйти</button></div><p id="arenaStatus" class="muted" role="status"></p>';
  h.querySelectorAll('[data-arena-index]').forEach(b=>b.onclick=()=>{if(busy)return;a.index=Number(b.dataset.arenaIndex);renderArena();});h.querySelectorAll('input[name="arenaAnswer"]').forEach(b=>b.onchange=()=>{if(busy)return;a.answers[i]=Number(b.value);renderArena();});
  $('arenaPrev').onclick=()=>{if(!busy&&a.index>0){a.index--;renderArena();}};$('arenaNext').onclick=()=>{if(!busy&&a.index<n-1){a.index++;renderArena();}};$('arenaCancel').onclick=()=>{if(!busy&&confirm('Выйти из испытания? Незавершённый результат не будет засчитан.')){arena=null;renderArena();}};
  $('arenaSubmit').onclick=async()=>{if(busy||a.answers.some(x=>x===null))return;const stamp=epoch;busy=true;$('arenaSubmit').disabled=true;$('arenaStatus').textContent='Проверка…';try{const {data,error}=await db.rpc('submit_rpg_arena',{p_id:a.id,p_answers:a.answers});if(error)throw error;if(stamp!==epoch)return;a.result=data;renderArena();await renderHistory();}catch(err){if(stamp===epoch)$('arenaStatus').textContent=err.message;}finally{if(stamp===epoch){busy=false;if($('arenaSubmit'))$('arenaSubmit').disabled=false;}}};
 }
 async function renderHistory(){
  const host=$('arenaHistory');if(!host)return;const u=getUser()?.id;if(!u){host.innerHTML='';return;}host.textContent='Загрузка истории…';
  try{const {data,error}=await db.from('rpg_arena_sessions').select('chapter,created_at,completed_at,score,correct_flags').eq('user_id',u).not('completed_at','is',null).order('completed_at',{ascending:false}).limit(50);if(error)throw error;if(getUser()?.id!==u)return;const rows=data||[];host.innerHTML='<div class="eyebrow">CHALLENGE HISTORY</div><h2>История испытаний</h2>'+rows.map(r=>'<article class="ultimate-row"><div><b>'+label(r.chapter)+'</b><small>'+new Date(r.completed_at).toLocaleString('ru-RU')+'</small></div><b>'+r.score+' / '+(r.correct_flags?.length||0)+'</b></article>').join('')+(rows.length?'':'<p class="muted">Пока нет завершённых испытаний.</p>');}catch(err){if(getUser()?.id===u)host.textContent=err.message;}
 }
 function reset(){epoch++;searchVersion++;arena=null;busy=false;for(const id of ['arenaPanel','arenaHistory','reverseDictionary'])if($(id))$(id).innerHTML='';}
 function openArena(){renderArena();renderHistory();}
 return {showReference,attachReference,openArena,reset};
}
