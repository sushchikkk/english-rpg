// Original, local-only comprehension practice. Browser speech is synthetic.
// Each item checks a specific interpretation; no proficiency, XP or cloud writes.
const scenario=(id,level,title,script,questions)=>({id,level,title,script,questions:questions.map(([question,options,correct,why])=>({question,options,correct,why}))});
export const listeningComprehension=[
 scenario('borrowed-bike','A1–A2','A borrowed bicycle',
  "Hi, it's Rosa. I've left the bicycle outside the library, not outside the supermarket. The front light doesn't work, so please bring your own if you're coming after sunset. I need the bike back on Sunday morning. If I'm out, leave it with my neighbour, Paul. He lives at number twenty-six.",
  [
   ['Where is the bicycle?',['Outside the supermarket','Outside the library','At Paul’s house'],1,'Роза исправляет место: not outside the supermarket, а outside the library.'],
   ['What should you bring after sunset?',['A lock','A helmet','A light'],2,'Передний фонарь не работает.'],
   ['When does Rosa need it back?',['Sunday morning','Saturday evening','Monday afternoon'],0,'Она прямо называет Sunday morning.'],
   ['What should you do if Rosa is out?',['Wait outside','Leave it with Paul','Bring it to the supermarket'],1,'Paul — сосед, которому можно передать велосипед.']
  ]),
 scenario('market-order','A2–B1','A change at the market',
  "I went to collect our fruit order this morning, but the woman at the stall said the pears hadn't arrived yet. She could offer us apples instead, but we already had some at home. In the end, I took the oranges and asked her to keep the pears until tomorrow. She said she'd call before lunch, so there's no point going back until we've heard from her.",
  [
   ['What was unavailable?',['Oranges','Apples','Pears'],2,'Pears hadn’t arrived yet — груши ещё не привезли.'],
   ['Why did the speaker turn down the apples?',['There were already apples at home','They were too expensive','The stall had run out'],0,'The speaker says we already had some at home.'],
   ['What did the speaker actually collect?',['Pears','Oranges','Nothing'],1,'In the end I took the oranges.'],
   ['What should happen before returning?',['The speaker must pay','The market must close','The seller should call'],2,'Until we’ve heard from her: сначала дождаться звонка.']
  ]),
 scenario('record-collection','B1','A record collection',
  "I wasn't expecting to buy anything when I went to the record fair. I was there to help my friend carry some boxes. But one of the sellers had a collection of albums by musicians I'd never heard of, and instead of recommending the most expensive one, he played me two tracks from a cheap record. I ended up taking that record home. My friend bought nothing, although we'd originally gone for her.",
  [
   ['Why did the speaker originally attend?',['To help a friend','To sell an album','To hear a favourite band'],0,'Первоначальная цель — помочь подруге с коробками, а не покупка.'],
   ['What surprised the speaker about the seller?',['He refused to play music','He recommended an inexpensive record','He knew the speaker’s favourite band'],1,'Он не пытался продать самый дорогой альбом.'],
   ['Who actually bought something?',['Both friends','Neither friend','The speaker only'],2,'My friend bought nothing; the speaker took the record home.'],
   ['What is the main idea?',['An unplanned visit led to an unexpected discovery','The fair was too expensive','The friends could not find the fair'],0,'Unexpected discovery, rather than the original plan, drives the story.']
  ]),
 scenario('repair-shift','B1–B2','The workshop rota',
  "We had promised to finish repairing the donated chairs by Friday, but two of our volunteers became ill. I suggested cancelling the Saturday event, whereas Mira proposed opening only the smaller room. That meant we could finish ten chairs rather than twenty and leave the rest for next week. No one was thrilled about reducing the number of seats, but we agreed it was better than asking our remaining volunteers to work through the night.",
  [
   ['Why did the original plan become difficult?',['Two volunteers became ill','The chairs were stolen','The room was unavailable'],0,'Двое волонтёров заболели.'],
   ['What did Mira suggest?',['Keeping both rooms open','Opening only the smaller room','Moving the event to Sunday'],1,'Whereas противопоставляет два предложения: Mira предложила открыть только маленькую комнату.'],
   ['How many chairs were they aiming to finish?',['Twenty','None','Ten'],2,'Ten rather than twenty.'],
   ['Why did the group accept the compromise?',['They considered it ideal','They wanted to avoid overworking the volunteers','They had no chairs left'],1,'Оставшиеся волонтёры не должны работать всю ночь.']
  ]),
 scenario('delivery-window','B2','A more convenient delivery',
  "The company advertised its new delivery system as more convenient because customers would no longer have to choose a particular time. What the announcement failed to mention was that someone would still need to be at home during a much wider window. For people working from home, that might not be a problem. For those who work shifts, however, the loss of a fixed time could make the service considerably less convenient. The improvement, in other words, depends on whose situation we are considering.",
  [
   ['What was the advertised advantage?',['Lower prices','No need to choose a precise delivery time','Free weekend deliveries'],1,'The advertised advantage: не надо выбирать определённое время.'],
   ['What remained necessary?',['Collecting the parcel in person','Paying a new fee','Being at home during a wider window'],2,'Someone would still need to be at home, причём дольше.'],
   ['Who might find the change inconvenient?',['People working shifts','People working from home','The delivery driver only'],0,'Говорящий противопоставляет shift workers тем, кто работает дома.'],
   ['What is the speaker’s conclusion?',['The change is good for everyone','The change is equally bad for everyone','Convenience depends on the customer’s circumstances'],2,'Это не универсальная оценка: зависит от обстоятельств.']
  ]),
 scenario('gallery-report','C1','A misleading success',
  "The gallery's director welcomed the survey as proof that the new exhibition had appealed to a wider audience. The results were indeed encouraging: visitors described the displays as accessible and the explanations as unusually clear. Yet the survey had been sent exclusively to people who had purchased annual passes. Its findings tell us something about the experience of people already committed to the gallery, but very little about whether the exhibition succeeded in attracting those who normally stayed away. A broader conclusion would require rather different evidence.",
  [
   ['What did the director infer?',['The exhibition reached a wider audience','The annual passes were too cheap','The displays were difficult to understand'],0,'Director welcomed the survey as proof of wider appeal — это именно его вывод.'],
   ['Who actually received the survey?',['All local residents','People who bought annual passes','Only first-time visitors'],1,'Exclusively to people who purchased annual passes.'],
   ['What limitation does the speaker identify?',['The wording of the questionnaire was incomprehensible','The survey had no positive answers','It does not establish whether outsiders were attracted'],2,'Данные относятся к уже вовлечённым посетителям.'],
   ['What is the speaker’s attitude towards the results?',['They are useless','They are useful within a narrower scope','They establish the director’s claim beyond doubt'],1,'Они информативны, но не доказывают расширение аудитории.']
 ]),
 scenario('front-desk','A0–A1','At the front desk',
  "Good morning. Welcome to Oak House. Breakfast is in the small room on the left. It starts at seven. Your room is number twelve, on the second floor. Here is your key. The lift is next to the stairs.",
  [
   ['Where is breakfast?',['In the room on the left','In room twelve','Next to the lift'],0,'Breakfast is in the small room on the left — завтрак в комнате слева.'],
   ['When does breakfast start?',['At twelve','At seven','At two'],1,'It starts at seven: семь часов.'],
   ['What is the room number?',['Two','Seven','Twelve'],2,'Your room is number twelve — номер комнаты двенадцать.'],
   ['Where is the lift?',['Next to the stairs','Outside the building','In the breakfast room'],0,'The lift is next to the stairs — лифт рядом с лестницей.']
  ]),
 scenario('late-train','A2','A station announcement',
  "Attention, passengers travelling to Westbridge. The six fifteen service will now leave from platform four, not platform two. It is running ten minutes late. Passengers for the airport should remain on platform two, as their train is on time. If you have a ticket to Westbridge, you do not need to buy another one.",
  [
   ['Which train changes platform?',['The airport service','The Westbridge service','Both services'],1,'Westbridge — направление поезда, для которого объявили смену платформы.'],
   ['Where should Westbridge passengers go?',['Platform four','Platform two','The ticket office'],0,'Platform four, not platform two.'],
   ['When is the delayed train expected to leave?',['Six fifteen','Six ten','Six twenty-five'],2,'Six fifteen плюс десять минут задержки — 6:25.'],
   ['What should a Westbridge ticket holder do?',['Buy a new ticket','Keep the existing ticket','Wait for the airport train'],1,'You do not need to buy another one: прежний билет действует.']
  ]),
 scenario('shift-swap','B1','A change of shift',
  "Hi, this is Nia from the café. I know you're covering the closing shift on Thursday, but I'm trying to arrange a swap. I can finish at ten on Thursday if you could start at eight on Friday instead. Don't change anything in the rota yet, though. Sam has to approve the swap first. If he can't, we'll both keep our original shifts. Could you let me know by tomorrow lunchtime?",
  [
   ['What does Nia want to arrange?',['An extra paid holiday','A change of workplace','A swap of shifts'],2,'Arrange a swap — договориться об обмене сменами.'],
   ['When would Nia finish under the proposed arrangement?',['Thursday at ten','Friday at eight','Friday at ten'],0,'I can finish at ten on Thursday.'],
   ['What must happen before the rota changes?',['The café must close','Sam must approve the swap','Both workers must arrive early'],1,'Sam has to approve the swap first.'],
   ['What should the listener do by tomorrow lunchtime?',['Change the rota','Find a different employer','Tell Nia whether the proposed swap works'],2,'Could you let me know by tomorrow lunchtime? Ниа просит ответить, а не самостоятельно менять расписание.']
  ]),
 scenario('repair-estimate','B1–B2','The repair estimate',
  "When you brought the headphones in, we suspected the charging socket was broken. After testing them, we found the socket is fine; the battery is the problem. A replacement battery costs thirty-five euros including labour, but we would have to order it. You can try cleaning the contacts at home, although that won't fix a worn-out battery. We won't order anything without your approval. If you'd rather not proceed, the diagnostic check is free this week.",
  [
   ['What did the repair shop initially suspect?',['A broken charging socket','A worn-out battery','Dirty contacts'],0,'Initially suspected — изначально предполагали, что проблема в разъёме.'],
   ['What did the test reveal?',['Both components are broken','The charging socket is fine but the battery is faulty','The headphones cannot be repaired'],1,'After testing: socket is fine; battery is the problem.'],
   ['What does the thirty-five-euro estimate include?',['The diagnostic check only','A new pair of headphones','The battery and labour'],2,'Including labour — в цену входит работа.'],
   ['What will the shop do without approval?',['Not order the battery','Automatically replace it','Charge the full repair cost'],0,'We won’t order anything without your approval — сначала требуется согласие.']
  ]),
 scenario('community-podcast','C1','A change in the figures',
  "A local radio report described the community centre's weekend clubs as considerably more popular this year. Apparently, registrations rose by forty percent. That figure is accurate, but it doesn't quite mean what the report implies. Last year, members could register once for the whole season; this year they have to register for each session separately. The centre hasn't counted unique participants under the new system yet. It is perfectly plausible that more people are taking part, but we cannot establish that from the registration figures alone. What we can say is that the centre is processing substantially more registrations.",
  [
   ['Why does the speaker question the radio report?',['It wrongly identified the community centre','It used a correct figure to support an unproven conclusion','It made up the forty percent rise'],1,'Цифра верна, но вывод о числе участников не следует из неё автоматически.'],
   ['What changed this year?',['The number of clubs was halved','Members stopped registering','Participants register for individual sessions'],2,'Each session separately, вместо одной регистрации на весь сезон.'],
   ['What would be needed to assess participation more directly?',['A count of unique participants','The number of registration forms printed','The number of radio reports'],0,'Центр ещё не посчитал отдельных участников, не повторные регистрации.'],
   ['What conclusion is supported by the evidence?',['Fewer people certainly attend','The centre handles more registrations','The clubs are definitely more popular'],1,'Последнее предложение ограничивает вывод числом обработанных регистраций.']
  ]),
 scenario('museum-panel','C2+','A disputed restoration',
  "The museum's restoration proposal has been criticised on the grounds that it would erase the work's history. I have some sympathy with that objection, but it risks conflating two rather different things: alterations genuinely made during the artist's lifetime and damage subsequently caused by poor storage. Neither category, incidentally, tells us on its own whether an intervention is justified. Even a later repair may carry historical significance if it shaped how the public came to understand the object. My concern is therefore not with restoration as such, but with the assumption that returning the work to an apparently original condition is a neutral act. It is itself an interpretation. A defensible proposal would establish which layers carry significance and make any irreversible decisions explicit, rather than present the result as a simple recovery of the past.",
  [
   ['Which position best describes the speaker?',['All restoration destroys history','The original state should always take priority','Restoration may be justified, but its interpretative choices must be acknowledged'],2,'My concern is not with restoration as such: автор не отвергает реставрацию, а критикует представление о ней как нейтральной.'],
   ['What distinction does the speaker initially make?',['Lifetime alterations versus subsequent storage damage','Public museums versus private collectors','Reversible repairs versus digital reproductions'],0,'Two rather different things: изменения при жизни художника и позднейшие повреждения.'],
   ['Why might a later repair still matter?',['It necessarily increases the object’s market value','It may shape the public understanding of the object','It proves the artist approved it'],1,'Later repair may carry historical significance if it shaped public understanding.'],
   ['What should a defensible proposal do?',['Remove every later layer automatically','Avoid mentioning irreversible decisions','Identify significant layers and disclose irreversible choices'],2,'Последнее предложение прямо формулирует критерий: establish which layers carry significance and make irreversible decisions explicit.']
  ])
];
export function checkComprehension(scenario,answers){
 if(!scenario||!Array.isArray(answers)||answers.length!==scenario.questions.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=scenario.questions[i].options.length))return null;
 return scenario.questions.map((q,i)=>({match:answers[i]===q.correct,selected:q.options[answers[i]],answer:q.options[q.correct],why:q.why}));
}
// Keep option IDs canonical so changing display order never changes scores.
export function shuffleComprehensionOptions(count,previous=[],random=Math.random){
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 if(order.length>1&&order.every((v,i)=>v===previous[i]))order.push(order.shift());
 return order;
}
export function mountListeningComprehension(host,{speak=()=>false,cancel=()=>{},isCurrent=()=>true,beforePlay=()=>{},random=Math.random,storage=null,accountId=null}={}){
 const doc=host.ownerDocument,panel=doc.createElement('div');panel.className='rpg-studio';panel.innerHTML='<div class="eyebrow">LISTENING · COMPREHENSION</div><h2>Понять на слух</h2><p class="rpg-note">Прослушай целиком без текста, пойми основную мысль и детали, затем ответь на четыре вопроса. Озвучка синтезируется браузером. Результат — проверка понимания конкретного текста, не CEFR и не XP.</p><div class="rpg-controls"><label>Сценарий <select data-lc-choice></select></label><label>Скорость <select data-lc-speed><option value=".85">0.85×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select></label><label>Акцент <select data-lc-accent><option>en-GB</option><option>en-US</option></select></label></div><div class="academy-toolbar"><button type="button" data-lc-play>▶ Прослушать</button><button type="button" data-lc-stop>■ Стоп</button><button type="button" data-lc-reset>Начать заново</button></div><p data-lc-audio role="status" class="muted">Готов к прослушиванию.</p><div data-lc-questions></div><button type="button" data-lc-check>Проверить понимание</button> <button type="button" data-lc-retry disabled>Повторить ошибки</button><p class="muted" data-lc-progress aria-live="polite"></p><div data-lc-feedback class="studio-result" aria-live="polite"></div><p data-lc-draft class="muted" role="status"></p>';
 panel.id='listeningComprehension';host.append(panel);
 const q=s=>panel.querySelector(s),choice=q('[data-lc-choice]'),questions=q('[data-lc-questions]'),feedback=q('[data-lc-feedback]'),audio=q('[data-lc-audio]');
 const retry=q('[data-lc-retry]'),progress=q('[data-lc-progress]');
 let fields=[],epoch=0,playing=false,plays=0,last=null,orders=[],orderScenario=null;
 const valid=()=>panel.isConnected&&isCurrent(),current=()=>listeningComprehension.find(s=>s.id===choice.value);
 for(const s of listeningComprehension){const opt=doc.createElement('option');opt.value=s.id;opt.textContent=s.level+' · '+s.title;choice.append(opt);}
 const draftStatus=q('[data-lc-draft]'),prefix=accountId&&storage?'rpg-listening-comprehension-v1:'+encodeURIComponent(accountId)+':':null;
 const signature=scenario=>JSON.stringify([scenario.script,scenario.questions]);
 const read=key=>{try{return storage?.getItem(key)??null;}catch{return null;}};
 const warn=()=>{draftStatus.textContent='Локальное сохранение недоступно. Ответы могут потеряться при смене задания.';};
 function persist(){
  if(!valid()||!prefix)return;
  try{
   storage.setItem(prefix+'last',current().id);
   storage.setItem(prefix+current().id,JSON.stringify({signature:signature(current()),answers:fields.map(f=>f.value),checked:!!last}));
   draftStatus.textContent='Ответы хранятся для этого аккаунта в этом браузере.';
  }catch{warn();}
 }
 function restore(scenario){
  if(!prefix)return null;
  try{
   const draft=JSON.parse(read(prefix+scenario.id)||'null');
   if(draft?.signature!==signature(scenario)||!Array.isArray(draft.answers)||draft.answers.length!==scenario.questions.length||
    !draft.answers.every((a,i)=>a===''||scenario.questions[i].options.some((_,j)=>String(j)===a)))return null;
   return draft;
  }catch{return null;}
 }
 const remembered=prefix?read(prefix+'last'):null;
 choice.value=listeningComprehension.some(s=>s.id===remembered)?remembered:'market-order';
 function stop(message='Готов к прослушиванию.'){epoch++;const active=playing;playing=false;if(active)cancel();audio.textContent=message;}
 function updateProgress(){progress.textContent=fields.filter(f=>f.value!=='').length+' из '+fields.length+' вопросов заполнено.';}
 function invalidate(){last=null;retry.disabled=true;feedback.replaceChildren();updateProgress();}
 function render(retained=null){
  stop();plays=0;fields=[];questions.replaceChildren();
  const scenario=current(),draft=retained===null?restore(scenario):null,answers=retained??draft?.answers??[];
  const prior=orderScenario===scenario.id?orders:[];orderScenario=scenario.id;
  orders=scenario.questions.map((q,i)=>shuffleComprehensionOptions(q.options.length,prior[i],random));
  scenario.questions.forEach((question,i)=>{
   const label=doc.createElement('label');label.className='studio-label';label.textContent=(i+1)+'. '+question.question;
   const field=doc.createElement('select');field.className='academy-note';field.setAttribute('aria-label',question.question);
   const empty=doc.createElement('option');empty.value='';empty.textContent='Выбери ответ';field.append(empty);
   orders[i].forEach(j=>{const opt=doc.createElement('option');opt.value=String(j);opt.textContent=question.options[j];field.append(opt);});
   field.value=answers[i]??'';field.onchange=()=>{if(!valid()||!field.isConnected)return;invalidate();persist();};fields.push(field);label.append(field);questions.append(label);
  });invalidate();
  if(draft?.checked===true&&fields.every(f=>f.value!==''))check();else persist();
 }
 function play(){
  if(!valid())return;stop();beforePlay();const version=++epoch;
  playing=true;audio.textContent='Воспроизведение…';
  const finish=ok=>{if(!valid()||version!==epoch||!playing)return;playing=false;if(ok)plays++;audio.textContent=ok?'Прослушано полностью: '+plays:'Не удалось воспроизвести. Проверь звук и поддержку озвучки.';};
  if(speak(current().script,Number(q('[data-lc-speed]').value),q('[data-lc-accent]').value,finish)===false)finish(false);
 }
 function check(){
  if(!valid())return;
  invalidate();
  if(fields.some(f=>f.value==='')){feedback.textContent='Ответь на все четыре вопроса.';fields.find(f=>f.value==='')?.focus();return;}
  const result=checkComprehension(current(),fields.map(f=>Number(f.value)));if(!result)return;
  last=result;retry.disabled=result.every(r=>r.match);
  stop('Проверка завершена. Можно прослушать снова.');
  const heading=doc.createElement('h3');heading.textContent=result.filter(r=>r.match).length+' / '+result.length+' верных ответов';feedback.append(heading);
  const list=doc.createElement('ol');for(const r of result){const li=doc.createElement('li');li.textContent=(r.match?'✓ '+r.answer:'✗ Твой ответ: '+r.selected+'; правильный: '+r.answer)+' — '+r.why;list.append(li);}feedback.append(list);
  const transcript=doc.createElement('details');transcript.open=true;const tag=doc.createElement('summary');tag.textContent='Оригинал · свернуть / раскрыть';const original=doc.createElement('p');original.textContent=current().script;transcript.append(tag,original);feedback.append(transcript);
  const next=doc.createElement('p');next.className='rpg-note';next.textContent='Прослушай ещё раз, закрыв оригинал, и перескажи главную мысль своими словами. Это самостоятельная практика.';feedback.append(next);persist();
 }
 choice.onchange=()=>render();q('[data-lc-play]').onclick=play;q('[data-lc-stop]').onclick=()=>stop('Остановлено.');q('[data-lc-reset]').onclick=()=>render([]);q('[data-lc-check]').onclick=check;
 retry.onclick=()=>{if(!valid()||!last)return;const kept=last.map((r,i)=>r.match?fields[i].value:'');render(kept);fields.find(f=>f.value==='')?.focus();};
 q('[data-lc-speed]').onchange=q('[data-lc-accent]').onchange=()=>stop();
 function open(id){
  if(!valid()||!listeningComprehension.some(s=>s.id===id))return false;
  if(choice.value!==id){choice.value=id;render();}
  return true;
 }
 render();return{stop,reset:()=>render([]),open};
}
