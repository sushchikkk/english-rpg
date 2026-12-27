import {chapterGateId} from './epoch-route.js';
import {filterExamHistory} from './exam-journal.js';
import {examReview,reviewPriority} from './grammar-review.js';

export function examCenterOverview({lessons,attempts,ready,isChapterOpen,isLessonOpen,order,now=Date.now()}){
 const current=ready?attempts.filter(attempt=>{
  const date=Date.parse(attempt.created_at);
  return Number.isFinite(date)&&date<=now;
 }):[];
 const byLesson=new Map();
 for(const attempt of current){
  if(!byLesson.has(attempt.exam_id))byLesson.set(attempt.exam_id,[]);
  byLesson.get(attempt.exam_id).push(attempt);
 }
 const passed=new Set(current.filter(attempt=>attempt.passed===true).map(attempt=>attempt.exam_id));
 const byId=new Map(lessons.map(lesson=>[lesson.id,lesson]));
 const grouped=order.flatMap(chapter=>lessons.filter(lesson=>lesson.chapter===chapter&&lesson.boss));
 const cards=grouped.map(lesson=>{
  const open=ready&&isLessonOpen(lesson);
  const inChapter=lessons.filter(item=>item.chapter===lesson.chapter&&!item.boss);
  const chapterOpen=ready&&isChapterOpen(lesson.chapter);
  const pending=ready?inChapter.filter(item=>!passed.has(item.id)):[];
  return {
   lesson,open,pending,total:inChapter.length,
   gate:ready&&!chapterOpen?byId.get(chapterGateId(lesson.chapter,lessons))??null:null,
   status:!ready?'unknown':passed.has(lesson.id)?'passed':open?'available':'locked',
   last:examReview(byLesson.get(lesson.id)??[],now).last
  };
 });
 const reviews=ready?lessons.filter(isLessonOpen)
  .map(l=>({l,m:examReview(byLesson.get(l.id)??[],now)}))
  .filter(({m})=>m.last&&(m.weak||['overdue','today'].includes(m.timing)))
  .sort(reviewPriority).slice(0,3):[];
 return {cards,reviews,history:current};
}

export function mountExamCenter(host,{escape,getState,goLesson,goHistory}){
 const badges={passed:'Пройден',available:'Доступен',locked:'Закрыт',unknown:'Ожидает синхронизации'};
 host.innerHTML='<header class="card"><h1>Экзаменационный центр</h1><p class="muted">Экзамены кампании проверяются сервером. Результаты помогают выбрать следующую тему для подготовки.</p>'
  +'<button type="button" data-ec-history>История попыток</button></header>'
  +'<section class="card"><h2>Экзамены кампании</h2><label>Статус <select data-ec-status><option value="all">Все экзамены</option>'
  +'<option value="available">Доступные</option><option value="passed">Пройденные</option><option value="locked">Закрытые</option></select></label>'
  +'<p class="muted" data-ec-sync role="status"></p><div class="grid" data-ec-cards></div></section>'
  +'<section class="card"><h2>Разбор и повторение</h2><div data-ec-reviews></div></section>'
  +'<section class="card"><h2>Итоги практики</h2><label>Период <select data-ec-days><option value="7">7 дней</option><option value="30">30 дней</option></select></label><div data-ec-recap></div></section>';
 const find=key=>host.querySelector('[data-ec-'+key+']');
 const status=find('status'),cards=find('cards'),days=find('days'),recap=find('recap'),reviews=find('reviews');
 let snapshot=null;
 const date=value=>new Date(value).toLocaleDateString('ru-RU');
 const link=(lesson,label)=>'<button type="button" data-ec-lesson="'+escape(lesson.id)+'">'+escape(label)+'</button>';
 function bind(element){
  element.querySelectorAll('[data-ec-lesson]').forEach(button=>button.onclick=()=>goLesson(button.dataset.ecLesson));
 }
 function renderCards(){
  const visible=snapshot?.cards.filter(card=>status.value==='all'||card.status===status.value)??[];
  cards.innerHTML=visible.map(({lesson,open,pending,total,gate,status,last})=>{
   const threshold=Math.ceil(lesson.questions.length*.8);
   const lock=gate?'<p>Сначала пройди '+escape(gate.title)+'.</p>'+link(gate,'Открыть условие'):
    status==='locked'&&pending.length?'<p>Осталось проверок главы: '+pending.length+'.</p>'+link(pending[0],'Открыть следующую проверку'):'';
   return '<article class="record exam-center-card" data-ec-card="'+escape(lesson.id)+'"><h3>'+escape(lesson.title)+'</h3>'
    +'<p class="muted">'+escape(lesson.level)+' · '+badges[status]+'</p><p>'+lesson.questions.length+' вопросов · порог '+threshold+'/'+lesson.questions.length+'</p>'
    +(status!=='unknown'?'<p>Проверки главы: '+(total-pending.length)+'/'+total+'</p>':'')
    +(last?'<p>Последняя попытка: '+escape(String(last.score))+'/'+escape(String(last.total))+' · '+date(last.created_at)+'</p>':'')
    +lock+link(lesson,open?'Открыть экзамен':'Посмотреть теорию')+'</article>';
  }).join('')||'<p class="muted">По этому фильтру экзаменов нет.</p>';
  bind(cards);
 }
 function renderRecap(){
  if(!snapshot?.ready){recap.textContent='Итоги появятся после синхронизации.';return;}
  const summary=filterExamHistory(snapshot.history,snapshot.lessons,{days:days.value},snapshot.now);
  recap.innerHTML='<div class="rpg-metrics">'+[
   [summary.entries.length,'Сохранённых попыток'],[summary.lessons,'Разных проверок'],
   [summary.passed,'Пройденных попыток'],[summary.perfect,'Без ошибок']
  ].map(([value,label])=>'<div class="rpg-metric"><b>'+value+'</b><small>'+label+'</small></div>').join('')+'</div>';
 }
 function render(){
  const state=getState(),now=Date.now();
  snapshot={...examCenterOverview({...state,now}),ready:state.ready,lessons:state.lessons,now};
  find('sync').textContent=state.ready?'Для допуска к экзамену нужны проверки главы и доступ к ней.':'Статусы загрузятся после синхронизации.';
  renderCards();
  renderRecap();
  reviews.innerHTML=snapshot.reviews.length?snapshot.reviews.map(({l,m})=>'<div class="quest"><div><b>'+escape(l.title)+'</b><p>'
   +(m.weak?'Есть ошибки в последней проверке':'Наступил срок повторения')+' · '+escape(String(m.last.score))+'/'+escape(String(m.last.total))
   +'</p></div>'+link(l,'Повторить урок')+'</div>').join('')
   :'<p class="muted">'+(state.ready?'У доступных уроков пока нет проверок к повторению.':'Рекомендации появятся после синхронизации.')+'</p>';
  bind(reviews);
 }
 status.onchange=renderCards;
 days.onchange=renderRecap;
 find('history').onclick=goHistory;
 return {render,reset(){snapshot=null;status.value='all';days.value='7';find('sync').textContent='';cards.replaceChildren();recap.replaceChildren();reviews.replaceChildren();}};
}
