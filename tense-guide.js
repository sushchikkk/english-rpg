// Original study aid. The reference point is not always the time of the event.
// It is a guide to meaning, not an automatic grader or a complete theory of tense.
export const tenseGroups=[
 {id:'present',label:'Настоящее / сейчас',hint:'Смотрю на ситуацию из настоящего.',options:[
  ['habit','Факт, привычка или состояние','Present Simple','S + V1 (-s/-es для he/she/it)','The shop opens at nine.','Магазин открывается в девять.','Устойчивое состояние: I know the answer. Для be: am/is/are, в вопросе без do.','campaign-1-0'],
  ['process','Действие идёт сейчас или временно','Present Continuous','S + am/is/are + V-ing','I am fixing the lamp.','Я сейчас чиню лампу.','Не обязательно прямо в эту секунду: I am taking a course this month. Know, own, believe обычно не употребляются в Continuous.','campaign-1-0'],
  ['result','Опыт, результат к настоящему или состояние до сих пор','Present Perfect','S + have/has + V3','I have lost my key.','Я потерял ключ (сейчас его нет).','I have known him for years. Если указан законченный момент (yesterday), обычно нужен Past Simple.','campaign-1-3'],
  ['duration','Процесс начался раньше; важна длительность до настоящего','Present Perfect Continuous','S + have/has been + V-ing','I have been repairing the bike for an hour.','Я чиню велосипед уже час.','Процесс может только что закончиться: You look tired. Have you been running? Для состояния обычно Perfect Simple.','campaign-2-0']
 ]},
 {id:'past',label:'Прошлое / тогда',hint:'Смотрю на ситуацию из какого-то момента в прошлом.',options:[
  ['habit','Законченное событие, факт или привычка','Past Simple','S + V2 / V-ed','We missed the last bus yesterday.','Вчера мы опоздали на последний автобус.','Для вопроса и отрицания: did + V1 / did not + V1. Для be: was/were.','campaign-1-1'],
  ['process','Действие было в процессе в тот момент','Past Continuous','S + was/were + V-ing','At eight, I was cooking dinner.','В восемь я готовил ужин.','Фон и событие: I was cooking when the phone rang. Не всякое длительное действие требует Continuous.','campaign-1-1'],
  ['result','Что-то произошло или уже было верно до другого прошлого момента','Past Perfect','S + had + V3','The train had left before we reached the platform.','Поезд уже ушёл до того, как мы дошли до платформы.','Нужна прошлая точка отсчёта. Если порядок ясен из before/after, Past Simple тоже бывает естественным.','campaign-2-0'],
  ['duration','Важен процесс и его длительность до прошлого момента','Past Perfect Continuous','S + had been + V-ing','She had been waiting for an hour when I arrived.','Она ждала уже час, когда я пришёл.','I had known her for years — состояние, поэтому Perfect Simple.','campaign-2-0']
 ]},
 {id:'future',label:'Будущее / потом',hint:'Смотрю на ситуацию из будущего момента или предсказываю его.',options:[
  ['habit','Прогноз, обещание, предложение или решение сейчас','Future Simple (will)','S + will + V1','I will carry that box for you.','Я понесу эту коробку за тебя.','Will не единственный способ говорить о будущем: планы, расписания и договорённости см. ниже.','campaign-1-2'],
  ['process','Действие будет в процессе в будущий момент','Future Continuous','S + will be + V-ing','At noon tomorrow, I will be travelling.','Завтра в полдень я буду в дороге.','Сравни: I will call at noon — звонок; I will be working at noon — процесс в этот момент.',null],
  ['result','Действие завершится или состояние будет верно к будущему сроку','Future Perfect','S + will have + V3','By Friday, I will have finished the report.','К пятнице я закончу отчёт.','By Friday — не позднее пятницы; on Friday — в пятницу. Future Perfect подчеркивает результат к точке отсчёта.',null],
  ['duration','Важна длительность процесса к будущему моменту','Future Perfect Continuous','S + will have been + V-ing','By June, I will have been working here for two years.','К июню я буду работать здесь уже два года.','Для состояния: By June, I will have known her for ten years. Иногда Future Perfect Simple тоже подходит для длительности.',null],
  ['intention','Намерение уже есть или прогноз по видимым признакам','Be going to','S + am/is/are going to + V1','Look at those clouds! It is going to rain.','Посмотри на облака! Похоже, сейчас пойдёт дождь.','I am going to paint the room — намерение. I will paint it — обещание или решение в контексте.','campaign-1-2'],
  ['arrangement','Конкретная договорённость на будущее','Present Continuous for arrangements','S + am/is/are + V-ing','We are meeting the landlord tomorrow.','Завтра мы встречаемся с арендодателем.','Договорённость обычно имеет время, место или участников; сама форма выглядит как Present Continuous.','campaign-1-2'],
  ['timetable','Расписание или установленное время','Present Simple for schedules','S + V1 (-s/-es для he/she/it)','The train leaves at six tomorrow.','Завтра поезд отправляется в шесть.','Также: I will call you when I arrive. После when/if в обычном придаточном о будущем обычно нет will.','campaign-1-2']
 ]}
];
export function tenseChoice(groupId,optionId){
 const group=tenseGroups.find(g=>g.id===groupId),row=group?.options.find(o=>o[0]===optionId);
 if(!row)return null;
 const [id,meaning,name,formula,example,translation,contrast,lessonId]=row;
 return {group:group.id,id,meaning,name,formula,example,translation,contrast,lessonId};
}
export function tenseNotebook(){
 const lines=['ВЫБОР ВРЕМЕНИ: 1) точка отсчёта → 2) смысл → 3) форма',
  'S = подлежащее; V1 = начальная форма; V2 = прошедшая форма; V3 = причастие прошедшего времени.',
  'Simple: факт/событие. Continuous: процесс. Perfect: связь с более ранним событием/состоянием. Perfect Continuous: длительность процесса до точки отсчёта.'];
 for(const g of tenseGroups){lines.push('',g.label);for(const row of g.options){const c=tenseChoice(g.id,row[0]);lines.push(c.name+' — '+c.formula+' — '+c.meaning);}}
 lines.push('Осторожно: выбор зависит от смысла, а не только от слов-маркеров. Состояния обычно без -ing. Yesterday обычно Past Simple, since/for могут встречаться и в других временах. Будущее выражается не только will.');
 return lines.join('\n');
}
export function createTenseGuide(host,goLesson){
 host.innerHTML='<div class="eyebrow">Grammar map · Tense &amp; aspect</div><h2>Как выбрать время?</h2><p class="muted">Сначала найди точку отсчёта, затем смысл. Это подсказка для тетради, не тест и не начисление XP.</p><div class="rpg-controls"><label>1. Откуда смотришь на событие?<select data-tense-time><option value="">Выбери точку отсчёта</option></select></label><label>2. Что хочешь подчеркнуть?<select data-tense-meaning disabled><option value="">Сначала выбери точку отсчёта</option></select></label><button type="button" data-tense-reset>Начать заново</button></div><div data-tense-result aria-live="polite"></div><details class="record"><summary>Вся схема для тетради (15 вариантов)</summary><p class="muted">Формулы утвердительных предложений. S — подлежащее; V1/V2/V3 — формы глагола.</p><textarea data-tense-notebook readonly rows="9" aria-label="Схема выбора времён для копирования" style="width:100%;max-width:100%;box-sizing:border-box"></textarea><button type="button" data-tense-copy>Копировать схему</button><span data-tense-copy-status role="status"></span></details>';
 const q=s=>host.querySelector(s),time=q('[data-tense-time]'),meaning=q('[data-tense-meaning]'),result=q('[data-tense-result]'),notebook=q('[data-tense-notebook]'),status=q('[data-tense-copy-status]');
 const option=(value,label)=>{const o=host.ownerDocument.createElement('option');o.value=value;o.textContent=label;return o;};
 tenseGroups.forEach(g=>time.append(option(g.id,g.label)));
 notebook.value=tenseNotebook();
 function render(){
  const group=tenseGroups.find(g=>g.id===time.value),c=tenseChoice(time.value,meaning.value);
  if(!c){result.textContent=group?group.hint+' Теперь выбери смысл.':'Начни с настоящего, прошлого или будущего.';return;}
  result.innerHTML='<div class="record"><h3></h3><p><b data-tense-formula></b></p><p data-tense-example></p><p class="muted" data-tense-translation></p><p data-tense-contrast></p></div>';
  const card=result.firstElementChild,find=sel=>card.querySelector(sel);
  find('h3').textContent=c.name;find('[data-tense-formula]').textContent=c.formula;find('[data-tense-example]').textContent=c.example;find('[data-tense-translation]').textContent=c.translation;find('[data-tense-contrast]').textContent=c.contrast;
  if(c.lessonId){const b=host.ownerDocument.createElement('button');b.type='button';b.textContent='Открыть связанный урок';b.onclick=()=>goLesson(c.lessonId);card.append(b);}
 }
 function changeTime(){const g=tenseGroups.find(g=>g.id===time.value);meaning.replaceChildren(option('',g?'Выбери смысл':'Сначала выбери точку отсчёта'));g?.options.forEach(row=>meaning.append(option(row[0],row[1])));meaning.disabled=!g;render();}
 time.onchange=changeTime;meaning.onchange=render;q('[data-tense-reset]').onclick=()=>{time.value='';changeTime();time.focus();};
 q('[data-tense-copy]').onclick=async()=>{try{await host.ownerDocument.defaultView.navigator.clipboard.writeText(notebook.value);status.textContent=' Скопировано.';}catch{notebook.focus();notebook.select();status.textContent=' Текст выделен; скопируй вручную.';}};
 render();
}
