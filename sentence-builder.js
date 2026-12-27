import {shuffled} from './mixed-grammar.js';
import {matchesTransform} from './sentence-transform.js?v=20261226-transform8';

export const builderExercises=[
 ['svo','A1','Подлежащее, глагол, дополнение','campaign-0-3','Моя сестра печёт хлеб по воскресеньям.',
  ['My sister','bakes','bread','on Sundays.'],'Подлежащее + глагол + дополнение + время.',
  'Bakes стоит после подлежащего. Обычное место обстоятельства времени — после дополнения.'],
 ['complement','A1','Be и описание','campaign-0-3','Ключи лежат в верхнем ящике.',
  ['The keys','are','in the top drawer.'],'Подлежащее + be + место.',
  'Keys — множественное число, поэтому нужна форма are.'],
 ['frequency','A1','Наречия частоты','campaign-7-0','Нина обычно садится у окна.',
  ['Nina','usually','sits','by the window.'],'Подлежащее + наречие частоты + смысловой глагол.',
  'Usually ставится перед sits. С be место меняется: Nina is usually by the window.'],
 ['does','A1','Общие вопросы','campaign-0-4','Эта дверь открывается автоматически?',
  ['Does','this door','open','automatically?'],'Does + подлежащее + V1?',
  'Does несёт признак третьего лица. Поэтому open употребляется без окончания -s.'],
 ['progressive','A1','Действие сейчас','campaign-7-1','Соседи сейчас красят забор.',
  ['The neighbours','are','painting','the fence','now.'],'Подлежащее + be + V-ing.',
  'Для действия в процессе нужны are и форма painting.',['The neighbors are painting the fence now.']],
 ['did','A2','Вопрос о месте в прошлом','campaign-1-1','Где ты нашёл этот билет?',
  ['Where','did','you','find','this ticket?'],'Where + did + подлежащее + V1?',
  'Did выражает прошлое. После него используй find, хотя в утверждении было бы found.'],
 ['last-next','A2','Last, next, this, every','campaign-7-2','Мы посетили музей в прошлую субботу.',
  ['We','visited','the museum','last Saturday.'],'Past Simple + last + день.',
  'С last Saturday, next Saturday, this Saturday и every Saturday перед днём обычно нет on.'],
 ['time-prepositions','A2','Предлоги времени','campaign-7-8','Занятие начинается в семь часов в пятницу.',
  ['The class','starts','at seven','on Friday.'],'At + точное время; on + день.',
  'At относится к часу, on — к дню. Для месяца используется in: in June.',
  ['The class starts at 7 on Friday.','The class starts at seven o’clock on Friday.']],
 ['negative-question','A2','Отрицательные вопросы','campaign-7-7','Разве мы не можем подождать снаружи?',
  ['Can’t','we','wait','outside?'],'Сокращённое отрицание + подлежащее + V1?',
  'Can’t перед we естественно передаёт удивление. В полной форме not следует после подлежащего.',
  ['Can we not wait outside?']],
 ['yet','B1','Present Perfect и yet','campaign-1-3','Поезд ещё не прибыл.',
  ['The train','has not','arrived','yet.'],'Подлежащее + has/have not + V3 + yet.',
  'Yet стоит в конце отрицания и показывает, что прибытия по-прежнему ждут.',
  ['The train has yet to arrive.','The train hasn’t arrived yet.']],
 ['embedded','B1','Косвенные вопросы','campaign-2-3','Ты знаешь, где останавливается автобус?',
  ['Do you know','where','the bus','stops?'],'Внешний вопрос + where + подлежащее + глагол.',
  'Инверсия действует только во внешнем вопросе. Во внутренней части the bus стоит перед stops.'],
 ['perfect-passive','B1','Present Perfect Passive','campaign-2-2','Дверь уже отремонтировали.',
  ['The door','has','already','been','repaired.'],'Подлежащее + has/have + already + been + V3.',
  'В центре внимания дверь. Already обычно стоит после has, а repaired остаётся третьей формой.',
  ['The door has been repaired already.']]
].map(([id,level,title,lessonId,prompt,parts,pattern,explanation,alternatives=[]])=>({
 id,level,title,lessonId,prompt,parts,pattern,explanation,alternatives,answer:parts.join(' ')
}));

