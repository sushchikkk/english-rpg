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
  ])
];
export function checkComprehension(scenario,answers){
 if(!scenario||!Array.isArray(answers)||answers.length!==scenario.questions.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=scenario.questions[i].options.length))return null;
 return scenario.questions.map((q,i)=>({match:answers[i]===q.correct,answer:q.options[q.correct],why:q.why}));
}
export function mountListeningComprehension(host,{speak=()=>false,cancel=()=>{},isCurrent=()=>true,beforePlay=()=>{}}={}){
 const doc=host.ownerDocument,panel=doc.createElement('div');panel.className='rpg-studio';panel.innerHTML='<div class="eyebrow">LISTENING · COMPREHENSION</div><h2>Понять на слух</h2><p class="rpg-note">Прослушай целиком без текста, пойми основную мысль и детали, затем ответь на четыре вопроса. Озвучка синтезируется браузером. Результат — проверка понимания конкретного текста, не CEFR и не XP.</p><div class="rpg-controls"><label>Сценарий <select data-lc-choice></select></label><label>Скорость <select data-lc-speed><option value=".85">0.85×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select></label><label>Акцент <select data-lc-accent><option>en-GB</option><option>en-US</option></select></label></div><div class="academy-toolbar"><button type="button" data-lc-play>▶ Прослушать</button><button type="button" data-lc-stop>■ Стоп</button><button type="button" data-lc-reset>Начать заново</button></div><p data-lc-audio role="status" class="muted">Готов к прослушиванию.</p><div data-lc-questions></div><button type="button" data-lc-check>Проверить понимание</button><div data-lc-feedback class="studio-result" aria-live="polite"></div>';
 host.append(panel);
 const q=s=>panel.querySelector(s),choice=q('[data-lc-choice]'),questions=q('[data-lc-questions]'),feedback=q('[data-lc-feedback]'),audio=q('[data-lc-audio]');
 let fields=[],epoch=0,playing=false,plays=0;
 const valid=()=>panel.isConnected&&isCurrent(),current=()=>listeningComprehension.find(s=>s.id===choice.value);
 for(const s of listeningComprehension){const opt=doc.createElement('option');opt.value=s.id;opt.textContent=s.level+' · '+s.title;choice.append(opt);}
 choice.value='market-order';
 function stop(message='Готов к прослушиванию.'){epoch++;const active=playing;playing=false;if(active)cancel();audio.textContent=message;}
 function render(){
  stop();plays=0;fields=[];questions.replaceChildren();feedback.replaceChildren();
  current().questions.forEach((question,i)=>{
   const label=doc.createElement('label');label.className='studio-label';label.textContent=(i+1)+'. '+question.question;
   const field=doc.createElement('select');field.className='academy-note';field.setAttribute('aria-label',question.question);
   const empty=doc.createElement('option');empty.value='';empty.textContent='Выбери ответ';field.append(empty);
   question.options.forEach((v,j)=>{const opt=doc.createElement('option');opt.value=String(j);opt.textContent=v;field.append(opt);});
   field.onchange=()=>feedback.replaceChildren();fields.push(field);label.append(field);questions.append(label);
  });
 }
 function play(){
  if(!valid())return;stop();beforePlay();const version=++epoch;
  playing=true;audio.textContent='Воспроизведение…';
  const finish=ok=>{if(!valid()||version!==epoch||!playing)return;playing=false;if(ok)plays++;audio.textContent=ok?'Прослушано полностью: '+plays:'Не удалось воспроизвести. Проверь звук и поддержку озвучки.';};
  if(speak(current().script,Number(q('[data-lc-speed]').value),q('[data-lc-accent]').value,finish)===false)finish(false);
 }
 function check(){
  if(!valid())return;
  feedback.replaceChildren();
  if(fields.some(f=>f.value==='')){feedback.textContent='Ответь на все четыре вопроса.';fields.find(f=>f.value==='')?.focus();return;}
  const result=checkComprehension(current(),fields.map(f=>Number(f.value)));if(!result)return;
  stop('Проверка завершена. Можно прослушать снова.');
  const heading=doc.createElement('h3');heading.textContent=result.filter(r=>r.match).length+' / '+result.length+' верных ответов';feedback.append(heading);
  const list=doc.createElement('ol');for(const r of result){const li=doc.createElement('li');li.textContent=(r.match?'✓ ':'✗ ')+r.answer+' — '+r.why;list.append(li);}feedback.append(list);
  const transcript=doc.createElement('details');transcript.open=true;const tag=doc.createElement('summary');tag.textContent='Оригинал · свернуть / раскрыть';const original=doc.createElement('p');original.textContent=current().script;transcript.append(tag,original);feedback.append(transcript);
  const next=doc.createElement('p');next.className='rpg-note';next.textContent='Прослушай ещё раз, закрыв оригинал, и перескажи главную мысль своими словами. Это самостоятельная практика.';feedback.append(next);
 }
 choice.onchange=render;q('[data-lc-play]').onclick=play;q('[data-lc-stop]').onclick=()=>stop('Остановлено.');q('[data-lc-reset]').onclick=render;q('[data-lc-check]').onclick=check;
 q('[data-lc-speed]').onchange=q('[data-lc-accent]').onchange=()=>stop();
 render();return{stop,reset:render};
}
