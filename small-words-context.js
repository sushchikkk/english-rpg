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
 ])
];
const norm=v=>{const t=String(v??'').trim().toLowerCase().replace(/\s+/g,' ');return ['-','–','—','ø','0'].includes(t)?'ø':t;};
export function checkSmallWordContext(context,values){
 if(!context||!Array.isArray(values)||values.length!==context.gaps.length||values.some(v=>!norm(v)))return null;
 return context.gaps.map((gap,i)=>({match:[gap.answer,...gap.alternatives].map(norm).includes(norm(values[i])),answer:gap.answer,why:gap.why,alternatives:gap.alternatives}));
}
export function mountSmallWordContexts(host){
 const doc=host.ownerDocument, panel=doc.createElement('details');panel.className='record';panel.innerHTML='<summary>Контекстная практика · 3 истории</summary><p class="muted">Выбери один связный текст. Впиши пропущенные маленькие слова без вариантов ответа. Если слово не нужно, напиши «-». Проверка сверяет конкретные пропуски с моделями, не оценивает уровень и не начисляет XP.</p><label>История <select data-swc-choice></select></label><div data-swc-text style="line-height:2.6;margin:1em 0;overflow-wrap:anywhere"></div><button type="button" data-swc-check>Проверить текст</button> <button type="button" data-swc-reset>Очистить ответы</button><div data-swc-feedback aria-live="polite"></div>';host.append(panel);
 const q=s=>panel.querySelector(s),choice=q('[data-swc-choice]'),passage=q('[data-swc-text]'),feedback=q('[data-swc-feedback]');let fields=[];
 smallWordContexts.forEach(c=>{const o=doc.createElement('option');o.value=c.id;o.textContent=c.level+' · '+c.title;choice.append(o);});
 const current=()=>smallWordContexts.find(c=>c.id===choice.value);
 function render(){
  const c=current();fields=[];passage.replaceChildren();feedback.replaceChildren();
  c.parts.forEach((part,i)=>{
   passage.append(doc.createTextNode(part));if(i===c.gaps.length)return;
   const input=doc.createElement('input');input.type='text';input.maxLength=20;input.setAttribute('aria-label','Пропуск '+(i+1));input.autocomplete='off';input.spellcheck=false;input.style.cssText='display:inline-block;width:5.2em;max-width:100%;margin:0 2px;padding:4px;box-sizing:border-box';input.placeholder=String(i+1);input.addEventListener('input',()=>{feedback.replaceChildren();});fields.push(input);passage.append(input);
  });
 }
 function check(){
  const c=current(),result=checkSmallWordContext(c,fields.map(input=>input.value));feedback.replaceChildren();
  if(!result){feedback.textContent='Заполни все пропуски; если слово не нужно, напиши «-».';fields.find(f=>!f.value.trim())?.focus();return;}
  const heading=doc.createElement('h3');heading.textContent=result.filter(r=>r.match).length+' / '+result.length+' совпадений с моделями';feedback.append(heading);
  const list=doc.createElement('ol');for(const r of result){const li=doc.createElement('li');li.textContent=(r.match?'✓ ':'✗ ')+r.answer+(r.alternatives.length?' / '+r.alternatives.join(' / '):'')+' — '+r.why;list.append(li);}feedback.append(list);
 }
 choice.onchange=render;q('[data-swc-check]').onclick=check;q('[data-swc-reset]').onclick=()=>{render();fields[0]?.focus();};render();
 return {reset(){choice.value=smallWordContexts[0].id;render();panel.open=false;}};
}
