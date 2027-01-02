// Original study examples. A card describes a particular construction, not every use of its headword.
const gerunds=[
 ['admit','признавать','admit making a mistake','She admitted missing the deadline.'],
 ['advise','советовать','advise taking a break','The guide advised booking in advance.'],
 ['appreciate','ценить','appreciate you helping me','I appreciate you explaining the problem.'],
 ['avoid','избегать','avoid wasting time','We avoid driving during rush hour.'],
 ["can't help",'не мочь удержаться',"can't help laughing","I can't help smiling at that story."],
 ['consider','рассматривать возможность','consider moving','They are considering changing jobs.'],
 ['delay','откладывать','delay leaving','We delayed starting the meeting.'],
 ['deny','отрицать','deny taking the money','He denied breaking the window.'],
 ['dislike','не любить','dislike waiting','I dislike standing in long queues.'],
 ['enjoy','получать удовольствие','enjoy reading','She enjoys listening to jazz.'],
 ['escape','избежать','escape being injured','The passengers escaped being hurt.'],
 ['fancy','хотеть, быть не против','fancy going out','Do you fancy watching a film?'],
 ['finish','заканчивать','finish studying','I finished writing the email.'],
 ['imagine','представлять','imagine living abroad','Imagine waking up near the sea.'],
 ['involve','подразумевать','involve dealing with people','This role involves checking deliveries.'],
 ['keep (on)','продолжать','keep practising','Keep asking questions until it is clear.'],
 ['mention','упоминать','mention seeing someone','He mentioned meeting our neighbour.'],
 ['mind','возражать','mind waiting','Would you mind opening the window?'],
 ['miss','скучать по, упускать','miss playing football','She misses spending time with her friends.'],
 ['postpone','откладывать','postpone meeting','They postponed signing the agreement.'],
 ['practise / practice','практиковать','practise speaking','Practise asking polite questions.'],
 ['quit','бросать, прекращать','quit smoking','He quit drinking fizzy drinks every day.'],
 ['recommend','рекомендовать','recommend visiting','I recommend checking the size chart.'],
 ['resent','возмущаться, негодовать','resent being ignored','She resents being interrupted.'],
 ['resist','сопротивляться','resist buying','I could not resist trying the cake.'],
 ['risk','рисковать','risk losing','You risk missing the connection.'],
 ['suggest','предлагать','suggest taking a break','She suggested meeting at the station.'],
 ['tolerate','терпеть','tolerate being treated badly','We cannot tolerate being lied to.'],
 ['understand','понимать, не удивляться','understand him wanting to leave','I understand her needing more time.'],
 ['give up','бросать, прекращать','give up learning','Do not give up practising.'],
 ['put off','откладывать','put off doing something','I keep putting off cleaning my room.'],
 ['carry on','продолжать','carry on working','They carried on talking after dinner.'],
 ['end up','в итоге оказаться, сделать','end up staying home','We ended up taking the next bus.'],
 ['feel like','хотеть, быть в настроении','feel like watching a film','I feel like making soup.'],
 ['look forward to','ждать с нетерпением','look forward to hearing','I look forward to seeing your collection.'],
 ['be used to','быть привыкшим','be used to getting up','She is used to working early.'],
 ['get used to','привыкать','get used to living','We are getting used to cycling everywhere.'],
 ['object to','возражать против','object to paying extra','They objected to changing the rules.'],
 ['insist on','настаивать на','insist on paying','He insisted on carrying the bags.'],
 ['succeed in','преуспевать в','succeed in finding','She succeeded in fixing the printer.'],
 ['think about / of','думать о, рассматривать','think about changing jobs','I am thinking of taking a course.'],
 ['worry about','беспокоиться о','worry about making mistakes','Do not worry about speaking slowly.']
];
const infinitives=[
 ['afford','позволить себе','afford to buy','I cannot afford to replace my laptop yet.'],
 ['agree','соглашаться','agree to help','They agreed to meet at noon.'],
 ['aim','стремиться','aim to improve','We aim to finish on Friday.'],
 ['appear','казаться','appear to be','He appears to know the area.'],
 ['arrange','договариваться','arrange to meet','We arranged to visit the flat.'],
 ['ask','просить','ask to speak','I asked to speak to the manager.'],
 ['attempt','пытаться','attempt to escape','She attempted to solve the puzzle.'],
 ['choose','выбирать','choose to stay','He chose to walk home.'],
 ['claim','утверждать','claim to know','They claim to have seen the object.'],
 ['decide','решать','decide to move','We decided to take the earlier train.'],
 ['demand','требовать','demand to speak','They demanded to see the receipt.'],
 ['deserve','заслуживать','deserve to be happy','You deserve to have a proper rest.'],
 ['expect','ожидать','expect to finish','I expect to hear back tomorrow.'],
 ['fail','не суметь','fail to understand','The team failed to spot the error.'],
 ['happen','случайно, случиться','happen to see','I happened to find the old photo.'],
 ['hesitate','колебаться','hesitate to ask','Do not hesitate to contact us.'],
 ['hope','надеяться','hope to visit','I hope to see the exhibition.'],
 ['learn','учиться','learn to drive','She is learning to cook.'],
 ['manage','суметь','manage to find','We managed to catch the last bus.'],
 ['mean','намереваться','mean to call','I did not mean to interrupt you.'],
 ['need','нуждаться, нужно','need to rest','I need to check my calendar.'],
 ['offer','предлагать','offer to help','He offered to carry the box.'],
 ['plan','планировать','plan to travel','They plan to visit the museum.'],
 ['prepare','готовиться','prepare to leave','We are preparing to open the shop.'],
 ['pretend','притворяться','pretend to be asleep','He pretended to understand the joke.'],
 ['promise','обещать','promise to call','I promised to send an update.'],
 ['refuse','отказываться','refuse to answer','She refused to pay the extra charge.'],
 ['seem','казаться','seem to understand','They seem to agree with the plan.'],
 ['tend','иметь склонность','tend to worry','I tend to speak too quickly.'],
 ['threaten','угрожать','threaten to leave','The customer threatened to cancel the order.'],
 ['volunteer','добровольно предлагать','volunteer to help','Maya volunteered to organise the display.'],
 ['wait','ждать','wait to hear back','We are waiting to enter the hall.'],
 ['want','хотеть','want to improve','I want to learn something new.'],
 ['wish','желать','wish to speak','I wish to discuss the arrangement.'],
 ['would like','хотел бы','would like to ask','I would like to try that jacket.'],
 ['would love','очень хотелось бы','would love to travel','We would love to visit the coast.'],
 ['would prefer','предпочёл бы','would prefer to stay','I would prefer to walk.'],
 ['would hate','очень не хотелось бы','would hate to miss','I would hate to disappoint them.'],
 ['be able','быть в состоянии','be able to help','She will be able to join us.'],
 ['be likely','вероятно','be likely to rain','The train is likely to be late.'],
 ['be about','вот-вот','be about to leave','We are about to start the lesson.']
];
export const verbPatternCards=Object.freeze([
 ...gerunds.map((r,i)=>({id:'g'+(i+1),pattern:'V-ing',head:r[0],meaning:r[1],chunk:r[2],example:r[3]})),
 ...infinitives.map((r,i)=>({id:'i'+(i+1),pattern:'to + V1',head:r[0],meaning:r[1],chunk:r[2],example:r[3]}))
].map(Object.freeze));
const byId=new Map(verbPatternCards.map(c=>[c.id,c]));
export const verbPatternGroups=Object.freeze([
 ...[gerunds,infinitives].flatMap((a,k)=>Array.from({length:Math.ceil(a.length/10)},(_,i)=>Object.freeze({id:(k?'i':'g')+':'+i,title:(k?'Инфинитив':'Герундий')+' · '+(i*10+1)+(i*10+1===Math.min(a.length,(i+1)*10)?'':'–'+Math.min(a.length,(i+1)*10)),cards:Object.freeze(verbPatternCards.filter(c=>c.id.startsWith(k?'i':'g')).slice(i*10,(i+1)*10).map(c=>c.id))}))),
 Object.freeze({id:'mixed',title:'Смешанная практика · 10 карточек'}),
 Object.freeze({id:'review',title:'Только трудные карточки · до 10'})
]);
const key=uid=>'rpg-verb-pattern-cards-v1:'+uid;
export const verbPatternStorageKey=key;
export function normalizePatternRatings(raw){
 return Object.fromEntries(verbPatternCards.filter(c=>raw?.[c.id]==='known'||raw?.[c.id]==='again').map(c=>[c.id,raw[c.id]]));
}
function priority(c,ratings){return ratings[c.id]==='again'?0:ratings[c.id]==='known'?2:1;}
export function selectPatternCards(group,ratings={},random=Math.random){
 const chosen=verbPatternGroups.find(g=>g.id===group);
 if(!chosen)return [];
 if(chosen.cards)return chosen.cards.map(id=>byId.get(id));
 if(group==='review'){
  const difficult=verbPatternCards.filter(c=>ratings[c.id]==='again');
  for(let n=difficult.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[difficult[n],difficult[j]]=[difficult[j],difficult[n]];}
  return difficult.slice(0,10);
 }
 const g=verbPatternCards.filter(c=>c.pattern==='V-ing').sort((a,b)=>priority(a,ratings)-priority(b,ratings)).slice(0,5);
 const i=verbPatternCards.filter(c=>c.pattern==='to + V1').sort((a,b)=>priority(a,ratings)-priority(b,ratings)).slice(0,5);
 const mixed=[...g,...i];for(let n=mixed.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[mixed[n],mixed[j]]=[mixed[j],mixed[n]];}return mixed;
}
export function mountVerbPatternCards(host,{storage=()=>globalThis.localStorage}={}){
 let owner=null,ratings={},pending={},group='g:0',direction='en',queue=[],index=0,shown=false,blocked=false;
 const el=(name)=>host.querySelector('[data-vpc="'+name+'"]');
 const load=()=>{try{return normalizePatternRatings(JSON.parse(storage().getItem(key(owner))));}catch{return {};}};
 const save=()=>{try{const s=storage();let previous={};try{previous=normalizePatternRatings(JSON.parse(s.getItem(key(owner))));}catch{}const merged={...previous,...pending},value=JSON.stringify(merged);s.setItem(key(owner),value);if(s.getItem(key(owner))!==value)return false;ratings=merged;pending={};return true;}catch{return false;}};
 function start(next){group=next;queue=selectPatternCards(group,ratings);index=0;shown=false;render();}
 function render(){
  host.replaceChildren();
  const add=(tag,text,parent=host)=>{const e=host.ownerDocument.createElement(tag);e.textContent=text;parent.append(e);return e;};
  add('h2','Verb Patterns · активное вспоминание');
  add('p','83 основные связки: 42 герундия, 41 инфинитив. Слова учим в конкретной конструкции; у некоторых есть и другие допустимые варианты. Выбирай по 10, затем смешанный раунд.').className='rpg-note';
  if(!owner){add('p','Войди, чтобы сохранять личные отметки на устройстве.');return;}
  const label=add('label','Партия '),select=add('select','',label);select.dataset.vpc='group';
  for(const opt of verbPatternGroups){const option=add('option',opt.title,select);option.value=opt.id;}select.value=group;
  select.onchange=()=>{if(select.isConnected){start(select.value);el('group')?.focus();}};
  const directionLabel=add('label','Направление '),directionSelect=add('select','',directionLabel);directionSelect.dataset.vpc='direction';
  for(const [id,title] of [['en','EN → RU + форма'],['ru','RU → EN + форма']]){const opt=add('option',title,directionSelect);opt.value=id;}directionSelect.value=direction;
  directionSelect.onchange=()=>{if(directionSelect.isConnected&&['en','ru'].includes(directionSelect.value)){direction=directionSelect.value;start(group);el('direction')?.focus();}};
  add('p','Смена направления начинает новую партию. В смешанном раунде форма заранее неизвестна.').className='rpg-note';
  const known=Object.values(ratings).filter(x=>x==='known').length,again=Object.values(ratings).filter(x=>x==='again').length;
  add('p',known+' / 83 вспомнил самостоятельно · '+again+' нужно повторить. Это самоотметки, не языковая оценка и не XP.').dataset.vpc='summary';
  if(blocked){add('p','Хранилище недоступно: отметки останутся только до выхода из аккаунта или перезагрузки.').setAttribute('role','status');}
  const current=queue[index];
  if(!current){add('h3',group==='review'&&queue.length===0?'Нет карточек с отметкой «Нужно повторить».':'Партия завершена.').dataset.vpc='heading';const repeat=add('button','Повторить партию');repeat.type='button';repeat.dataset.vpc='restart';repeat.onclick=()=>{if(repeat.isConnected){start(group);el('heading')?.focus();}};return;}
  add('p',(index+1)+' / '+queue.length).className='eyebrow';
  const heading=add('h3',direction==='ru'?current.meaning:current.head);heading.dataset.vpc='heading';heading.tabIndex=-1;
  add('p',direction==='ru'?'Назови изучаемый английский глагол или выражение и придумай связку с нужной формой. Если придумал другой правильный вариант, сравни конструкцию после открытия.':'Вспомни перевод и нужную форму следующего глагола. Произнеси целую связку вслух.');
  if(!shown){const reveal=add('button','Показать ответ');reveal.type='button';reveal.dataset.vpc='reveal';reveal.onclick=()=>{if(!reveal.isConnected)return;shown=true;render();el('answer')?.focus();};return;}
  const answer=add('p',(direction==='ru'?current.head:current.meaning)+' · '+current.pattern+' · '+current.chunk);answer.dataset.vpc='answer';answer.tabIndex=-1;
  add('p',current.example);
  if(['advise','ask','mean','need','understand','appreciate','wait','would prefer','would hate'].includes(current.head))add('p','У этого слова есть и другие конструкции. Здесь проверяется указанная связка.').className='rpg-note';
  const actions=add('div','');actions.className='academy-toolbar';
  for(const [rating,title] of [['again','Нужно повторить'],['known','Вспомнил сам']]){
   const button=add('button',title,actions);button.type='button';button.dataset.vpc=rating;
   button.onclick=()=>{if(!button.isConnected)return;ratings={...ratings,[current.id]:rating};pending={...pending,[current.id]:rating};blocked=!save();index++;shown=false;render();el('heading')?.focus();};
  }
 }
 return {setAccount(uid){const next=uid||null;if(owner===next)return;owner=next;ratings=owner?load():{};pending={};blocked=false;direction='en';start('g:0');},start};
}