export function fragmentOrder(parts,random=Math.random){
 const order=shuffled(parts.map((_,i)=>i),random);
 if(order.every((index,i)=>parts[index]===parts[i])){
  const second=order.findIndex(index=>parts[index]!==parts[order[0]]);
  if(second>0)[order[0],order[second]]=[order[second],order[0]];
 }
 return order;
}

export function mountSentenceBuilder(host,{goLesson,random=Math.random}){
 const doc=host.ownerDocument;
 host.innerHTML='<h2>Sentence Architecture: конструктор фразы</h2><p class="muted">Собери английское предложение или напиши свой вариант. Проверка сверяет фразу с моделью задания.</p>'
  +'<div class="rpg-controls"><label>Тема <select data-sb-choice></select></label>'
  +'<label>Режим <select data-sb-mode><option value="build">Из фрагментов</option><option value="type">Самостоятельный перевод</option></select></label></div>'
  +'<div data-sb-practice></div>';
 const find=key=>host.querySelector('[data-sb-'+key+']');
 const choice=find('choice'),mode=find('mode'),practice=find('practice');
 for(const item of builderExercises){
  const option=doc.createElement('option');
  option.value=item.id;
  option.textContent=item.level+' · '+item.title;
  choice.append(option);
 }
 function render(){
  const item=builderExercises.find(item=>item.id===choice.value);
  const typing=mode.value==='type';
  const order=fragmentOrder(item.parts,random);
  let selected=[];
  practice.innerHTML='<h3 data-sb-prompt></h3><details><summary>Схема</summary><p data-sb-pattern></p></details>'
   +'<div data-sb-constructor><p>Доступные фрагменты</p><div class="row" data-sb-pool></div>'
   +'<p>Твоё предложение</p><div class="row" data-sb-answer></div></div>'
   +'<label class="studio-label" data-sb-type>Твой перевод<input data-sb-typed maxlength="200" autocomplete="off"></label>'
   +'<div class="row"><button type="button" data-sb-check>Проверить</button>'
   +'<button type="button" data-sb-reset>Начать заново</button><button type="button" data-sb-lesson>Связанный урок</button></div>'
   +'<p class="muted" data-sb-feedback role="status"></p>';
  find('prompt').textContent=item.prompt;
  find('pattern').textContent=item.pattern;
  find('constructor').hidden=typing;
  find('type').hidden=!typing;
  const feedback=find('feedback'),input=find('typed'),check=find('check'),pool=find('pool'),answer=find('answer');
  function applySelection(){
   feedback.textContent='';
   check.disabled=typing?!input.value.trim():selected.length!==item.parts.length;
  }
  function renderParts(){
   const makeButton=(index,picked)=>{
    const button=doc.createElement('button');
    button.type='button';
    button.textContent=item.parts[index];
    button.setAttribute('aria-label',(picked?'Убрать: ':'Добавить: ')+item.parts[index]);
    button.onclick=()=>{
     if(picked)selected=selected.filter(value=>value!==index);
     else selected.push(index);
     renderParts();
     (pool.querySelector('button')??check).focus();
    };
    return button;
   };
   pool.replaceChildren(...order.filter(index=>!selected.includes(index)).map(index=>makeButton(index,false)));
   answer.replaceChildren(...selected.map(index=>makeButton(index,true)));
   applySelection();
  }
  check.onclick=()=>{
   if(check.disabled)return;
   const value=typing?input.value:selected.map(index=>item.parts[index]).join(' ');
   feedback.textContent=(matchesTransform(item,value)?'Совпало. ':'Сравни с образцом: '+item.answer+' ')+item.explanation;
  };
  input.oninput=applySelection;
  input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();check.click();}};
  find('reset').onclick=()=>{render();(typing?find('typed'):find('pool').querySelector('button'))?.focus();};
  find('lesson').onclick=()=>goLesson(item.lessonId);
  if(typing)applySelection();
  else renderParts();
 }
 choice.onchange=mode.onchange=render;
 render();
 return {reset(){choice.value=builderExercises[0].id;mode.value='build';render();}};
}
