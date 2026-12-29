// Original connected-text editing practice. This is controlled punctuation/structure
// matching, not free-writing assessment, mastery evidence, or XP.
const exercise=(source,instruction,model,why,alternatives=[])=>({source,instruction,model,why,alternatives});
export const clauseEditingScenarios=[
 {
  id:'station-message',level:'A2',title:'A message from the station',
  situation:'Ты редактируешь сообщение другу. Сохрани факты и слова; исправь именно то, о чём говорится в задании.',
  edits:[
   exercise('Can you meet me at the station.','Исправь знак в конце прямого вопроса.','Can you meet me at the station?','Прямой общий вопрос начинается с can + подлежащее и заканчивается вопросительным знаком.'),
   exercise('When the train arrives I will send you a message.','Раздели начальное придаточное и главную часть.','When the train arrives, I will send you a message.','После придаточного времени, стоящего перед главной частью, ставится запятая: When …, I will … .'),
   exercise('I have a map a ticket and a bottle of water.','Расставь запятые в простом списке.','I have a map, a ticket and a bottle of water.','Запятые разделяют однородные элементы; запятая перед последним and (Oxford comma) тоже допустима.',['I have a map, a ticket, and a bottle of water.']),
   exercise('The café is closed we can wait outside.','Раздели две самостоятельные части точкой; слова не меняй.','The café is closed. We can wait outside.','Обе части имеют подлежащее и сказуемое. Без союза или подходящего знака они образуют run-on sentence; точка разделяет их.'),
   exercise('I will buy a sandwich, and wait near the entrance.','Убери лишнюю запятую между действиями одного подлежащего.','I will buy a sandwich and wait near the entrance.','I will относится одновременно к buy и wait. Между двумя короткими действиями одного подлежащего обычно не нужна запятая.'),
   exercise('My brothers phone is still at home.','Укажи принадлежность телефона одному брату.','My brother’s phone is still at home.','Для существительного в единственном числе добавляем apostrophe + s: brother’s phone.')
  ]
 },
 {
  id:'repair-cafe',level:'B1',title:'An invitation to a repair café',
  situation:'Ты вычитываешь объявление о ремонтной мастерской. Сделай его связным: точка с запятой, двоеточие и союзы выражают разные отношения.',
  edits:[
   exercise('The workshop is free, the tools are shared by everyone.','Сохрани обе самостоятельные части в одном предложении; соедини точкой с запятой.','The workshop is free; the tools are shared by everyone.','Запятая сама по себе не соединяет два полных предложения. Точка с запятой связывает грамматически самостоятельные, близкие по смыслу части.'),
   exercise('You need three things, a broken item, a little patience and time.','Введи список после законченной мысли двоеточием.','You need three things: a broken item, a little patience and time.','Перед двоеточием стоит полная мысль You need three things. Дальше идёт её раскрытие — список.',['You need three things: a broken item, a little patience, and time.']),
   exercise('We have several volunteers but we still need an electrician.','Поставь запятую перед контрастным союзом, соединяющим два полных предложения.','We have several volunteers, but we still need an electrician.','По обе стороны but есть собственное подлежащее и сказуемое. Запятая подчёркивает границу между двумя самостоятельными частями.'),
   exercise('Visitors who bring electrical equipment, must speak to a volunteer first.','Убери запятую, которая отделяет подлежащее от сказуемого; речь только о посетителях с электротехникой.','Visitors who bring electrical equipment must speak to a volunteer first.','Who bring electrical equipment ограничивает группу посетителей. Это defining relative clause; запятые не нужны.'),
   exercise('Our organiser Maya who used to repair radios will be there all day.','Имя Maya уже определяет человека; выдели дополнительную информацию о ней парой запятых.','Our organiser Maya, who used to repair radios, will be there all day.','Who used to repair radios — дополнительный факт о конкретной Maya, поэтому оборот обособляется с обеих сторон.'),
   exercise('Please bring: a lamp, a toy or a small radio.','Сделай простой список непосредственным дополнением глагола bring; не ставь двоеточие между ними.','Please bring a lamp, a toy or a small radio.','В этом предложении список — прямое дополнение bring. Двоеточие между ними разрывает конструкцию.',['Please bring a lamp, a toy, or a small radio.'])
  ]
 },
 {
  id:'gallery-incident',level:'B2',title:'A gallery incident report',
  situation:'Ты вносишь редакторские исправления в служебный отчёт. Следи за границами самостоятельных и зависимых частей и за субъектом оборота.',
  edits:[
   exercise('The east gallery was closed, however, the main hall remained open.','Оставь however и одно предложение; исправь comma splice точкой с запятой.','The east gallery was closed; however, the main hall remained open.','However — связующее наречие, а не сочинительный союз. Между самостоятельными частями нужна точка с запятой или точка; после however здесь ставится запятая.'),
   exercise('The technician found the cause; a loose pipe above the display case.','Введи пояснение (а не самостоятельное предложение) двоеточием.','The technician found the cause: a loose pipe above the display case.','A loose pipe … — именная группа без личного глагола, не самостоятельная часть. Двоеточие раскрывает cause.'),
   exercise('The reports came from Leeds, England, Ghent, Belgium, and Porto, Portugal.','Раздели три пункта сложного списка точками с запятой, не меняя запятые внутри каждого пункта.','The reports came from Leeds, England; Ghent, Belgium; and Porto, Portugal.','Когда элементы списка сами содержат запятые, точки с запятой ясно разделяют пункты: Leeds, England / Ghent, Belgium / Porto, Portugal.'),
   exercise('The east gallery which was renovated last year reopened on Monday.','Галерея уже определена: выдели дополнительный факт о ремонте с двух сторон.','The east gallery, which was renovated last year, reopened on Monday.','Non-defining relative clause даёт дополнительный факт, а не уточняет, какую галерею имеем в виду. Нужна пара запятых.'),
   exercise('Having checked the pipes, the leak was found by the technician.','Исправь dangling participle: начни главную часть с the technician, сохрани оборот и смысл.','Having checked the pipes, the technician found the leak.','Проверял трубы человек, не протечка. В главной части подлежащим должен стать technician; having checked показывает более раннее действие.'),
   exercise('The leak was small, therefore, no paintings were damaged.','Оставь therefore и одно предложение; раздели самостоятельные части точкой с запятой.','The leak was small; therefore, no paintings were damaged.','Therefore обозначает результат, но не может самостоятельно соединять два предложения одной запятой. Точка с запятой перед ним сохраняет грамматическую границу.')
  ]
 },
 {
  id:'library-policy',level:'C1',title:'A library policy memo',
  situation:'Ты редактируешь короткую аналитическую записку. Сохраняй смысл и используй заданный знак, чтобы чётко выразить логические связи.',
  edits:[
   exercise('On weekdays, the rooms fill quickly, at weekends, most of them are empty.','Оставь запятые после обстоятельств; между двумя самостоятельными частями поставь точку с запятой.','On weekdays, the rooms fill quickly; at weekends, most of them are empty.','Запятые отмечают обстоятельства внутри каждой части. Точка с запятой разделяет главные части, не смешивая их внутренние запятые.'),
   exercise('Our main concern is this; the proposal may exclude people without reliable internet access.','Поставь двоеточие после полной первой мысли, чтобы раскрыть this.','Our main concern is this: the proposal may exclude people without reliable internet access.','После законченной вводной мысли двоеточие может вводить объяснение, в том числе целое предложение. В разных стилевых руководствах прописная буква после двоеточия может быть допустима.'),
   exercise('Although the budget is limited; the library can still extend its opening hours.','Исправь границу зависимой части Although … и главного предложения.','Although the budget is limited, the library can still extend its opening hours.','Although делает первую часть зависимой. Точка с запятой соединяет самостоятельные части, а здесь нужна запятая после начального придаточного уступки.'),
   exercise('The revised plan will however require one additional member of staff.','Выдели вставное however с двух сторон.','The revised plan will, however, require one additional member of staff.','Вставное however выражает противопоставление и в этой позиции обособляется двумя запятыми.'),
   exercise('The committee discussed three options: a weekday extension, which would cost more, a Saturday trial, which would require new signage, and a digital service, which could reach remote users.','Сохрани двоеточие и запятые внутри пунктов; раздели три сложных пункта точками с запятой.','The committee discussed three options: a weekday extension, which would cost more; a Saturday trial, which would require new signage; and a digital service, which could reach remote users.','Двоеточие раскрывает three options; точки с запятой разделяют сами варианты, а запятые сохраняют дополнительные relative clauses.'),
   exercise('The branches, that have step-free access, should host the first events.','Речь только о доступных филиалах, не обо всех. Убери обособление ограничительного оборота; that оставь.','The branches that have step-free access should host the first events.','That have step-free access определяет подмножество филиалов. Restrictive relative clause не выделяется запятыми.')
  ]
 },
 {
  id:'rehearsal-report',level:'B1–B2',title:'A rehearsal that nearly went wrong',
  situation:'Ты редактируешь короткий отчёт о репетиции. В каждом предложении сохрани смысл, но проверь субъект причастного оборота, очередность действий и грамматическую границу.',
  edits:[
   exercise('Walking into the rehearsal room, the lights were already on.','Сохрани Walking into… и укажи Nina как человека, который вошёл и увидел свет.','Walking into the rehearsal room, Nina noticed that the lights were already on.','Вошла Nina, не лампы. У начального V-ing оборота должен быть тот же логический субъект, что у главного предложения.'),
   exercise('Having checked by a technician, the keyboard was ready to use.','Клавиатуру проверил мастер до репетиции. Добавь форму пассивного причастного оборота, слова дальше не меняй.','Having been checked by a technician, the keyboard was ready to use.','Having been + V3 — перфектный пассивный оборот: инструмент подвергся проверке раньше, чем был готов к использованию.'),
   exercise('Having finished the first song the band took a short break.','Поставь запятую после начального причастного оборота, не меняя слов.','Having finished the first song, the band took a short break.','Having finished показывает действие, завершённое до перерыва. Запятая отделяет начальный оборот от главной части.'),
   exercise('The guitarist who had forgotten his sheet music, asked for a copy.','Речь только о том гитаристе, который забыл ноты. Убери лишнюю запятую.','The guitarist who had forgotten his sheet music asked for a copy.','Ограничительное who had forgotten… определяет, о каком гитаристе речь. Запятая не должна отделять подлежащее от сказуемого.'),
   exercise('The microphone stopped working, nevertheless, the band continued.','Оставь nevertheless, соедини самостоятельные части точкой с запятой.','The microphone stopped working; nevertheless, the band continued.','Nevertheless — связующее наречие, не сочинительный союз. Между самостоятельными предложениями в этой конструкции нужна точка с запятой.'),
   exercise('The organiser explained the reason for the delay, a missing cable.','После законченного сообщения введи пояснение двоеточием, слова не меняй.','The organiser explained the reason for the delay: a missing cable.','После полной мысли двоеточие вводит поясняющую именную группу; a missing cable раскрывает reason.')
  ]
 },
 {
  id:'museum-object-labels',level:'B1–B2',title:'Labels for a museum display',
  situation:'Ты редактируешь подписи к экспонатам вымышленного музея. Следи за тем, кто выполняет действие, что произошло раньше и какая информация является дополнительной.',
  edits:[
   exercise('Found the old photograph in a drawer, the curator decided to display it.','Куратор сначала нашёл снимок, а затем решил его выставить. Замени Found на активный перфектный причастный оборот.','Having found the old photograph in a drawer, the curator decided to display it.','Having + V3 показывает завершённое более раннее действие. Нашёл снимок куратор — субъект главной части.'),
   exercise('Having stored in a dry room for decades, the painting was still in good condition.','Картину хранили в сухой комнате. Исправь оборот на перфектный пассивный, дальнейшие слова не меняй.','Having been stored in a dry room for decades, the painting was still in good condition.','Картина подверглась действию: having been + V3 показывает предшествующее пассивное действие.'),
   exercise('The visitors standing near the display, asked about its history.','Речь только о посетителях, стоящих рядом. Убери запятую, которая отделяет подлежащее от сказуемого.','The visitors standing near the display asked about its history.','Standing near the display — сокращённый ограничительный оборот (= who were standing near the display). Он уточняет, какие посетители задавали вопросы.'),
   exercise('The silver clock which was donated last spring still works.','Часы уже определены, а пожертвование — дополнительная информация. Обособь придаточное с обеих сторон.','The silver clock, which was donated last spring, still works.','Non-defining relative clause содержит дополнительную информацию и выделяется парными запятыми.'),
   exercise('The label explains two things; the object’s origin and its purpose.','Замени точку с запятой двоеточием, которое вводит поясняющий список.','The label explains two things: the object’s origin and its purpose.','Первая часть — полное предложение, следующие две именные группы раскрывают two things.'),
   exercise('The original owner is unknown, however, the date is recorded.','Оставь however и одно предложение; поставь точку с запятой между самостоятельными частями.','The original owner is unknown; however, the date is recorded.','Обе главные части могут быть отдельными предложениями. However — связующее наречие; одной запятой перед ним недостаточно.')
  ]
 }



];
export function normalizeClauseEdit(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[“”]/g,'"').trim()
  .replace(/\s+/g,' ').replace(/\s*([,;:.!?])\s*/g,'$1');
}
export function checkClauseEditing(scenario,values){
 if(!scenario||!Array.isArray(values)||values.length!==scenario.edits.length||values.some(v=>!String(v??'').trim()))return null;
 return scenario.edits.map((edit,i)=>({
  match:[edit.model,...edit.alternatives].some(answer=>normalizeClauseEdit(answer)===normalizeClauseEdit(values[i])),
  given:String(values[i]).trim(),model:edit.model,alternatives:edit.alternatives,why:edit.why
 }));
}
export function mountClauseEditor(host,{storage=null}={}){
 const doc=host.ownerDocument;
 host.innerHTML='<div class="eyebrow">Grammar · Sentence Editing</div><h2>Редактор предложений: связи и знаки</h2><p class="muted">'+clauseEditingScenarios.length+' связных текстов (A2–C1), по шесть исправлений. Перепиши каждое предложение целиком: сохранены слова и смысл, если в задании не сказано иначе. Сверяемся с конкретными моделями, сохраняя различия между , : ; и точкой; регистр букв и пробелы вокруг знаков не учитываем. Другие естественные формулировки могут быть правильными. Это локальная практика, не оценка свободного письма, не XP.</p><details class="record"><summary>Короткий конспект для тетради</summary><ul><li><b>:</b> — объяснение или список после завершённой мысли: <i>We have one goal: a safer road.</i></li><li><b>;</b> — две самостоятельные, тесно связанные части: <i>It was late; nobody wanted to leave.</i> Также разделяет сложный список, если в пунктах есть запятые.</li><li><b>,</b> — вводная зависимая часть, дополнительная информация, список или граница перед союзом: <i>When it rains, we work inside.</i> Сама запятая не соединяет два независимых предложения без союза.</li><li><b>.</b> — отдельная завершённая мысль. Перед however / therefore между двумя полными частями возможна точка или точка с запятой.</li><li>В participle clause действие должно относиться к подлежащему главной части.</li></ul></details><div class="rpg-controls"><label>Текст <select data-ced-choice></select></label></div><p data-ced-situation class="section-note"></p><p data-ced-draft class="muted" aria-live="polite"></p><div data-ced-fields></div><div class="academy-toolbar"><button type="button" data-ced-check>Проверить весь текст</button><button type="button" data-ced-retry disabled>Повторить несовпадения</button><button type="button" data-ced-reset>Очистить текст</button></div><div data-ced-feedback aria-live="polite"></div>';
 const q=s=>host.querySelector(s),choice=q('[data-ced-choice]'),situation=q('[data-ced-situation]'),body=q('[data-ced-fields]'),feedback=q('[data-ced-feedback]'),retry=q('[data-ced-retry]');
 let fields=[],last=null,owner=null,generation=0,drafts=new Map(),storageOK=true;
 const draftStatus=q('[data-ced-draft]');
 const draftKey=s=>'english-rpg-clause-draft:v1:'+encodeURIComponent(owner)+':'+s.id;
 const signature=s=>JSON.stringify(s.edits.map(e=>[e.source,e.instruction]));
 const checkedSignature=s=>JSON.stringify(s.edits.map(e=>[e.source,e.instruction,e.model,e.alternatives,e.why]));
 const selectionKey=()=>draftKey({id:'@selected'});
 function resumeSelection(){
  if(!owner)return clauseEditingScenarios[0].id;
  try{const id=storage?.getItem(selectionKey());return clauseEditingScenarios.some(s=>s.id===id)?id:clauseEditingScenarios[0].id;}catch{storageOK=false;return clauseEditingScenarios[0].id;}
 }

 function readDraft(s){
  if(!owner)return {values:[],checked:false};
  if(drafts.has(s.id))return drafts.get(s.id);
  let values=[],checked=false;
  try{
   if(!storage)throw Error('Storage unavailable');
   const raw=storage.getItem(draftKey(s));
   if(raw){const data=JSON.parse(raw);if(data.signature===signature(s)&&Array.isArray(data.values)&&data.values.length===s.edits.length&&data.values.every(v=>typeof v==='string'&&v.length<=500)){values=data.values;checked=data.checkedSignature===checkedSignature(s);}}
  }catch{storageOK=false;}
  const draft={values,checked};drafts.set(s.id,draft);return draft;
 }
 function status(){
  const filled=fields.filter(f=>f.value.trim()).length;
  draftStatus.textContent=filled+'/'+fields.length+' заполнено. '+(!owner?'Черновик не сохраняется без входа.':storageOK?'Черновик хранится для этого аккаунта в этом браузере.':'Локальное сохранение недоступно. Скопируй ответы перед выходом.');
 }
 function persist(s,checked=false){
  if(owner){
   const values=fields.map(f=>f.value.slice(0,500));drafts.set(s.id,{values,checked});
   try{
    if(!storage)throw Error('Storage unavailable');
    storage.setItem(draftKey(s),JSON.stringify({signature:signature(s),values,checkedSignature:checked?checkedSignature(s):null}));storageOK=true;
   }catch{storageOK=false;}
  }
  status();
 }
 for(const scenario of clauseEditingScenarios){const option=doc.createElement('option');option.value=scenario.id;option.textContent=scenario.level+' · '+scenario.title;choice.append(option);}
 const current=()=>clauseEditingScenarios.find(s=>s.id===choice.value);
 function invalidate(){last=null;retry.disabled=true;feedback.replaceChildren();}
 function render(){
  const s=current(),token=++generation,restored=readDraft(s);fields=[];body.replaceChildren();invalidate();situation.textContent=s.situation;
  s.edits.forEach((edit,i)=>{
   const card=doc.createElement('div');card.className='record';
   const label=doc.createElement('label');label.className='studio-label';
   label.textContent=(i+1)+'. '+edit.instruction;
   const source=doc.createElement('p');source.className='studio-text';source.textContent=edit.source;
   const input=doc.createElement('textarea');input.className='academy-note';input.rows=2;input.maxLength=500;input.id='clause-edit-answer-'+i;label.htmlFor=input.id;source.id='clause-edit-source-'+i;input.setAttribute('aria-describedby',source.id);input.autocomplete='off';input.spellcheck=false;input.placeholder='Перепиши предложение целиком…';
   input.value=restored.values[i]||'';input.addEventListener('input',()=>{if(token!==generation)return;invalidate();persist(s);});fields.push(input);card.append(label,source,input);body.append(card);
  });
  status();if(restored.checked&&fields.every(f=>f.value.trim()))check(false);
 }
 function check(save=true){
  invalidate();const s=current(),result=checkClauseEditing(s,fields.map(input=>input.value));
  if(!result){feedback.textContent='Исправь все шесть предложений перед проверкой.';fields.find(f=>!f.value.trim())?.focus();return;}
  last=result;const matches=result.filter(r=>r.match).length;retry.disabled=matches===result.length;
  const heading=doc.createElement('h3');heading.textContent=matches+' / '+result.length+' совпадений с моделями';
  const caveat=doc.createElement('p');caveat.className='muted';caveat.textContent='Это сверка заданных исправлений, не автоматическая оценка твоего английского. Содержательно правильный иной вариант может не совпасть.';
  const list=doc.createElement('ol');
  for(const r of result){
   const li=doc.createElement('li'),status=doc.createElement('strong');status.textContent=r.match?'✓ Совпало':'✗ Не совпало';
   const your=doc.createElement('p');your.textContent='Твой вариант: '+r.given;
   const model=doc.createElement('p');model.textContent='Модель: '+r.model+(r.alternatives.length?' Допустимо также: '+r.alternatives.join(' / '):'');
   const why=doc.createElement('p');why.textContent=r.why;li.append(status,your,model,why);list.append(li);
  }
  const whole=doc.createElement('details'),summary=doc.createElement('summary'),text=doc.createElement('p');whole.className='record';summary.textContent='Прочитать весь исправленный текст';text.textContent=s.edits.map(edit=>edit.model).join(' ');whole.append(summary,text);
  feedback.append(heading,caveat,list,whole);if(save)persist(s,true);
 }
 choice.onchange=()=>{if(!current())return;render();if(owner){try{if(!storage)throw Error('Storage unavailable');storage.setItem(selectionKey(),choice.value);}catch{storageOK=false;status();}}};
 q('[data-ced-check]').onclick=()=>check();
 retry.onclick=()=>{
  if(!last)return;
  const first=last.findIndex(r=>!r.match);last.forEach((r,i)=>{if(!r.match)fields[i].value='';});invalidate();persist(current());if(first>=0)fields[first]?.focus();
 };
 q('[data-ced-reset]').onclick=()=>{fields.forEach(f=>f.value='');persist(current());render();fields[0]?.focus();};
 render();
 return {
  setAccount(uid){
   const next=uid?String(uid):null;if(next===owner)return;
   owner=next;drafts=new Map();storageOK=true;choice.value=resumeSelection();render();
  },
  reset(){owner=null;drafts=new Map();storageOK=true;choice.value=clauseEditingScenarios[0].id;render();}
 };
}
