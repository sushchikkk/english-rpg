// Original connected-text practice. No XP, persistence, or CEFR inference.
const practice=(id,level,title,parts,gaps)=>({id,level,title,parts,gaps:gaps.map(([answer,why,alternatives=[]])=>({answer,why,alternatives}))});
export const smallWordContexts=[
 practice('missed-train','A2','A morning at the station',[
  'I left home ',' Friday morning and walked ',' the station. The clerk handed me ',' envelope with my name on it. Inside was a map. ',' map showed the wrong platform. The train was due to leave ',' 9:15, but I waited ',' twenty minutes before asking for help. In the end I went ',' home. I was still looking forward ',' seeing my friends the next day.'
 ],[
  ['on','Конкретный день: on Friday morning.'],['to','Движение к пункту назначения: walk to the station.'],['an','Один новый предмет; envelope начинается с гласного звука.'],['the','Карта уже названа в предыдущем предложении.'],['at','Точное время: at 9:15.'],['for','Продолжительность, а не момент начала: for twenty minutes.'],['Ø','Go home — устойчивое сочетание без to.'],['to','Look forward to + существительное или V-ing.']
 ]),
 practice('repair-room','B1','A neighbourhood repair room',[
  'Our group has been meeting here ',' March. The council offered us a temporary room, and we must return the keys no later than Friday: we have to hand them in ',' Friday. We can keep working ',' then. My neighbour works ',' an electrician and knows how to repair lamps. She is responsible ',' the electrical tools. The volunteers carried a heavy box ',' the room, moving it from the corridor to a table inside. We paid for the spare parts ',' card and made a sign to explain the rules ',' visitors.'
 ],[
  ['since','Март — момент начала продолжающейся ситуации.'],['by','Крайний срок: no later than Friday = by Friday.'],['until','Действие продолжается до указанного момента.',['till']],['as','Профессия или роль: work as an electrician.'],['for','Responsible for — устойчивое управление.'],['into','Движение снаружи внутрь; into подчёркивает пересечение границы.',['in']],['by','Способ оплаты: by card.',['with a']],['to','Explain something to somebody.']
 ]),
 practice('exhibition','B1–B2','The travelling exhibition',[
  'We arrived ',' Rotterdam in the afternoon and met our guide ',' the entrance to the gallery. The building was closed, although the schedule said that it would reopen ',' Monday. We looked ',' a notice on the door to learn what had happened. The curator was worried ',' the humidity inside the rooms. She had been dealing with the problem ',' two days. She told us that some of the paintings had been moved ',' the basement to a dry upstairs room. We offered to help, but she said that we could not enter ',' this area without a staff member.'
 ],[
  ['in','Arrive in + город или страна.'],['at','At the entrance — конкретная точка встречи.',['by','near']],['on','День недели: on Monday.'],['for','Look for — искать. В данном контексте также возможно at, если объявление сразу увидели.',['at']],['about','Worried about — беспокоиться о чём-либо.',['over']],['for','For two days обозначает длительность.'],['from','Исходная точка перемещения: from the basement to…',['out of']],['Ø','Enter в значении «войти в место» обычно переходный глагол: enter this area.']
 ]),
 practice('kitchen-shelf','A1–A2','A kitchen shelf',[
  'Yesterday I bought ',' apple and a loaf of bread. I put ',' apple in a bowl. The bread is ',' the kitchen table, resting on its surface. My sister usually has ',' breakfast at seven. She does not drink coffee; she prefers ',' tea in general. Today we need to buy ',' bottle of milk, but first I have to look ',' the keys I lost. My sister is waiting ',' me outside.'
 ],[
  ['an','Новый предмет и гласный звук: an apple.'],['the','Теперь речь об уже упомянутом яблоке.'],['on','На поверхности стола: on the table.'],['Ø','При обычном названии приёма пищи: have breakfast.'],['Ø','Tea в общем значении — неисчисляемое существительное без артикля.'],['a','Одна новая бутылка: a bottle of milk.'],['for','Look for — искать.'],['for','Wait for somebody — ждать кого-либо.']
 ]),
 practice('city-library','A2–B1','A library visit',[
  'I joined ',' library near my flat last week. It is the only library in our street. At first I did not know how to get there, so I asked a neighbour ',' directions. She told me the library was next ',' the pharmacy. When I arrived, I saw a notice: members can borrow books ',' three weeks. I was interested ',' a book about maps. The librarian showed me two editions: a paperback and a hardback. I chose ',' hardback because I wanted a durable copy. I promised ',' return it on time, and left without borrowing ',' other books.'
 ],[
  ['the','Единственная конкретная библиотека на улице, описанная в следующем предложении.',['a']],['for','Ask somebody for directions — спросить дорогу.'],['to','Next to — рядом с.'],['for','Срок пользования: for three weeks.'],['in','Interested in — интересоваться.'],['the','Одна из двух уже названных книг: the hardback.'],['to','Promise to do something — пообещать что-либо сделать.'],['any','В отрицательном контексте without borrowing any other books.',['Ø']]
 ]),
 practice('first-week','B1–B2','The first week at work',[
  'On my first day, I was introduced ',' my new colleagues. I am still getting used ',' working with the software: at first it felt strange. My manager asked me to concentrate ',' one task at a time. She also explained the difference ',' an urgent request and an important one. I was surprised ',' how supportive everyone was. By Friday I had managed ',' finish my first report. Instead ',' sending it immediately, I decided to check it once more. I felt much more confident ',' my ability to handle the next task.'
 ],[
  ['to','Introduce somebody to somebody — познакомить с кем-то.'],['to','Get used to + V-ing: привыкать к действию. Здесь to — предлог.'],['on','Concentrate on — сосредоточиться на.'],['between','Difference between X and Y — различие между двумя вещами.'],['at','Surprised at — удивлён чем-то; by и about также возможны.',['by','about']],['to','Manage to + инфинитив — суметь сделать.'],['of','Instead of + V-ing — вместо того чтобы.'],['in','Confident in one’s ability — уверенный в своей способности.',['about']]
 ]),
 practice('shared-space','B2–C1','A proposal for a shared space',[
  'Access to ',' public space can influence how people experience a city. The council has proposed a room for study, and residents disagree about how it should be used. Some argue that ',' room should remain open to everyone. Others are concerned ',' noise during evening hours. The proposal is based ',' the assumption that most visitors will need silence. In practice, the demand ',' quiet study may vary by day. We should distinguish ',' people who want to work alone and those who need to meet in groups. Any decision must take these different needs ',' account. A successful policy would respond ',' them without excluding either group.'
 ],[
  ['Ø','Public space в общем неисчисляемом значении употребляется без артикля.',['a']],['the','Речь о конкретной комнате, только что предложенной советом.'],['about','Concerned about — обеспокоенный чем-либо.',['over','by']],['on','Based on — основанный на.'],['for','Demand for — спрос или потребность в чём-либо.'],['between','Distinguish between X and Y — различать два типа.'],['into','Take something into account — принять во внимание.'],['to','Respond to needs — реагировать на потребности.']
  ]),
 practice('market-stall-time','A2–B1','A morning at a market stall',[
  'I wanted to help a friend sell handmade bags. We agreed to meet ',' seven o’clock ',' Saturday. I arrived early and found ',' empty table next to a fruit stall. My friend put the bags on ',' table I had found. We had been waiting ',' customers for almost an hour when the first visitor arrived. She asked ',' the price of a bag, and I explained that each bag was made ',' hand. We stayed at the market ',' noon, when the other stalls began to close.'
 ],[
  ['at','Точное время: at seven o’clock.'],['on','День недели: on Saturday.'],['an','Новый предмет и гласный звук: an empty table.'],['the','Стол уже упомянут и определён придаточным I had found.'],['for','Wait for somebody — ждать кого-либо; for an hour дальше обозначает длительность.'],['about','Ask about the price — спросить о цене.',['for']],['by','Made by hand — сделано вручную.'],['until','До какого момента продолжалось действие: until noon.',['till']]
 ]),
 practice('studio-feedback','B1–B2','Preparing a studio portfolio',[
  'A designer asked me to comment ',' three photographs for a portfolio. I was pleased ',' the overall result, but one photograph seemed different ',' the others. I suggested replacing it ',' a clearer image. She agreed ',' my suggestion, although she was worried that the new photo might not reflect her style. We discussed the advantages ',' keeping the original and eventually decided to rely ',' a small test with two readers. Their comments helped us focus ',' the actual purpose of the portfolio.'
 ],[
  ['on','Comment on something — прокомментировать что-либо.',['upon']],['with','Pleased with the result — довольный результатом.',['about','by','at']],['from','Different from — отличающийся от; в некоторых вариантах английского также to или than.',['to','than']],['with','Replace X with Y — заменить X на Y.'],['with','Agree with a suggestion — согласиться с предложением; agree to тоже возможно как согласие выполнить его.',['to']],['of','Advantages of + V-ing — преимущества действия.',['to']],['on','Rely on — полагаться на.',['upon']],['on','Focus on — сосредотачиваться на.',['upon']]
  ]),
 practice('tailor-measurements','A2–B1','A visit to a tailor',[
  'I went ',' a tailor yesterday because my trousers were too long. The shop was ',' the corner of our street. I brought ',' pair of shoes that I usually wear with the trousers. The tailor asked me to stand ',' front of a mirror. She measured the fabric ',' the knee down to the hem. She said the work would be ready ',' Friday at the latest. I paid ',' cash and thanked her ',' the advice.'
 ],[
  ['to','Go to a place — движение к месту.'],['on','On the corner — на углу улицы.',['at']],['a','A pair of shoes — одна пара обуви.'],['in','In front of — перед чем-либо.'],['from','From the knee down to the hem — от колена до подгиба.'],['by','At the latest указывает крайний срок: by Friday.',['on']],['in','Pay in cash — платить наличными.'],['for','Thank somebody for something — благодарить за что-либо.']
 ]),
 practice('book-review-response','B1–B2','A response to a book review',[
  'I had never heard ',' the author before joining the book club. I was impressed ',' the way she described the characters, although I struggled ',' some of the vocabulary. One reviewer objected ',' the ending because it left several questions unanswered. I disagreed ',' that interpretation and suggested a different explanation. The discussion made me aware ',' several details I had missed. I was grateful ',' the other readers for their comments, and I finally succeeded ',' finishing the book without relying on a translation.'
 ],[
  ['of','Hear of somebody — знать о существовании человека.',['about']],['by','Be impressed by — быть впечатлённым.',['with','at']],['with','Struggle with — испытывать трудности с чем-либо.'],['to','Object to + существительное или V-ing — возражать против.'],['with','Disagree with an interpretation — не соглашаться с трактовкой.'],['of','Be aware of — осознавать, знать о.'],['to','Grateful to somebody for something — благодарен кому-то за что-то.'],['in','Succeed in + V-ing — успешно справиться с действием.']
 ]),
 practice('museum-access','B2–C1','A museum revises its access policy',[
  'The museum will extend its opening hours in accordance ',' the terms of a new funding agreement. The director spoke on behalf ',' the staff at a public meeting. Although admission will remain free, access to the conservation room will be subject ',' prior approval. Visitors will need to book their places ',' advance. The museum has also reviewed the rules with a view ',' making them clearer. It will introduce a trial period in response ',' concerns raised by visitors. Schools are exempt ',' the usual booking charge. At the discretion ',' the duty manager, a guide may also arrange a short additional visit.'
 ],[
  ['with','In accordance with — в соответствии с условиями или правилами.'],
  ['of','On behalf of — от имени кого-либо.'],
  ['to','Subject to approval — зависит от одобрения / требует одобрения.'],
  ['in','In advance — заранее.'],
  ['to','With a view to + V-ing — с целью сделать что-либо; to здесь предлог.'],
  ['to','In response to — в ответ на.'],
  ['from','Exempt from — освобождённый от правила, обязательства или сбора.'],
  ['of','At the discretion of — по усмотрению кого-либо.']
 ]),
 practice('archive-evidence','C1–C2','An archive under review',[
  'An archive has received a document whose authenticity is disputed. The research panel is considering it alongside other records. In light ',' recent discoveries, the chair has postponed publication. The document may be admitted as ',' evidence if its origin can be established. For now, the researchers have refrained ',' drawing firm conclusions. One expert objected on the grounds ',' the handwritten note was added decades later. The conservation team has pointed out that it possesses ',' only surviving original of the note. Under ',' circumstances should that original be removed from its protective case. The team is currently engaged ',' verifying the paper and ink. The report will be corrected in due course, irrespective ',' whether the initial interpretation proves accurate.'
 ],[
  ['of','In light of — с учётом новой информации.'],
  ['Ø','Evidence в данном смысле — неисчисляемое: as evidence, не as an evidence.'],
  ['from','Refrain from + V-ing — воздерживаться от действия.'],
  ['that','On the grounds that + полное предложение — на том основании, что…'],
  ['the','Единственный оригинал: the only surviving original.'],
  ['no','Under no circumstances + инверсия — ни при каких обстоятельствах.'],
  ['in','Engaged in + V-ing — занят выполнением действия.'],
  ['of','Irrespective of whether — независимо от того, подтвердится ли…']
 ]),
 practice('funding-review','C1–C2','A review of a community arts fund',[
  'The committee commissioned a review in anticipation ',' next year’s funding decisions. The remit extended beyond individual projects to the overall fairness of the application process. Insofar ',' small organisations were concerned, the main obstacle was the complexity of the forms. The report attributed the low completion rate ',' the amount of information requested. It cautioned against dispensing ',' all checks, since some were essential for accountability. The panel rejected savings achieved at the expense ',' transparency or safety. For the sake ',' consistency, it recommended using the same assessment criteria for every applicant. The final document drew particular attention ',' cases in which an applicant had not received feedback. It concluded that improvements were long overdue, regardless ',' the size of the fund.'
 ],[
  ['of','In anticipation of — в ожидании будущего события.'],
  ['as','Insofar as … are concerned — в той мере, в какой речь идёт о…'],
  ['to','Attribute X to Y — объяснять X причиной Y.'],
  ['with','Dispense with — отказаться от необходимости чего-либо.'],
  ['of','At the expense of — за счёт, в ущерб чему-либо; экономия не должна вредить прозрачности или безопасности.'],
  ['of','For the sake of — ради чего-либо.'],
  ['to','Draw attention to — обратить внимание на.'],
  ['of','Regardless of — независимо от.']
 ]),
 practice('bank-verification','A2–B1','A message from the bank',[
  'Yesterday I applied ',' a bank account online. The bank sent me ',' email asking for a clearer photograph of my passport. I took the photograph and uploaded it ',' the app. The email said that I should receive a reply ',' Wednesday at the latest. Until then, I need to wait ',' a response before trying again. I am worried ',' the delay because I start my new job next week. I have already spoken ',' the support team, and they asked me not to send the same document again ',' another email.'
 ],[
  ['for','Apply for an account — подать заявку на счёт.'],
  ['an','Первое упоминание одного письма: an email (гласный звук).'],
  ['in','В приложении: in the app. Возможны to (направление загрузки) и through/via (способ).',['to','through','via','using']],
  ['by','At the latest обозначает крайний срок: by Wednesday. Также on Wednesday допустимо как обещание ответа в этот день.',['on']],
  ['for','Wait for a response — ждать ответа.'],
  ['about','Worried about the delay — беспокоиться из-за задержки.',['over','by']],
  ['to','Speak to somebody / speak with somebody — поговорить с кем-то.',['with']],
  ['in','In another email — в другом письме; via another email тоже возможно.',['via','through','by']]
 ]),
 practice('warehouse-handover','B1–B2','A careful warehouse handover',[
  'The morning team is responsible ',' checking incoming deliveries. Yesterday, we noticed a difference ',' the number of boxes listed on the document and the number on the pallet. I informed the supervisor ',' the discrepancy before moving anything. Rather than guessing, we asked the driver ',' confirmation. He suggested that one box might have been sent ',' the wrong address. We could not rule ',' that possibility, but we had no proof. The supervisor advised us to keep a record ',' what we had actually counted, and we handed the case ',' to the afternoon team.'
 ],[
  ['for','Responsible for + V-ing — отвечать за выполнение действия.'],
  ['between','Difference between X and Y — различие между двумя величинами.'],
  ['of','Inform somebody of something — сообщить о чём-либо; about также правильно.',['about']],
  ['for','Ask somebody for confirmation — запросить подтверждение.'],
  ['to','Send something to an address — отправить по адресу.'],
  ['out','Rule out a possibility — исключить возможность.'],
  ['of','A record of what we counted — запись того, что посчитали.'],
  ['over','Hand over to another team — передать дело другой команде.',['on']]
 ])
];
const norm=v=>{const t=String(v??'').trim().toLowerCase().replace(/\s+/g,' ');return ['-','–','—','ø','0'].includes(t)?'ø':t;};
export function checkSmallWordContext(context,values){
 if(!context||!Array.isArray(values)||values.length!==context.gaps.length||values.some(v=>!norm(v)))return null;
 return context.gaps.map((gap,i)=>({match:[gap.answer,...gap.alternatives].map(norm).includes(norm(values[i])),answer:gap.answer,why:gap.why,alternatives:gap.alternatives}));
}
export function mountSmallWordContexts(host,{storage,contexts=smallWordContexts,label='Контекстная практика',instructions='Выбери один связный текст. Впиши пропущенные маленькие слова без вариантов ответа. Если слово не нужно, напиши «-». Проверка сверяет конкретные пропуски с моделями, не оценивает уровень и не начисляет XP.',missingHint='Заполни все пропуски; если слово не нужно, напиши «-».',storagePrefix='english-rpg:small-word-drafts:v1:',maxLength=20,showCues=false}={}){
 const doc=host.ownerDocument, panel=doc.createElement('details');panel.className='record';panel.innerHTML='<summary>'+label+' · '+contexts.length+' историй</summary><p class="muted">'+instructions+'</p><label>История <select data-swc-choice></select></label><div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0"><button type="button" data-swc-next>Следующая новая этого уровня</button><button type="button" data-swc-resume>Продолжить черновик</button></div><p class="muted" data-swc-nav role="status"></p><p class="muted" data-swc-status role="status"></p><div data-swc-text style="line-height:2.6;margin:1em 0;overflow-wrap:anywhere"></div><button type="button" data-swc-check>Проверить текст</button> <button type="button" data-swc-retry disabled>Повторить ошибки</button> <button type="button" data-swc-reset>Очистить ответы</button><div data-swc-feedback aria-live="polite"></div>';host.append(panel);
 const q=s=>panel.querySelector(s),choice=q('[data-swc-choice]'),passage=q('[data-swc-text]'),feedback=q('[data-swc-feedback]'),retry=q('[data-swc-retry]'),status=q('[data-swc-status]'),nav=q('[data-swc-nav]'),next=q('[data-swc-next]'),resume=q('[data-swc-resume]');let fields=[],cues=[],owner=null,generation=0,drafts=new Map(),storageOK=true,last=null,cuesVisible=showCues;
 const cueButton=showCues?doc.createElement('button'):null;
 if(cueButton){cueButton.type='button';cueButton.setAttribute('data-swc-cue-toggle','');nav.before(cueButton);cueButton.onclick=()=>{cuesVisible=!cuesVisible;updateCues();};}
 function updateCues(){
  if(!cueButton)return;
  cueButton.textContent=cuesVisible?'Скрыть подсказки':'Показать подсказки';
  cueButton.setAttribute('aria-pressed',String(cuesVisible));
  const c=current();fields.forEach((input,i)=>{input.setAttribute('aria-label','Пропуск '+(i+1)+(cuesVisible&&c.gaps[i].cue?' · '+c.gaps[i].cue:''));});
  cues.forEach(clue=>{clue.hidden=!cuesVisible;});
 }
 const signature=c=>JSON.stringify([c.parts,c.gaps.map(g=>[g.answer,g.alternatives])]);
 const key=c=>storagePrefix+encodeURIComponent(owner)+':'+c.id;
 const selectionKey=()=>storagePrefix+encodeURIComponent(owner)+':@selected';
 function restoreSelection(){
  if(!owner)return contexts[0].id;
  try{const id=storage?.getItem(selectionKey());return contexts.some(c=>c.id===id)?id:contexts[0].id;}
  catch{storageOK=false;return contexts[0].id;}
 }
 function rememberSelection(){
  if(!owner)return;
  try{if(!storage)throw Error('Storage unavailable');storage.setItem(selectionKey(),choice.value);}
  catch{storageOK=false;showStatus();}
 }
 function load(c){
  if(!owner)return {values:[],checked:false};
  if(drafts.has(c.id))return drafts.get(c.id);
  let draft={values:[],checked:false};
  try{
   if(!storage)throw Error('Storage unavailable');
   const raw=storage.getItem(key(c));
   if(raw!==null){const data=JSON.parse(raw);if(data?.signature===signature(c)&&Array.isArray(data.values)&&data.values.length===c.gaps.length&&data.values.every(v=>typeof v==='string'&&v.length<=maxLength))draft={values:data.values,checked:data.checked===true};else draft.unavailable=true;}
  }catch{storageOK=false;draft.unavailable=true;}
  drafts.set(c.id,draft);return draft;
 }
 function showStatus(){
  status.textContent=fields.filter(f=>f.value.trim()).length+'/'+fields.length+' заполнено. '+(!owner?'Без входа черновики не сохраняются.':storageOK?'Черновик хранится в этом браузере для этого аккаунта.':'Локальное сохранение недоступно. Скопируй ответы перед выходом.');
 }
 function save(c,checked=false){
  if(owner){
   const draft={values:fields.map(f=>f.value.slice(0,maxLength)),checked};
   drafts.set(c.id,draft);
   try{if(!storage)throw Error('Storage unavailable');storage.setItem(key(c),JSON.stringify({signature:signature(c),...draft}));storageOK=true;}catch{storageOK=false;}
  }
  showStatus();refreshNavigation();
 }
 function invalidate(){last=null;retry.disabled=true;feedback.replaceChildren();for(const f of fields){f.removeAttribute('aria-invalid');f.style.outline='';}}
 contexts.forEach(c=>{const o=doc.createElement('option');o.value=c.id;o.textContent=c.level+' · '+c.title;choice.append(o);});
 const current=()=>contexts.find(c=>c.id===choice.value);
 function draftStatus(c){
  if(!owner)return {kind:'unknown',label:'Без входа'};
  const d=load(c);
  if(d.unavailable)return {kind:'unknown',label:'Статус недоступен'};
  const result=d.checked?checkSmallWordContext(c,d.values):null;
  if(result){
   const score=result.filter(r=>r.match).length;
   return {kind:score===result.length?'complete':'retry',label:'Проверено '+score+'/'+result.length};
  }
  return d.values.some(v=>v.trim())?{kind:'draft',label:'Черновик'}:{kind:'new',label:'Не начато'};
 }
 function refreshNavigation(){
  const selected=current(),states=new Map(contexts.map(c=>[c.id,draftStatus(c)]));
  for(const option of choice.options){const c=contexts.find(c=>c.id===option.value);option.textContent=c.level+' · '+c.title+(owner?' · '+states.get(c.id).label:'');}
  const same=contexts.filter(c=>c.level===selected.level),count=kind=>same.filter(c=>states.get(c.id).kind===kind).length;
  const i=contexts.indexOf(selected),others=contexts.slice(i+1).concat(contexts.slice(0,i));
  const nextTarget=others.find(c=>c.level===selected.level&&states.get(c.id).kind==='new');
  const unfinished=others.filter(c=>['draft','retry'].includes(states.get(c.id).kind));
  const resumeTarget=unfinished.find(c=>c.level===selected.level)||unfinished[0];
  next.disabled=!nextTarget;resume.disabled=!resumeTarget;
  next.onclick=()=>{if(nextTarget)openContext(nextTarget.id);};
  resume.onclick=()=>{if(resumeTarget)openContext(resumeTarget.id);};
  nav.textContent=owner?selected.level+' · '+same.length+' историй: новые '+count('new')+', черновики '+count('draft')+', стоит повторить '+count('retry')+', все ответы совпали '+count('complete')+(count('unknown')?', статус недоступен '+count('unknown'):'')+'. Только локальная практика, не XP.':'Войди, чтобы отслеживать черновики и проверенные истории.';
 }
 function openContext(id){choice.value=id;if(!current())return;render();rememberSelection();}
 function render(){
  const c=current(),token=++generation,draft=load(c);fields=[];cues=[];passage.replaceChildren();invalidate();
  c.parts.forEach((part,i)=>{
   passage.append(doc.createTextNode(part));if(i===c.gaps.length)return;
   const input=doc.createElement('input');input.type='text';input.maxLength=maxLength;input.setAttribute('aria-label','Пропуск '+(i+1)+(showCues&&c.gaps[i].cue?' · '+c.gaps[i].cue:''));input.autocomplete='off';input.spellcheck=false;input.setAttribute('enterkeyhint',i===c.gaps.length-1?'done':'next');input.style.cssText='display:inline-block;width:'+(showCues?'12em':'5.2em')+';max-width:100%;margin:0 2px;padding:4px;box-sizing:border-box';input.placeholder=String(i+1);input.value=draft.values[i]||'';input.addEventListener('input',()=>{if(token!==generation)return;invalidate();save(c);});input.addEventListener('keydown',event=>{if(token!==generation||event.key!=='Enter'||event.isComposing)return;event.preventDefault();const target=fields.slice(i+1).find(f=>!f.value.trim())||fields.find(f=>!f.value.trim());if(target){target.focus();return;}if(i<fields.length-1){fields[i+1].focus();return;}check();});fields.push(input);passage.append(input);if(showCues&&c.gaps[i].cue){const clue=doc.createElement('small');clue.className='muted';clue.textContent=' ('+c.gaps[i].cue+')';cues.push(clue);passage.append(clue);}
  });
  updateCues();refreshNavigation();showStatus();if(draft.checked&&fields.every(f=>f.value.trim()))check(false);
 }
 function check(persist=true){
  const c=current(),result=checkSmallWordContext(c,fields.map(input=>input.value));invalidate();
  if(!result){feedback.textContent=missingHint;fields.find(f=>!f.value.trim())?.focus();return;}
  last=result;retry.disabled=result.every(r=>r.match);if(persist)save(c,true);
  const heading=doc.createElement('h3');heading.textContent=result.filter(r=>r.match).length+' / '+result.length+' совпадений с моделями';feedback.append(heading);
  const token=generation,list=doc.createElement('ol');for(const [i,r] of result.entries()){const li=doc.createElement('li');li.textContent=(r.match?'✓ ':'✗ ')+'Твой ответ: '+fields[i].value+' · Модель: '+r.answer+(r.alternatives.length?' / '+r.alternatives.join(' / '):'')+' — '+r.why;if(!r.match){fields[i].setAttribute('aria-invalid','true');fields[i].style.outline='2px solid #e87979';const jump=doc.createElement('button');jump.type='button';jump.textContent='К пропуску '+(i+1);jump.setAttribute('data-swc-jump',String(i));jump.addEventListener('click',()=>{if(token===generation&&last===result)fields[i]?.focus();});li.append(' ',jump);}list.append(li);}feedback.append(list);
  const model=doc.createElement('details'),label=doc.createElement('summary'),text=doc.createElement('p');label.textContent='Прочитать весь текст с ответами';
  text.textContent=c.parts.map((part,i)=>part+(i<c.gaps.length&&norm(c.gaps[i].answer)!=='ø'?c.gaps[i].answer:'')).join('').replace(/\s+([,.!?;:])/g,'$1').replace(/ {2,}/g,' ');
  model.append(label,text);feedback.append(model);
 }
 choice.onchange=()=>{if(current())openContext(choice.value);};q('[data-swc-check]').onclick=()=>check();
 retry.onclick=()=>{if(!last)return;const first=last.findIndex(r=>!r.match);last.forEach((r,i)=>{if(!r.match)fields[i].value='';});invalidate();save(current());fields[first]?.focus();};
 q('[data-swc-reset]').onclick=()=>{fields.forEach(f=>f.value='');invalidate();save(current());fields[0]?.focus();};render();
 function setAccount(next){next=next?String(next):null;if(next===owner)return;owner=next;cuesVisible=showCues;drafts=new Map();storageOK=true;choice.value=restoreSelection();render();panel.open=false;}
 return {setAccount,reset(){owner=null;cuesVisible=showCues;drafts=new Map();storageOK=true;choice.value=contexts[0].id;render();panel.open=false;}};
}
