// Each contrast asks for the form that expresses a specified meaning, not a universal ban on alternatives.
const pairs=[
 {verb:'remember',gerund:['Вспомнить пережитое событие','I remember ___ the lantern with my grandfather when I was six.','lighting','to light','remember doing: вспоминаем уже пережитое событие.'],infinitive:['Не забыть выполнить задачу','Before you leave the exhibition, remember ___ the lights.','turning off','to turn off','remember to do: нужно не забыть выполнить действие.']},
 {verb:'forget',gerund:['Не забыть пережитый опыт','I will never forget ___ the mountains for the first time.','seeing','to see','forget doing: забыть или сохранить в памяти прошлый опыт.'],infinitive:['Не выполнить действие из-за забывчивости','The parcel stayed on the desk because I forgot ___ it.','posting','to post','forget to do: забыть выполнить действие; посылка не была отправлена.']},
 {verb:'stop',gerund:['Прекратить текущее действие','When the film started, the audience stopped ___.','talking','to talk','stop doing: прекратить само действие.'],infinitive:['Остановить одно действие ради другого','During our walk, we stopped ___ some photographs.','taking','to take','stop to do: остановиться, чтобы выполнить другое действие.']},
 {verb:'try',gerund:['Испытать новый способ решения','The plant is not growing well. As an experiment, try ___ it to a brighter spot.','moving','to move','try doing: испытать способ и посмотреть, поможет ли он.'],infinitive:['Предпринять попытку, даже если результат не гарантирован','The suitcase was jammed. Despite our efforts, we could not open it. We tried ___ it with the key.','opening','to open','try to do: попытаться выполнить действие, которое может не получиться.']},
 {verb:'regret',gerund:['Сожалеть о собственном прошлом поступке','I regret ___ that rude remark at the meeting.','making','to make','regret doing: сожалеть о том, что уже сделал.'],infinitive:['Вежливо сообщить неприятную новость','In a formal letter: We regret ___ you that your reservation has been cancelled.','informing','to inform','regret to inform: устойчивый формальный способ сообщить плохую новость.']},
 {verb:'mean',gerund:['Подразумевать, влечь за собой','Switching to the early shift means ___ before dawn.','getting up','to get up','mean doing: означать, влечь необходимость действия.'],infinitive:['Иметь намерение, но не выполнить его','I meant ___ the library yesterday, but I ran out of time.','visiting','to visit','mean to do: намереваться что-либо сделать.']},
 {verb:'go on',gerund:['Продолжить то же самое действие','Despite the rain, the musicians went on ___ the same song.','playing','to play','go on doing: продолжить уже выполняемое действие.'],infinitive:['Перейти к следующему действию','After introducing the machine, the instructor went on ___ its safety checks.','explaining','to explain','go on to do: перейти к следующему действию или теме.']},
 {verb:'need',gerund:['Предмет нуждается в обработке, пассивный смысл','These windows need ___ before the visitors arrive.','cleaning','to clean','need doing: предмет нуждается в действии над ним; needs cleaning = needs to be cleaned.'],infinitive:['Человек должен самостоятельно выполнить действие','The windows are dirty. We need ___ them before the visitors arrive.','cleaning','to clean','need to do: подлежащее должно или намерено выполнить действие.']}
];
export const verbContrastQuestions=Object.freeze(pairs.flatMap(p=>['gerund','infinitive'].map(pattern=>{
 const [meaning,sentence,ing,to,explanation]=p[pattern];
 return Object.freeze({id:p.verb.replace(' ','-')+'-'+pattern,verb:p.verb,pattern,meaning,sentence,choices:Object.freeze([ing,to]),answer:pattern==='gerund'?ing:to,explanation});
})));
const shuffle=(items,random)=>{const a=[...items];for(let n=a.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[a[n],a[j]]=[a[j],a[n]];}return a;};
export function makeVerbContrastRound(count=8,random=Math.random){
 const gerundIndices=new Set(shuffle(pairs.map((_,i)=>i),random).slice(0,4));
 const selected=count===16?verbContrastQuestions:pairs.map((_,i)=>verbContrastQuestions[2*i+(gerundIndices.has(i)?0:1)]);
 return shuffle(selected,random).map(q=>({...q,choices:shuffle(q.choices,random)}));
}
export function mountVerbContrasts(host,{random=Math.random}={}){
 let owner=null,mode=8,round=[],index=0,selected=null,checked=false,results=[],firstScore=null;
 const get=name=>host.querySelector('[data-vct="'+name+'"]');
 const start=(newRound=makeVerbContrastRound(mode,random),retry=false)=>{
  round=newRound;index=0;selected=null;checked=false;results=[];
  if(!retry)firstScore=null;
  render();
 };
 function render(){
  host.replaceChildren();
  const add=(tag,text,parent=host)=>{const e=host.ownerDocument.createElement(tag);e.textContent=text;parent.append(e);return e;};
  const button=(name,label,parent=host)=>{const b=add('button',label,parent);b.type='button';b.dataset.vct=name;return b;};
  add('h2','Verb Patterns · смысл меняется');
  add('p','-ing часто показывает действие как процесс, опыт или факт; to + V1 часто выражает задачу, цель или намерение. Это ориентир, а не универсальное правило: здесь проверяем значение в конкретном контексте.').className='rpg-note';
  if(!owner)return;
  const label=add('label','Объём раунда '),picker=add('select','',label);picker.dataset.vct='mode';
  for(const n of [8,16]){const opt=add('option',n===8?'8 вопросов · по одному на глагол':'16 вопросов · обе конструкции',picker);opt.value=n;}
  picker.value=mode;
  picker.onchange=()=>{if(!picker.isConnected)return;mode=Number(picker.value);start([]);get('mode')?.focus();};
  if(!round.length){const go=button('start','Начать');go.onclick=()=>{if(go.isConnected){start();get('heading')?.focus();}};return;}
  if(index>=round.length){
   const correct=results.filter(r=>r.correct).length,heading=add('h3','Результат: '+correct+' / '+round.length);heading.dataset.vct='heading';heading.tabIndex=-1;
   if(firstScore!==null)add('p','Первый раунд: '+firstScore.correct+' / '+firstScore.total+'. Повтор проверяется отдельно.');
   add('p','Локальная тренировка, без начисления XP и изменения CEFR.').className='rpg-note';
   const misses=results.filter(r=>!r.correct).map(r=>r.q);
   if(misses.length){const retry=button('retry','Повторить ошибки · '+misses.length);retry.onclick=()=>{if(!retry.isConnected)return;if(firstScore===null)firstScore={correct,total:round.length};start(shuffle(misses,random).map(q=>({...q,choices:shuffle(q.choices,random)})),true);get('heading')?.focus();};}
   const restart=button('restart','Новый раунд');restart.onclick=()=>{if(restart.isConnected){start();get('heading')?.focus();}};return;
  }
  const q=round[index];add('p',(index+1)+' / '+round.length).className='eyebrow';
  const heading=add('h3',q.sentence);heading.tabIndex=-1;heading.dataset.vct='heading';
  add('p','Вырази смысл: '+q.meaning+'.');
  const fieldset=add('fieldset','');add('legend','Выбери форму',fieldset);
  for(const choice of q.choices){
   const radioLabel=add('label','',fieldset);const input=add('input','',radioLabel);input.type='radio';input.name='vct-choice';input.value=choice;input.checked=selected===choice;input.disabled=checked;radioLabel.append(host.ownerDocument.createTextNode(' '+choice));radioLabel.style.display='block';
   input.onchange=()=>{if(!input.isConnected||checked)return;selected=choice;get('check').disabled=false;};
  }
  if(!checked){
   const check=button('check','Проверить');check.disabled=selected===null;
   check.onclick=()=>{if(!check.isConnected||checked||selected===null)return;checked=true;results.push({q,correct:selected===q.answer});render();get('feedback')?.focus();};return;
  }
  const feedback=add('p',(selected===q.answer?'✓ Верно. ':'Правильная форма: '+q.answer+'. ')+q.explanation);feedback.dataset.vct='feedback';feedback.tabIndex=-1;feedback.setAttribute('role','status');
  const next=button('next',index===round.length-1?'Итог':'Дальше');
  next.onclick=()=>{if(!next.isConnected)return;index++;selected=null;checked=false;render();get('heading')?.focus();};
 }
 return {setAccount(uid){const next=uid||null;if(owner===next)return;owner=next;mode=8;start([]);}};
}
