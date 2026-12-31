import {mountDictationRetry} from './dictation-retry.js?v=15.5.97';
import {wordsOf} from './dictation-review.js?v=15.5.97';
// English RPG Ultimate: personal collections, practice and tutor bridge.
// No code in this module can award XP or certify CEFR.
export function createUltimate(api){
 const {$,e,db,getUser,getProfile,getWords,getLessons,getRecords,getAttempts,goLesson,goPage,speak,review,loadHub,align,loadRows}=api;
 let items=[],owner=null,loaded=false,busy=false,trainer=null,mediaState=null,tutorState=null,collectionState=null,loadGeneration=0,itemVersion=0,accountEpoch=0;
 const key=(kind,id)=>items.find(x=>x.kind===kind&&x.item_key===String(id));
 const escape=e, text=x=>escape(String(x??'')), uid=()=>getUser()?.id;
 const norm=s=>String(s??'').normalize('NFKC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'');
 const idgen=()=>crypto.randomUUID();
 function reset(){accountEpoch++;loadGeneration++;itemVersion++;collectionState=null;items=[];owner=null;loaded=false;trainer=null;busy=false;mediaState=null;tutorState=null;for(const id of ['ultimateCollection','ultimateTrainer','ultimateGrammar','ultimateLibrary','ultimateMedia','ultimateTutor','ultimateTitles','ultimatePlan']){const el=$(id);if(el)el.innerHTML='';}}
 async function load(){
  const u=uid();if(!u)return;const generation=++loadGeneration,version=itemVersion;
  const current=()=>uid()===u&&generation===loadGeneration;
  try{const rows=await loadRows('rpg_personal_items',q=>q.eq('user_id',u).order('kind').order('item_key'));if(!current())return;if(version===itemVersion){items=rows;owner=u;loaded=true;}render();}catch(err){if(!current())return;loaded=false;render();throw err;}
 }
 async function put(kind,id,data){
  const u=uid();if(!u||!loaded||owner!==u)throw Error('Личная коллекция ещё не синхронизирована.');
  const epoch=accountEpoch,row={user_id:u,kind,item_key:String(id),data,updated_at:new Date().toISOString()};
  const {error}=await db.from('rpg_personal_items').upsert(row,{onConflict:'user_id,kind,item_key'});if(error)throw error;
  if(uid()===u&&owner===u&&accountEpoch===epoch){itemVersion++;items=items.filter(x=>x.kind!==kind||x.item_key!==row.item_key);items.push(row);}
 }
 async function remove(kind,id){
  const u=uid();if(!u||!loaded||owner!==u)throw Error('Коллекция недоступна.');
  const epoch=accountEpoch,{error}=await db.from('rpg_personal_items').delete().eq('user_id',u).eq('kind',kind).eq('item_key',String(id));if(error)throw error;
  if(uid()===u&&owner===u&&accountEpoch===epoch){itemVersion++;items=items.filter(x=>x.kind!==kind||x.item_key!==String(id));}
 }
 function action(b,fn,status){b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn();if(status)status.textContent='✓ Сохранено';}catch(err){if(status)status.textContent=err.message;else alert(err.message);}finally{b.disabled=false;}};}
 function wordFor(w){return {word:w.word,translation:w.translation||'',example:w.example||'',definition:w.definition_en||'',id:w.id};}
 const buttons=(host,sel,fn)=>host.querySelectorAll(sel).forEach(b=>b.onclick=()=>fn(b));
 function attachCards(host){
  if(!host||!loaded)return;
  host.querySelectorAll('[data-word-card]').forEach(card=>{const id=card.dataset.wordCard,w=getWords().find(x=>String(x.id)===id);if(!w)return;const b=host.ownerDocument.createElement('button');b.type='button';b.textContent=key('bookmark',id)?'★ В коллекции':'☆ В коллекцию';b.className='ultimate-bookmark';card.appendChild(b);action(b,async()=>{if(key('bookmark',id)){await remove('bookmark',id);b.textContent='☆ В коллекцию';}else{await put('bookmark',id,{...wordFor(w),collection:'Из словаря'});b.textContent='★ В коллекции';}renderCollection();});});
 }
 function attachLesson(host,l){
  if(!host||!l.words?.length)return;
  const btn=host.ownerDocument.createElement('button');btn.type='button';btn.className='ultimate-bookmark';btn.textContent='＋ Сохранить лексику урока';host.querySelector('.lesson-lexicon')?.after(btn);
  action(btn,async()=>{const u=uid(),epoch=accountEpoch;for(const [word,translation] of l.words){if(uid()!==u||accountEpoch!==epoch)return;const w=getWords().find(x=>norm(x.word)===norm(word)&&norm(x.translation)===norm(translation));if(w){await put('bookmark',w.id,{...wordFor(w),collection:l.title});}else{await put('custom_word','lesson:'+norm(word).slice(0,175),{word,translation,collection:l.title,example:''});}}if(uid()===u&&accountEpoch===epoch){btn.textContent='✓ Лексика сохранена';renderCollection();}});
 }
 function collectionRows(){return items.filter(x=>x.kind==='bookmark'||x.kind==='custom_word').map(x=>({...x,...x.data,kind:x.kind,item_key:x.item_key}));}
 const collectionName=x=>String(x.collection||'Без коллекции');
 const activeTrainer=()=>Boolean(trainer&&!trainer.finished&&trainer.queue[trainer.index]);
 const candidatesFor=(rows,byMeaning=false)=>[...new Map(rows.filter(x=>norm(x.word)&&norm(x.translation)).map(x=>[byMeaning?JSON.stringify([norm(x.word),norm(x.translation)]):norm(x.word),x])).values()];
 function startTrainer(rows,mode,label='',byMeaning=false,practiceOnly=false){
  if(!uid()||busy||activeTrainer()||!['ru-en','en-ru'].includes(mode))return false;
  const pool=candidatesFor(rows,byMeaning);if(!pool.length)return false;
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  trainer={mode,queue:pool.slice(0,10),index:0,correct:0,revealed:false,answer:'',label,history:[],forgot:false,finished:false,practiceOnly};renderTrainer(true);return true;
 }
 function renderCollection(){
  const h=$('ultimateCollection'),u=uid();if(!h||!u)return;
  if(collectionState?.u!==u||!h.querySelector('#ultimateAddWord')){
   const state=collectionState={u,pending:false,limit:40,rows:[]};const d=readDraft(h,u,'collection',{word:'',translation:'',collection:'',example:'',draftId:''});
   h.innerHTML='<div class="eyebrow">MY COLLECTIONS · CLOUD</div><h2>Личный словарь</h2><p class="rpg-note" id="ultimateCollectionSync"></p><form id="ultimateAddWord" class="ultimate-form"><input name="word" placeholder="English word / phrase" aria-label="English word or phrase" required maxlength="180"><input name="translation" placeholder="Русский перевод" aria-label="Русский перевод" required maxlength="500"><input name="collection" placeholder="Коллекция (например, Films)" aria-label="Название коллекции" maxlength="80"><input name="example" placeholder="Пример в контексте (необязательно)" aria-label="Пример в контексте" maxlength="1000"><button type="submit">Добавить карточку</button><button type="button" id="ultimateWordClear">Очистить черновик</button></form><p id="ultimateWordStatus" role="status" class="muted"></p><div class="rpg-controls"><input id="ultimateCollectionSearch" type="search" aria-label="Поиск по личным карточкам" placeholder="Поиск по личным карточкам"><select id="ultimateCollectionFilter" aria-label="Коллекция"></select></div><div class="academy-toolbar"><button type="button" data-collection-mode="ru-en">Повторить RU → EN</button><button type="button" data-collection-mode="en-ru">Повторить EN → RU</button></div><p id="ultimateCollectionPracticeStatus" role="status" class="muted"></p><div id="ultimateCollectionList"></div>';
   const f=$('ultimateAddWord'),status=$('ultimateWordStatus'),fields=['word','translation','collection','example'],inputs=fields.map(k=>f.elements.namedItem(k)),b=f.querySelector('button'),clear=$('ultimateWordClear');
   const current=()=>uid()===u&&collectionState===state,values=()=>Object.fromEntries(fields.map((k,i)=>[k,inputs[i].value]));
   const persist=()=>persistDraft(h,u,'collection',{...values(),draftId:d.draftId});
   inputs.forEach((input,i)=>{input.value=d[fields[i]].slice(0,input.maxLength);input.oninput=()=>{if(!current()||state.pending)return;d.draftId='';status.textContent=persist()?'':'Черновик доступен до закрытия страницы.';state.refresh();};});
   state.refresh=()=>{const ready=loaded&&owner===u;inputs.forEach(input=>input.disabled=state.pending);clear.disabled=state.pending;b.disabled=!ready||state.pending||!inputs[0].value.trim()||!inputs[1].value.trim();$('ultimateCollectionSync').textContent='Закладки из общего словаря, лексика уроков и собственные карточки. '+(ready?'Синхронизировано.':'Ожидается синхронизация.');};
   clear.onclick=()=>{if(!current()||state.pending)return;inputs.forEach(x=>x.value='');d.draftId='';persist();status.textContent='';state.refresh();};
   f.onsubmit=async ev=>{ev.preventDefault();if(!current()||b.disabled||state.pending)return;const raw=values(),word=raw.word.trim(),translation=raw.translation.trim(),collection=raw.collection.trim()||'Мои слова',example=raw.example.trim();if(!word||!translation)return;
    d.draftId=d.draftId||idgen();const id=d.draftId;persist();state.pending=true;state.refresh();status.textContent='Сохраняю…';
    try{await put('custom_word',id,{word,translation,collection,example});if(!current()){const stored=readDraft(h,u,'collection',{...raw,draftId:''});if(stored.draftId===id&&fields.every(k=>stored[k]===raw[k]))persistDraft(h,u,'collection',{word:'',translation:'',collection:'',example:'',draftId:''});return;}
     inputs.forEach(x=>x.value='');d.draftId='';persist();status.textContent='✓ Карточка добавлена';renderCollection();
    }catch(err){if(current())status.textContent='Не удалось сохранить: '+err.message+'. Черновик оставлен.';}
    finally{state.pending=false;if(current())state.refresh();}
   };
   state.updatePractice=()=>{if(!current())return;const count=candidatesFor(state.rows,true).length,ready=loaded&&owner===u;const active=activeTrainer()||busy;
    h.querySelectorAll('[data-collection-mode]').forEach(x=>x.disabled=!ready||!count||active);
    $('ultimateCollectionPracticeStatus').textContent=!ready?'Дождись синхронизации личной коллекции.':active?'Сначала закончи текущую тренировку выше.':count?'До '+Math.min(10,count)+' из '+count+' двуязычных карточек по выбранному фильтру. Собственные карточки не меняют SRS или XP.':'Нет двуязычных карточек для тренировки.';
   };
   const showList=()=>{if(!current())return;const rows=state.rows,visible=rows.slice(0,state.limit),ready=loaded&&owner===u;
    $('ultimateCollectionList').innerHTML='<small class="muted" role="status">Показано '+visible.length+' из '+rows.length+' карточек</small>'+(rows.length?'<div class="ultimate-list">'+visible.map((x,i)=>'<article class="ultimate-row"><div><b>'+text(x.word)+'</b><p>'+text(x.translation||x.definition||'')+'</p>'+(x.example?'<p class="muted">'+text(x.example)+'</p>':'')+'<small>'+text(collectionName(x))+'</small></div><div class="academy-toolbar"><button type="button" data-collection-audio="'+i+'" aria-label="Произнести слово">🔊</button><button type="button" data-collection-delete="'+i+'" '+(!ready?'disabled':'')+'>Удалить</button></div></article>').join('')+'</div>':'<p class="muted">'+(ready?'Нет подходящих карточек. Измени фильтр или добавь слово.':'Личная коллекция ещё не синхронизирована.')+'</p>')+(rows.length>visible.length?'<button type="button" id="ultimateCollectionMore">Ещё карточки</button>':'');
    const list=$('ultimateCollectionList');buttons(list,'[data-collection-audio]',b=>{if(current()&&b.isConnected)speak(visible[Number(b.dataset.collectionAudio)].word);});
    list.querySelectorAll('[data-collection-delete]').forEach(b=>action(b,async()=>{if(!current()||!b.isConnected)return;const x=visible[Number(b.dataset.collectionDelete)];await remove(x.kind,x.item_key);if(current())renderCollection();}));
    const more=$('ultimateCollectionMore');if(more)more.onclick=()=>{if(!current()||!more.isConnected)return;const old=visible.length;state.limit+=40;showList();list.querySelector('[data-collection-audio="'+old+'"]')?.focus();};
    state.updatePractice();
   };
   state.filter=({reset=false}={})=>{if(!current())return;if(reset)state.limit=40;const q=norm($('ultimateCollectionSearch').value),c=$('ultimateCollectionFilter').value;
    state.rows=collectionRows().filter(x=>(!c||collectionName(x)===c)&&norm([x.word,x.translation,x.collection,x.example,x.definition].join(' ')).includes(q)).sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||''))||String(a.word).localeCompare(String(b.word)));
    showList();
   };
   const onFilter=()=>state.filter({reset:true});
   $('ultimateCollectionSearch').oninput=onFilter;$('ultimateCollectionFilter').onchange=onFilter;
   h.querySelectorAll('[data-collection-mode]').forEach(b=>b.onclick=()=>{if(!current()||b.disabled||!loaded||owner!==u)return;const name=$('ultimateCollectionFilter').value||'Моя коллекция',q=$('ultimateCollectionSearch').value.trim(),label=name+(q?' · '+q:'');
    if(startTrainer(state.rows,b.dataset.collectionMode,label,true)){const trainerHost=$('ultimateTrainer');trainerHost?.scrollIntoView?.({behavior:'smooth',block:'start'});$('ultimateAnswer')?.focus({preventScroll:true});}
   });
  }
  const filter=$('ultimateCollectionFilter'),previous=filter.value,counts=new Map();for(const x of collectionRows()){const name=collectionName(x);counts.set(name,(counts.get(name)||0)+1);}
  filter.innerHTML='';const addOption=(value,label)=>{const option=h.ownerDocument.createElement('option');option.value=value;option.textContent=label;filter.append(option);};
  addOption('','Все коллекции ('+collectionRows().length+')');for(const name of [...counts.keys()].sort((a,b)=>a.localeCompare(b)))addOption(name,name+' ('+counts.get(name)+')');if(counts.has(previous))filter.value=previous;
  collectionState.refresh();collectionState.filter();
 }
 function renderTrainer(force=false){
  const h=$('ultimateTrainer');if(!h||!uid())return;collectionState?.updatePractice?.();if(!force&&h.childElementCount)return;
  if(!trainer){h.innerHTML='<div class="eyebrow">ACTIVE RECALL</div><h2>Ввод слов по памяти</h2><p class="rpg-note">До 10 карточек. RU → EN проверяет написание; EN → RU требует сравнить смысл самостоятельно. Только общие словарные карточки используют существующий SRS, личные карточки — самостоятельная практика.</p><div class="rpg-controls"><select id="ultimateDirection"><option value="ru-en">Русский → English</option><option value="en-ru">English → Русский</option></select><select id="ultimateSource"><option value="dictionary">Двуязычный словарь</option><option value="collection">Моя коллекция</option></select></div><button id="ultimateStart" type="button">Начать тренировку</button><p id="ultimateTrainerStatus" role="status" class="muted"></p>';$('ultimateStart').onclick=()=>{const source=$('ultimateSource').value,mode=$('ultimateDirection').value;const rows=source==='collection'?(loaded&&owner===uid()?collectionRows():[]):getWords().map(wordFor);if(!startTrainer(rows,mode,source==='collection'?'Моя коллекция':'Двуязычный словарь',source==='collection'))$('ultimateTrainerStatus').textContent=source==='collection'&&(!loaded||owner!==uid())?'Дождись синхронизации личной коллекции.':'Нет доступных двуязычных карточек.';};return;}
  const t=trainer,w=t.finished?null:t.queue[t.index];
  if(!w){
   const history=t.history,partial=history.length<t.queue.length,hard=history.filter(x=>['again','hard'].includes(x.rating)),ratings={again:'Не вспомнил',hard:'Сложно',good:'Вспомнил',easy:'Легко'};
   h.innerHTML='<div class="eyebrow">ACTIVE RECALL · RESULTS</div><h2>'+(partial?'Тренировка завершена досрочно':'Тренировка завершена')+'</h2><p class="muted">'+text(t.label||'')+'</p><p>'+t.correct+' / '+history.length+' отмечено как верно.</p><p>Проверено '+history.length+' из '+t.queue.length+' · '+hard.length+' сложных.</p><p class="muted">'+(t.practiceOnly?'Это локальный повтор: интервалы SRS не изменены. ':'')+'Самооценка, не экзамен. Результат не меняет XP и CEFR.</p>'+(history.length?'<div class="ultimate-list">'+history.map(x=>'<article class="ultimate-row"><div><b>'+text(x.card.word)+' — '+text(x.card.translation)+'</b><p>Твой ответ: '+text(x.answer||'Не было ответа')+'</p>'+(x.card.example?'<p class="muted">'+text(x.card.example)+'</p>':'')+'<small>'+ratings[x.rating]+'</small></div></article>').join('')+'</div>':'<p class="muted">Ни одна карточка не оценена.</p>')+'<div class="academy-toolbar">'+(hard.length?'<button id="ultimateRetryHard" type="button">Повторить сложные ('+hard.length+')</button>':'')+'<button id="ultimateRestart" type="button">Ещё тренировка</button></div><p class="muted">Итог хранится только до новой тренировки или выхода из аккаунта.</p>';
   const u=uid(),epoch=accountEpoch,current=()=>uid()===u&&accountEpoch===epoch&&trainer===t&&!busy;
   $('ultimateRestart').onclick=()=>{if(current()){trainer=null;renderTrainer(true);}};
   const retry=$('ultimateRetryHard');if(retry)retry.onclick=()=>{if(current()&&retry.isConnected)startTrainer(hard.map(x=>x.card),t.mode,t.label,true,true);};
   return;
  }
  h.innerHTML='<div class="eyebrow">ACTIVE RECALL · '+(t.index+1)+'/'+t.queue.length+'</div><p class="muted">'+text(t.label||'')+(t.practiceOnly?' · Повтор без изменения SRS':'')+'</p><div class="flash-front"><h2>'+text(t.mode==='ru-en'?w.translation:w.word)+'</h2></div><form id="ultimateRecall"><input id="ultimateAnswer" aria-label="Твой ответ" autocomplete="off" placeholder="Введи ответ" maxlength="500" '+(t.revealed?'disabled':'')+'><button type="submit" '+(t.revealed?'disabled':'')+'>Сравнить</button><button type="button" id="ultimateForgot" '+(t.revealed?'disabled':'')+'>Не помню — показать</button></form>'+(t.revealed?'<div class="flash-back"><b>'+text(w.word)+' — '+text(w.translation)+'</b><p>'+text(w.example)+'</p><p>Твой ответ: '+text(t.answer)+'</p><p>'+(t.forgot?'Ответ раскрыт без проверки.':(t.mode==='ru-en'&&norm(t.answer)===norm(w.word))?'✓ Написание совпало.':'Сравни с эталоном. Другие правильные варианты возможны.')+'</p><div class="academy-toolbar"><button data-recall-rate="again" type="button">Не вспомнил</button>'+(!t.forgot?'<button data-recall-rate="hard" type="button">Сложно</button><button data-recall-rate="good" type="button">Вспомнил</button><button data-recall-rate="easy" type="button">Легко</button>':'')+'</div></div>':'')+'<p class="muted" id="ultimateRecallStatus"></p><button type="button" id="ultimateExit">Закончить</button>';
  $('ultimateAnswer').value=t.answer;$('ultimateAnswer').oninput=()=>{if(trainer===t&&!t.revealed)t.answer=$('ultimateAnswer').value;};$('ultimateRecall').onsubmit=ev=>{ev.preventDefault();if(busy||trainer!==t||t.revealed||t.finished)return;t.answer=$('ultimateAnswer').value.trim();if(t.answer){t.revealed=true;renderTrainer(true);}};$('ultimateForgot').onclick=()=>{if(!busy&&trainer===t&&!t.revealed){t.forgot=true;t.revealed=true;renderTrainer(true);}};$('ultimateExit').onclick=()=>{if(!busy&&trainer===t){t.finished=true;renderTrainer(true);}};
  h.querySelectorAll('[data-recall-rate]').forEach(b=>action(b,async()=>{if(busy||trainer!==t||!t.revealed||t.finished||!b.isConnected||t.forgot&&b.dataset.recallRate!=='again')return;busy=true;const u=uid(),epoch=accountEpoch,controls=[...h.querySelectorAll('[data-recall-rate],#ultimateExit')];controls.forEach(x=>x.disabled=true);$('ultimateRecallStatus').textContent='Сохраняю…';try{const rating=b.dataset.recallRate;if(!t.practiceOnly&&w.kind!=='custom_word'&&w.id!=null&&getWords().some(x=>x.id===w.id)){if(!await review(w.id,rating,null))throw Error('Повторение не сохранено.');}if(uid()!==u||trainer!==t||accountEpoch!==epoch)return;t.history.push({card:w,answer:t.answer,rating});if(rating==='good'||rating==='easy')t.correct++;t.index++;t.revealed=false;t.forgot=false;t.answer='';renderTrainer(true);}finally{if(accountEpoch===epoch){busy=false;controls.forEach(x=>x.disabled=false);collectionState?.updatePractice?.();}}},$('ultimateRecallStatus')));
 }
 function renderGrammar(){
  const h=$('ultimateGrammar');if(!h)return;h.innerHTML='<div class="eyebrow">GRAMMAR REFERENCE</div><h2>Грамматический справочник</h2><p class="muted">Поиск по правилам кампании. Теория доступна даже в закрытых регионах; проверки сохраняют свои ограничения.</p><div class="rpg-controls"><input id="ultimateGrammarSearch" type="search" placeholder="Например: conditionals, passive, артикли"></div><div id="ultimateGrammarList"></div>';
  const filter=()=>{const q=norm($('ultimateGrammarSearch').value);const rows=getLessons().filter(l=>l.skill.includes('Grammar')||l.boss||l.skill.includes('Writing')).filter(l=>norm([l.title,l.rule,l.level,l.challenge].join(' ')).includes(q));$('ultimateGrammarList').innerHTML=rows.map((l,i)=>'<details class="ultimate-detail"><summary>'+text(l.title)+' · '+text(l.level)+'</summary><p>'+text(l.rule)+'</p><p class="muted">'+text(l.example)+'</p><button data-grammar-open="'+i+'" type="button">Открыть урок →</button></details>').join('')||'<p class="muted">Нет совпадений.</p>';buttons($('ultimateGrammarList'),'[data-grammar-open]',b=>goLesson(rows[Number(b.dataset.grammarOpen)].id));};$('ultimateGrammarSearch').oninput=filter;filter();
 }
 const books=[
 {id:'holmes',title:'The Adventures of Sherlock Holmes',author:'Arthur Conan Doyle',level:'B2–C1 · ориентир',genre:'Mystery',url:'https://www.gutenberg.org/ebooks/1661',task:'Что известно о загадке? Какие наблюдения Холмса являются фактами, а какие выводами?'},
 {id:'alice',title:"Alice's Adventures in Wonderland",author:'Lewis Carroll',level:'B2–C1 · ориентир',genre:'Fantasy',url:'https://www.gutenberg.org/ebooks/11',task:'Какие события нарушают обычную логику? Как Алиса реагирует на них?'},
 {id:'treasure',title:'Treasure Island',author:'Robert Louis Stevenson',level:'B2–C1 · ориентир',genre:'Adventure',url:'https://www.gutenberg.org/ebooks/120',task:'Перескажи события, объясни мотивы персонажей и выпиши пять выражений.'}
 ];
 function renderLibrary(){
  const h=$('ultimateLibrary');if(!h)return;h.innerHTML='<div class="eyebrow">READING LIBRARY</div><h2>Библиотека приключений</h2><p class="rpg-note">Начинай с авторских учебных текстов выше, затем переходи к оригиналам. Ссылки открывают легальные источники; доступность зависит от страны. Уровни — ориентировочные, книги не адаптированы.</p>'+books.map((b,i)=>{const saved=key('reading',b.id)?.data||{};return '<article class="ultimate-row ultimate-book"><div><small>'+text(b.genre)+' · '+text(b.level)+'</small><h3>'+text(b.title)+'</h3><p>'+text(b.author)+'</p><p>'+text(b.task)+'</p><a target="_blank" rel="noopener noreferrer" href="'+b.url+'">Читать в Project Gutenberg ↗</a></div><div><label>Глава / страница / позиция<input id="bookPosition'+i+'" maxlength="100" value="'+text(saved.position||'')+'"></label><button type="button" data-book-save="'+i+'" '+(!loaded?'disabled':'')+'>Сохранить позицию</button><small id="bookStatus'+i+'" role="status"></small></div></article>';}).join('');
  h.querySelectorAll('[data-book-save]').forEach(b=>{const i=Number(b.dataset.bookSave);action(b,()=>put('reading',books[i].id,{position:$('bookPosition'+i).value.trim()}),$('bookStatus'+i));});
 }
 // Practice forms are scoped to the current account and survive same-account cloud refreshes.
 function readDraft(h,u,kind,defaults){
  try{const parsed=JSON.parse(h.ownerDocument.defaultView.localStorage.getItem('rpg-ultimate:'+u+':'+kind)||'{}');
   return {...defaults,...Object.fromEntries(Object.entries(defaults).filter(([k,v])=>typeof parsed[k]===typeof v).map(([k])=>[k,parsed[k]]))};
  }catch{return {...defaults};}
 }
 function persistDraft(h,u,kind,values){try{h.ownerDocument.defaultView.localStorage.setItem('rpg-ultimate:'+u+':'+kind,JSON.stringify(values));return true;}catch{return false;}}
 function markSavedDraft(h,u,kind,values,snapshot){const stored=readDraft(h,u,kind,{...values,saved:''});if(Object.entries(values).every(([k,v])=>stored[k]===v))persistDraft(h,u,kind,{...stored,saved:snapshot});}
 function renderMedia(){
  const h=$('ultimateMedia'),u=uid();if(!h||!u)return;
  if(mediaState?.u===u&&h.querySelector('#mediaAttempt'))return;
  const d=readDraft(h,u,'media',{title:'',attempt:'',reference:'',saved:''});
  const state=mediaState={u,pending:false,result:null,retry:null};
  h.innerHTML='<div class="eyebrow">REAL ENGLISH · MEDIA LAB</div><h2>Музыка, фильмы и живые голоса</h2><p class="rpg-note">Открой свой легальный источник или <a target="_blank" rel="noopener noreferrer" href="https://learningenglish.voanews.com/p/5644.html">VOA Learning English: видеокурс</a>. Прослушай 30–60 секунд без текста, запиши услышанное. Затем вставь эталон, к которому у тебя есть доступ. Сайт не загружает защищённые песни и фильмы. Черновик хранится на этом устройстве.</p><div class="ultimate-form"><input id="mediaTitle" aria-label="Название источника и таймкод" maxlength="160" placeholder="Название / эпизод / таймкод"><textarea id="mediaAttempt" aria-label="Что ты услышал" maxlength="6000" placeholder="Что ты услышал? [?] для пропусков"></textarea><details><summary>Эталон — открыть после первой попытки</summary><textarea id="mediaReference" aria-label="Эталонный текст" maxlength="6000" placeholder="Вставь оригинал короткого фрагмента"></textarea></details><button id="mediaCompare" type="button">Сравнить попытку</button><div id="mediaResult" class="studio-result"></div><button id="mediaSave" type="button" disabled>Сохранить разбор в журнале</button><button id="mediaClear" type="button">Очистить локальный черновик</button><p id="mediaStatus" class="muted" role="status"></p></div>';
  const current=()=>uid()===u&&mediaState===state, title=$('mediaTitle'),attempt=$('mediaAttempt'),reference=$('mediaReference'),compare=$('mediaCompare'),save=$('mediaSave'),status=$('mediaStatus'),output=$('mediaResult'),clear=$('mediaClear');
  title.value=d.title.slice(0,160);attempt.value=d.attempt.slice(0,6000);reference.value=d.reference.slice(0,6000);
  const values=()=>({title:title.value.trim(),attempt:attempt.value.trim(),reference:reference.value.trim()});
  const fingerprint=()=>JSON.stringify(values());
  const persist=()=>persistDraft(h,u,'media',{...values(),saved:d.saved});
  const referencePanel=reference.closest('details');
  const refresh=()=>{const retrying=!!state.retry?.active;title.disabled=attempt.disabled=reference.disabled=compare.disabled=state.pending||retrying;clear.disabled=state.pending;save.disabled=state.pending||retrying||!state.result||d.saved===fingerprint();};
  const resetRetry=()=>{if(state.retry){state.retry.close();state.retry=null;}if(referencePanel)referencePanel.hidden=false;};
  const invalidate=()=>{if(!current()||state.pending)return;resetRetry();state.result=null;output.innerHTML='';status.textContent=persist()?'':'Черновик доступен до закрытия страницы.';refresh();};
  title.oninput=attempt.oninput=reference.oninput=invalidate;
  clear.onclick=()=>{if(!current()||state.pending)return;title.value=attempt.value=reference.value=d.saved='';invalidate();};
  const doCompare=()=>{const v=values();if(!v.attempt||!v.reference){status.textContent='Нужны попытка и эталон.';return;}if(!wordsOf(v.reference).length){status.textContent='В эталоне должны быть английские слова.';return;}if(v.attempt.length>6000||v.reference.length>6000||v.attempt.split(/\s+/).length>300||v.reference.split(/\s+/).length>300||wordsOf(v.attempt).length>300||wordsOf(v.reference).length>300){status.textContent='Используй фрагмент до 300 слов и 6000 символов.';return;}
   resetRetry();state.result=align(v.reference,v.attempt);state.checked=fingerprint();const counts=state.result.counts,focus=(state.result.focus||[]).slice(0,2);
   output.innerHTML='<div data-media-overview><b>Совпадение слов: '+state.result.score+'%</b>'+(counts?'<p class="muted">Пропущено: '+counts.missing+' · Заменено: '+counts.replaced+' · Лишние: '+counts.extra+'</p>':'')+'<p>'+state.result.parts.map(x=>'<span class="studio-chip '+x.kind+'">'+text(x.text)+'</span>').join('')+'</p>'+(focus.length?'<h3>'+(focus.length===1?'Самый сложный фрагмент':'Два самых сложных фрагмента')+'</h3><p class="muted">Предложения и строки отсортированы по числу расхождений. Повтори сначала самые трудные фрагменты, используя свой оригинальный источник.</p><div class="academy-toolbar">'+focus.map((item,i)=>'<button type="button" data-media-focus="'+i+'" style="min-height:44px">Фрагмент №'+(item.index+1)+' · '+item.total+' расх.</button>').join('')+'</div>':'')+'<p class="muted">Это сравнение текста, не оценка произношения или CEFR.</p></div><div data-media-retry hidden></div>';
   const overview=output.querySelector('[data-media-overview]'),retryHost=output.querySelector('[data-media-retry]');
   const focusButtons=[...overview.querySelectorAll('[data-media-focus]')];
   if(focus.length){state.retry=mountDictationRetry(retryHost,{externalSource:true,isCurrent:()=>current()&&!state.pending&&state.checked===fingerprint(),onActive:(active,returnFocus,index)=>{overview.hidden=active;if(referencePanel)referencePanel.hidden=active;refresh();if(!active&&returnFocus)focusButtons[focus.findIndex(item=>item.index===index)]?.focus();}});focusButtons.forEach((button,i)=>button.onclick=()=>{if(current()&&!state.pending&&state.checked===fingerprint())state.retry.open(focus[i]);});}
   status.textContent=d.saved===fingerprint()?'✓ Этот разбор уже сохранён.':persist()?'':'Черновик доступен до закрытия страницы.';refresh();
  };
  compare.onclick=()=>{if(current()&&!state.pending)doCompare();};
  save.onclick=async()=>{if(!current()||state.pending||save.disabled||!state.result||state.checked!==fingerprint())return;const v=values(),snapshot=fingerprint(),result=state.result;state.pending=true;refresh();status.textContent='Сохраняю…';
   try{const {error}=await db.from('rpg_learning_records').insert({user_id:u,record_type:'listening',skill:'listening',title:'Media · '+(v.title||'Dictation'),content:v.attempt,correction:result.parts.filter(x=>x.kind!=='good').map(x=>x.text).join(' · '),status:'active',metadata:{kind:'media_dictation',score:result.score,review:'pending',verified:false}});if(error)throw error;
    if(!current()){markSavedDraft(h,u,'media',v,snapshot);return;}d.saved=snapshot;persist();status.textContent='✓ Разбор сохранён. XP не начислены.';
    try{await loadHub();}catch{if(current())status.textContent='✓ Сохранено, но журнал не обновился. Не отправляй запись заново.';}
   }catch(err){if(current())status.textContent='Не удалось сохранить: '+err.message+'. Черновик оставлен.';}
   finally{state.pending=false;if(current())refresh();}
  };
  if(d.saved===fingerprint()&&d.attempt&&d.reference)doCompare();else refresh();
 }
 function titleChoices(){const p=getProfile(),attempts=getAttempts(),passed=new Set(attempts.filter(x=>x.passed).map(x=>x.exam_id));return [{id:'pathfinder',name:'Pathfinder',ok:true,desc:'Стартовый игровой титул'},{id:'veteran',name:'Veteran Explorer',ok:(p?.completed_quests||[]).length>=6,desc:'6 старых миссий'},{id:'scholar',name:'Scholar of the Realms',ok:passed.size>=10,desc:'10 серверных проверок'},{id:'guardian',name:'Guardian Breaker',ok:getLessons().some(l=>l.boss&&passed.has(l.id)),desc:'Первая пройденная контрольная битва'},{id:'world',name:'World Conqueror',ok:getLessons().filter(l=>l.boss).every(l=>passed.has(l.id)),desc:'Все контрольные битвы'}];}
 function renderTitles(){
  const h=$('ultimateTitles');if(!h)return;const choices=titleChoices(),selected=key('title','equipped')?.data?.id||'pathfinder',equipped=choices.find(x=>x.id===selected&&x.ok)||choices[0];
  h.innerHTML='<div class="eyebrow">TITLE COLLECTION</div><h2>'+text(equipped.name)+'</h2><p class="muted">Косметический титул · не подтверждение CEFR. '+choices.filter(x=>x.ok).length+'/'+choices.length+' доступно.</p><div class="ultimate-list">'+choices.map((t,i)=>'<article class="ultimate-row"><div><b>'+text(t.name)+'</b><p>'+text(t.desc)+'</p></div><button data-title-equip="'+i+'" type="button" '+(!t.ok||!loaded||t.id===equipped.id?'disabled':'')+'>'+(t.id===equipped.id?'Выбран':t.ok?'Выбрать':'🔒 Закрыт')+'</button></article>').join('')+'</div>';
  h.querySelectorAll('[data-title-equip]').forEach(b=>action(b,async()=>{const t=choices[Number(b.dataset.titleEquip)];if(!t.ok)return;await put('title','equipped',{id:t.id});renderTitles();}));
 }
 function renderTutor(){
  const h=$('ultimateTutor'),u=uid();if(!h||!u)return;if(tutorState?.u===u&&h.querySelector('#ultimateFeedback'))return;const state=tutorState={u,pending:false};const d=readDraft(h,u,'tutor',{feedback:'',skill:'grammar',saved:''});h.innerHTML='<div class="eyebrow">TUTOR BRIDGE</div><h2>Связь с преподавателем ChatGPT</h2><p class="rpg-note">Без платного API. Сайт собирает учебные результаты в текстовый пакет; ты отправляешь его в чат и сохраняешь полученный разбор вручную. Данные не отправляются автоматически. Черновик разбора хранится на этом устройстве.</p><div class="academy-toolbar"><button id="ultimateExport" type="button">Сформировать пакет</button><button id="ultimateCopy" type="button" disabled>Скопировать</button></div><textarea id="ultimatePacket" readonly placeholder="Здесь появится пакет для проверки"></textarea><form id="ultimateFeedback" class="ultimate-form"><select name="skill"><option value="grammar">Grammar / Writing</option><option value="vocabulary_note">Vocabulary</option><option value="speaking">Speaking</option><option value="listening">Listening</option><option value="reading">Reading</option></select><textarea name="feedback" required maxlength="12000" placeholder="Вставь ответ преподавателя / заметки о проверке"></textarea><button type="submit">Сохранить разбор</button><button id="ultimateTutorClear" type="button">Очистить локальный черновик</button></form><p id="ultimateTutorStatus" class="muted" role="status"></p>';
  $('ultimateExport').onclick=()=>{const p=getProfile(),records=getRecords(),attempts=getAttempts(),packet={language_progress:p?.language_progress,skills:p?.skill_progress,latest_checks:attempts.slice(0,12).map(a=>({lesson:getLessons().find(l=>l.id===a.exam_id)?.title||a.exam_id,score:a.score,total:a.total,wrong_questions:(a.correct_flags||[]).flatMap((ok,i)=>ok===false?[getLessons().find(l=>l.id===a.exam_id)?.questions[i]?.prompt]:[])})),practice:records.filter(r=>r.metadata?.review==='pending').slice(0,8).map(r=>({title:r.title,skill:r.skill,content:String(r.content||'').slice(0,4000)}))};$('ultimatePacket').value='Ты мой преподаватель английского. Проверь важные ошибки, дай естественные варианты, оцени доказательства и предложи одно следующее занятие. Не повышай XP или CEFR без реальных оснований.\n\n'+JSON.stringify(packet,null,2);$('ultimateCopy').disabled=false;};
  action($('ultimateCopy'),async()=>{await navigator.clipboard.writeText($('ultimatePacket').value);},$('ultimateTutorStatus'));
  const f=$('ultimateFeedback'),b=f.querySelector('button'),feedback=f.elements.namedItem('feedback'),skill=f.elements.namedItem('skill'),status=$('ultimateTutorStatus'),clear=$('ultimateTutorClear');
  const current=()=>uid()===u&&tutorState===state,values=()=>({feedback:feedback.value.trim(),skill:skill.value}),fingerprint=()=>JSON.stringify(values());
  feedback.value=d.feedback.slice(0,12000);if([...skill.options].some(o=>o.value===d.skill))skill.value=d.skill;
  const persist=()=>persistDraft(h,u,'tutor',{...values(),saved:d.saved});
  const refresh=()=>{feedback.disabled=skill.disabled=clear.disabled=state.pending;b.disabled=state.pending||!feedback.value.trim()||fingerprint()===d.saved;};
  feedback.oninput=skill.onchange=()=>{if(!current()||state.pending)return;status.textContent=persist()?'':'Черновик доступен до закрытия страницы.';refresh();};
  clear.onclick=()=>{if(!current()||state.pending)return;feedback.value=d.saved='';skill.value='grammar';persist();status.textContent='';refresh();};
  if(d.saved===fingerprint()&&d.feedback)status.textContent='✓ Этот разбор уже сохранён.';refresh();
  f.onsubmit=async ev=>{ev.preventDefault();if(!current()||b.disabled||state.pending)return;const v=values(),snapshot=fingerprint(),type=v.skill;if(!v.feedback||v.feedback.length>12000||!['grammar','vocabulary_note','speaking','listening','reading'].includes(type))return;state.pending=true;refresh();status.textContent='Сохраняю…';
   try{const {error}=await db.from('rpg_learning_records').insert({user_id:u,record_type:type,skill:type==='vocabulary_note'?'vocabulary':type,title:'Tutor feedback · imported',content:v.feedback,status:'active',metadata:{kind:'manual_tutor_feedback',verified:false}});if(error)throw error;if(!current()){markSavedDraft(h,u,'tutor',v,snapshot);return;}d.saved=snapshot;persist();status.textContent='✓ Сохранено как импортированный разбор. XP не начислены.';
    try{await loadHub();}catch{if(current())status.textContent='✓ Сохранено, но журнал не обновился. Не отправляй запись заново.';}
   }catch(err){if(current())status.textContent='Не удалось сохранить: '+err.message+'. Черновик оставлен.';}
   finally{state.pending=false;if(current())refresh();}
  };
 }
 function renderPlan(){
  const h=$('ultimatePlan');if(!h)return;const p=getProfile();if(!p)return;const values=p.skill_progress||{},weak=Object.keys(values).filter(k=>['grammar','vocabulary','speaking','listening','reading'].includes(k)).sort((a,b)=>Number(values[a])-Number(values[b]))[0]||'listening';const rows=[['mastery','10–15 мин','Разобрать ошибки и повторить тему'],[weak,'15–25 мин','Приоритет по последней сохранённой оценке'],['vocabulary','10 мин','5–10 выражений в контексте'],['journal','5 мин','Записать результат и трудности']];
  h.innerHTML='<div class="eyebrow">TODAY’S ROUTE</div><h2>Персональный маршрут</h2><p class="rpg-note">Правила подбора простые: повторение, слабый навык, лексика и рефлексия. Это не AI-диагностика.</p>'+rows.map(([page,time,title],i)=>'<article class="ultimate-row"><div><small>'+time+' · '+text(page)+'</small><b>'+title+'</b></div><button type="button" data-route-page="'+i+'">Открыть →</button></article>').join('');buttons(h,'[data-route-page]',b=>goPage(rows[Number(b.dataset.routePage)][0]));
 }
 function render(){renderCollection();renderTrainer();renderGrammar();renderLibrary();renderMedia();renderTutor();renderTitles();renderPlan();}
 return {reset,load,render,attachCards,attachLesson,renderCollection,renderTitles,renderPlan};
}
