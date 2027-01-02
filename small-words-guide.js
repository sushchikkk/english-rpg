import {mountSmallWordContexts} from './small-words-context.js?v=15.5.136';
// Original A1–B2 reference: choose small words by meaning, not literal translation.
const A='campaign-1-4',P='campaign-0-5',D='campaign-3-2';
export const smallWordGroups=[
 {id:'articles',label:'Артикли: a / an / the / без артикля',hint:'Сначала проверь исчисляемость и число, затем спрашивай: известен ли конкретный предмет?',rows:[
  ['new','Один исчисляемый предмет, не конкретный','a / an','I found a notebook. I need an umbrella.','Я нашёл блокнот; мне нужен зонт.','A/an зависит от ЗВУКА: a university, an hour. Нельзя: an information.','A1',A],
  ['known','Предмет уже известен или однозначен из ситуации','the','I bought a lamp. The lamp is on my desk.','Я купил лампу. Эта лампа на моём столе.','The door может быть понятно и при первом упоминании, если ясно, о какой двери речь.','A1',A],
  ['specific','Уточнение делает предметы определёнными','the','The books on this shelf belong to Nina.','Книги на этой полке принадлежат Нине.','Books are useful — книги вообще; the books on this shelf — конкретные книги.','A2',A],
  ['general','Множественное число или неисчисляемое в общем смысле','Ø (без артикля)','Dogs need exercise. Water is essential.','Собакам нужно движение. Вода необходима.','The water in this bottle is warm — конкретная вода, хотя она неисчисляемая.','A1',A],
  ['quantity','Неопределённое количество вещества или нескольких предметов','some / any / Ø','We need some advice. Do you have any batteries?','Нам нужен совет. У тебя есть батарейки?','Advice, information, furniture обычно неисчисляемые: a piece of advice; не an advice. Some в предложении, any обычно в вопросе/отрицании, но не абсолютно.','A2',A],
  ['determiner','У существительного уже есть my, this, each и т. п.','Ø + определитель','This jacket is mine. My keys are missing.','Эта куртка моя. Мои ключи пропали.','Не ставь the перед my или this: the my keys → my keys.','A1',A],
  ['job','Профессия одного человека','a / an','My sister is an engineer. He is a nurse.','Моя сестра инженер. Он медбрат.','She is the engineer who designed this bridge — конкретный инженер.','A1',A],
  ['institution','Устойчивое значение места, еды или транспорта','Ø / the (зависит от смысла)','The children go to school. I went to the school to meet a teacher.','Дети ходят в школу. Я пришёл в школу встретиться с учителем.','Go to bed, have breakfast, by bus; но the bed in this room, the breakfast we ordered, on the bus. Варианты зависят и от диалекта.','B1',A],
  ['names','Имена, города, страны; отдельные географические исключения','Ø / the','We live in Rotterdam, near the North Sea.','Мы живём в Роттердаме, недалеко от Северного моря.','Обычно France, Amsterdam; но the Netherlands, the United States, the Rhine.','A2',A]
 ]},
 {id:'time',label:'Время: at / on / in / for / since / by',hint:'Отличай момент, календарный отрезок, длительность и крайний срок.',rows:[
  ['clock','Точное время или короткая точка','at','The shop closes at six.','Магазин закрывается в шесть.','At night, at noon; но in the morning. В британском английском at the weekend, в американском on the weekend.','A1',P],
  ['day','День недели или конкретная дата','on','We meet on Thursday, on 12 May.','Мы встречаемся в четверг, 12 мая.','On Monday morning — конкретное утро; in the morning — утро в общем смысле.','A1',P],
  ['period','Месяц, год, сезон или часть дня','in','The course starts in September.','Курс начинается в сентябре.','In two hours может означать через два часа; for two hours — в течение двух часов.','A1',P],
  ['duration','Сколько длится ситуация?','for','I have lived here for three years.','Я живу здесь три года.','For ten minutes, for a week. Не только Perfect: We stayed there for a week.','A2','campaign-1-3'],
  ['start','С какого момента началась продолжающаяся ситуация?','since','We have known each other since 2020.','Мы знакомы с 2020 года.','Since + момент начала, for + период. Since can also mean because in a different context.','A2','campaign-1-3'],
  ['deadline','Не позднее срока или до момента прекращения действия?','by / until','Send the form by Friday. Stay here until Friday.','Отправь форму не позднее пятницы. Оставайся здесь до пятницы.','By задаёт дедлайн, until — продолжение до момента. On Friday говорит только когда.','B1',P],
  ['no-time-prep','Перед last, next, every, this + время обычно ничего','Ø','We left last Friday. I will call next week.','Мы уехали в прошлую пятницу. Позвоню на следующей неделе.','Yesterday, tomorrow, every evening: не добавляй автоматически in/on/at.','A2',P]
 ]},
 {id:'place',label:'Место и направление: at / in / on / to / into',hint:'Спроси: положение внутри, на поверхности, в точке или движение?',rows:[
  ['location-point','Точка, встреча или деятельность в месте','at','Meet me at the station.','Встретимся на станции.','At the station не уточняет, внутри ли ты. In the station — внутри здания.','A1',P],
  ['location-inside','Внутри пространства, города или страны','in','The keys are in my bag. She lives in Utrecht.','Ключи в сумке. Она живёт в Утрехте.','In a car / taxi; on a bus / train / plane — распространённые сочетания.','A1',P],
  ['surface','Поверхность или положение вдоль линии','on','The parcel is on the table. The shop is on this street.','Посылка на столе. Магазин на этой улице.','On the wall (на поверхности), in the wall (внутри стены).','A1',P],
  ['destination','Движение к цели','to','I went to the library.','Я пошёл в библиотеку.','Go home, get home, come here — без to. Arrive in a city / at the station; не arrive to.','A2',P],
  ['inward','Переход снаружи внутрь или положение внутри','into / in','She walked into the room and sat in a chair.','Она вошла в комнату и села в кресло.','Into — направление. In — положение; с некоторыми глаголами (put) возможны оба.','A2',P],
  ['path','Движение поперёк/через внутреннее пространство','across / through','We walked across the square and through the tunnel.','Мы прошли через площадь и сквозь тоннель.','Across — с одной стороны на другую; through — внутри пространства/среды.','A2',P],
  ['source','Отправная точка, исходный пункт','from / out of','The train leaves from platform three. She came out of the store.','Поезд отправляется с третьей платформы. Она вышла из магазина.','From обозначает источник; out of явно описывает выход изнутри.','A2',P]
 ]},
 {id:'patterns',label:'Управление и связь: to / for / with / of / about / as',hint:'Здесь предлог часто закреплён за целой конструкцией. Учи слово вместе с ним.',rows:[
  ['infinitive','Цель действия или инфинитив после want/need/plan','to + V1','I went to the shop to buy bread. We plan to leave early.','Я пошёл в магазин купить хлеб. Мы планируем уйти рано.','Первое to в примере — направление; второе to — цель. После can/must/should — V1 без to.','A2','campaign-1-8'],
  ['prepositional-to','To является предлогом в устойчивой конструкции','to + noun / V-ing','I look forward to seeing you. She objected to the plan.','Жду встречи с тобой. Она возразила против плана.','Look forward to + -ing, а не to see. Проверяй, что это за конструкция, а не просто видишь to.','B1',D],
  ['person-purpose','Получатель, адресат или предназначение','to / for','Give the parcel to Nina. I bought it for Nina.','Передай посылку Нине. Я купил её для Нины.','Explain the rule to me; wait for me; ask me (без предлога перед человеком).','A2',D],
  ['feeling','После прилагательного/глагола с зависимым предлогом','of / about / in / for','She is proud of her work. I am interested in design.','Она гордится работой. Мне интересен дизайн.','Worried about, good at, responsible for, depend on. Учи эти сочетания целиком.','B1',D],
  ['instrument','Способ, инструмент или совместность','by / with','We travelled by train. He opened the box with a key.','Мы ехали поездом. Он открыл коробку ключом.','By card, on foot (устойчивые сочетания); with a friend — вместе с другом.','A2',D],
  ['role-similarity','Роль или сходство','as / like','She works as a designer. He talks like a teacher.','Она работает дизайнером. Он говорит как учитель.','As — в роли; like — подобно. As также бывает союзом (as I said) и имеет другие значения.','B1',D],
  ['question-prep','Зависимый предлог в конце естественного вопроса','for / to / about / with…','What are you looking for? Who did you speak to?','Что ты ищешь? С кем ты разговаривал?','To whom did you speak? — более формально. Не теряй предлог, если он необходим для смысла.','B2',D]
 ]}
];
export function getSmallWord(groupId,rowId){
 const group=smallWordGroups.find(g=>g.id===groupId),row=group?.rows.find(x=>x[0]===rowId);
 if(!row)return null;
 const [id,meaning,form,example,translation,contrast,level,lessonId]=row;
 return {group:group.id,id,meaning,form,example,translation,contrast,level,lessonId};
}
export function smallWordNotebook(){
 const lines=['МАЛЕНЬКИЕ СЛОВА: сначала смысл → затем форма. Ø = ничего не добавляем.'];
 for(const g of smallWordGroups){
  lines.push('',g.label,g.hint);
  for(const row of g.rows){const x=getSmallWord(g.id,row[0]);lines.push(x.form+' — '+x.meaning+' | '+x.example+' | '+x.contrast);}
 }
 lines.push('', 'Проверка текста: (1) исчисляемость и конкретность существительных; (2) время; (3) место и направление; (4) устойчивое управление. Не переводить русские предлоги слово в слово.');
 return lines.join('\n');
}
export function createSmallWordsGuide(host,goLesson,{storage}={}){
 host.innerHTML='<div class="eyebrow">Grammar map · Articles &amp; prepositions</div><h2>Когда ставить маленькие слова?</h2><p class="muted">Выбирай смысл: артикли, время, место и зависимые предлоги. Схема для тетради, не тест.</p><div class="rpg-controls"><label>1. Что нужно выразить?<select data-sw-group><option value="">Выбери область</option></select></label><label>2. Уточни смысл<select data-sw-choice disabled><option value="">Сначала выбери область</option></select></label><button type="button" data-sw-reset>Начать заново</button></div><div data-sw-result aria-live="polite"></div><details class="record"><summary>Вся схема для тетради</summary><p class="muted">Ø означает, что слово не нужно. Сохрани примеры вместе с правилом.</p><textarea data-sw-note readonly rows="9" aria-label="Схема артиклей и предлогов" style="width:100%;max-width:100%;box-sizing:border-box"></textarea><button type="button" data-sw-copy>Копировать схему</button><span data-sw-status role="status"></span></details><details class="record"><summary>Одна цельная письменная работа (120–150 слов)</summary><p>You found a temporary job in a new town. Write a message to a friend describing the building and your room, the schedule, how you travel there, and what you are looking forward to.</p><p class="muted">Сначала напиши самостоятельно. Затем перечитай и проверь четыре области из схемы: артикли; время; место/движение; управление. Используй хотя бы два примера каждой области естественно, а не ради количества. Для проверки воспользуйся Writing Workshop; эта подсказка сама не оценивает текст и не начисляет XP.</p></details>';
 const q=s=>host.querySelector(s),group=q('[data-sw-group]'),choice=q('[data-sw-choice]'),result=q('[data-sw-result]'),note=q('[data-sw-note]'),status=q('[data-sw-status]');
 const option=(value,label)=>{const o=host.ownerDocument.createElement('option');o.value=value;o.textContent=label;return o;};
 smallWordGroups.forEach(g=>group.append(option(g.id,g.label)));
 note.value=smallWordNotebook();
 function render(){
  const g=smallWordGroups.find(x=>x.id===group.value),x=getSmallWord(group.value,choice.value);
  if(!x){result.textContent=g?g.hint:'Начни с области, которая вызывает сомнение.';return;}
  result.innerHTML='<div class="record"><h3></h3><p class="muted" data-sw-level></p><p data-sw-example></p><p class="muted" data-sw-translation></p><p data-sw-contrast></p></div>';
  const card=result.firstElementChild,find=sel=>card.querySelector(sel);
  find('h3').textContent=x.form;find('[data-sw-level]').textContent=x.level+' · '+x.meaning;find('[data-sw-example]').textContent=x.example;find('[data-sw-translation]').textContent=x.translation;find('[data-sw-contrast]').textContent=x.contrast;
  if(x.lessonId){const b=host.ownerDocument.createElement('button');b.type='button';b.textContent='Открыть связанный урок';b.onclick=()=>goLesson(x.lessonId);card.append(b);}
 }
 function changeGroup(){const g=smallWordGroups.find(x=>x.id===group.value);choice.replaceChildren(option('',g?'Выбери смысл':'Сначала выбери область'));g?.rows.forEach(x=>choice.append(option(x[0],x[1])));choice.disabled=!g;render();}
 group.onchange=changeGroup;choice.onchange=render;
 q('[data-sw-reset]').onclick=()=>{group.value='';changeGroup();group.focus();};
 q('[data-sw-copy]').onclick=async()=>{try{await host.ownerDocument.defaultView.navigator.clipboard.writeText(note.value);status.textContent=' Скопировано.';}catch{note.focus();note.select();status.textContent=' Текст выделен; скопируй вручную.';}};
 render();
 return mountSmallWordContexts(host,{storage});
}
