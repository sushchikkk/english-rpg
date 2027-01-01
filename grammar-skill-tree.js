import {examReview, questionHistory} from './grammar-review.js';
import {writingQuests} from './writing-workshop.js?v=15.5.120';
import {masteryStages} from './mastery-evidence.js?v=15.5.57';

export const grammarSkillArticles={
 sentence:'word-order',order:'word-order',auxiliaries:'questions',forms:'verb-forms',
 tenses:'perfect',questions:'questions',negatives:'negatives',articles:'articles',
 prepositions:'prepositions',pronouns:'pronouns',quantifiers:'quantifiers',modality:'modality',
 conditionals:'conditionals',passive:'passive',relatives:'relatives',reported:'reported',
 patterns:'verb-patterns',participles:'participles',syntax:'inversion'
};

// Transfer a grammar topic into a complete, original piece of writing. Only list
// quests whose actual rubric covers the topic; no extra XP or prerequisite gate.
export const grammarWritingQuests={
 sentence:['first-day-market','model-volunteer-shift-questions'],order:['model-volunteer-shift-questions','model-record-shop-message'],
 auxiliaries:['model-volunteer-shift-questions'],forms:['first-day-market','model-borrowed-camera'],
 tenses:['model-borrowed-camera','timeline-market-opening'],questions:['model-volunteer-shift-questions','model-record-shop-message','model-trainee-information'],
 negatives:['model-volunteer-shift-questions'],articles:['focus-small-words-city'],prepositions:['focus-small-words-city','model-time-window'],
 pronouns:['model-collectors-fair-stock'],quantifiers:['model-collectors-fair-stock'],
 modality:['model-cinema-evening','model-collectors-market-conditions'],conditionals:['model-collectors-market-conditions','model-shipping-delay'],
 passive:['model-arcade-restoration-clauses','model-volunteer-shift-questions','model-shipping-delay'],relatives:['focus-cohesion-mystery'],
 reported:['model-community-radio-briefing','model-record-shop-message'],patterns:['focus-verb-patterns-habit','model-community-exhibit'],
 participles:['model-arcade-restoration-clauses','focus-cohesion-mystery'],syntax:['model-exhibition-evidence']
};
// Each prerequisite is a study recommendation. Campaign access still uses its own rules.
export const grammarSkills = [
 ['sentence','Sentence Structure','Собрать фразу из подлежащего, сказуемого и дополнения.','0-3',[]],
 ['order','Word Order','Выбрать порядок слов для утверждения и вопроса.','0-4',['sentence']],
 ['auxiliaries','Auxiliary Verbs','Выбрать be или do для базового вопроса.','0-4',['sentence']],
 ['forms','Verb Forms','Подобрать форму глагола в настоящем времени.','7-0',['sentence']],
 ['tenses','Tenses','Выбрать время по контексту и отношению между событиями.','2-0',['forms','auxiliaries']],
 ['questions','Questions','Задать общий или специальный вопрос.','0-4',['order','auxiliaries']],
 ['negatives','Negatives','Построить отрицание в настоящем времени.','7-0',['auxiliaries','forms']],
 ['articles','Articles','Выбрать a/an, the или нулевой артикль по смыслу.','7-5',['sentence']],
 ['prepositions','Prepositions','Выбрать предлог в контексте места и движения.','7-8',['sentence']],
 ['pronouns','Pronouns','Выбрать местоимение для подлежащего.','0-3',[]],
 ['quantifiers','Quantifiers','Выразить количество с исчисляемыми и неисчисляемыми существительными.','7-4',['articles']],
 ['modality','Modality','Выразить возможность, просьбу и обязанность.','7-7',['forms','questions']],
 ['conditionals','Conditionals','Различать реальные и гипотетические условия.','2-1',['tenses','modality']],
 ['passive','Passive Voice','Перенести внимание с исполнителя на действие или результат.','2-2',['tenses','forms']],
 ['relatives','Relative Clauses','Добавить определительное придаточное и выбрать пунктуацию.','2-4',['order','pronouns']],
 ['reported','Reported Speech','Передать слова и вопросы другого человека.','2-3',['tenses','questions']],
 ['patterns','Gerund and Infinitive','Выбрать форму на -ing или инфинитив после глагола.','7-9',['forms']],
 ['participles','Participle Clauses','Сокращать придаточные, сохраняя связь с подлежащим.','2-4',['relatives','forms']],
 ['syntax','Advanced Syntax','Применять инверсию и выделительные конструкции.','3-0',['participles','order']]
].map(([id,title,description,lesson,requires])=>({id,title,description,lessonId:'campaign-'+lesson,requires}));

export function grammarSkillDetail(lesson, attempts, now) {
 const relevant = attempts.filter(attempt=>attempt.exam_id===lesson.id);
 const review = examReview(relevant,now);
 const history = relevant.filter(attempt=>{
  const timestamp=Date.parse(attempt.created_at);
  return Number.isFinite(timestamp)&&timestamp<=now&&Number(attempt.total)>0;
 })
  .sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 return {review,history,mistakes:questionHistory(lesson,relevant,now)};
}

export function createGrammarSkillTree(host, {escape, getState, getEvidence, goLesson, goReference, goHistory, goWritingQuest}) {
 const byId = new Map(grammarSkills.map(skill=>[skill.id,skill]));
 const writingById=new Map(writingQuests.map(q=>[q.id,q]));
 let selected = 'sentence';
 const date = value=>value ? new Date(value).toLocaleDateString('ru-RU') : '—';
 function render(focus) {
  const {lessons,attempts,ready,isOpen} = getState();
  const skill = byId.get(selected);
  const lesson = lessons.find(item=>item.id===skill.lessonId);
  if (!lesson) return;
  const {review,history,mistakes} = grammarSkillDetail(lesson,ready?attempts:[],Date.now());
  const stage = ready ? masteryStages[getEvidence(lesson,history).level] : 'История проверок недоступна';
  const nodeButton = (id, label)=>'<button type="button" data-grammar-node="'+id+'">'+escape(label)+'</button>';
  const requirements = skill.requires.length ? skill.requires.map(id=>nodeButton(id,byId.get(id).title)).join('') : '<span>Начальная тема</span>';
  const writingOptions=(grammarWritingQuests[skill.id]??[]).map(id=>writingById.get(id)).filter(Boolean);
  const writing=goWritingQuest&&writingOptions.length?'<h4>Применить тему в своём тексте</h4><p class="muted">Один связный текст, затем самостоятельная редактура и разбор ошибок. Не отдельная проверка на XP.</p><ul class="skill-tree-activities">'+writingOptions.map(q=>'<li><button type="button" data-grammar-writing="'+q.id+'">'+escape(q.title)+'</button><small class="muted">'+escape(q.level)+' · '+q.min+'–'+q.max+' слов</small></li>').join('')+'</ul><p data-grammar-writing-status role="status"></p>':'';
  const historyList = history.slice(0,5).map(attempt=>'<li>'+date(attempt.created_at)+' · '+escape(String(attempt.score))+'/'+escape(String(attempt.total))+'</li>').join('');
  const errors = [...mistakes].sort((a,b)=>b.mistakes-a.mistakes).slice(0,3).map(item=>
   '<li>'+escape(item.question.prompt)+' · ошибок: '+item.mistakes+' · '+(item.unresolved?'разобрать':'есть верный повтор')+'</li>').join('');
  host.innerHTML='<h2>Грамматика: связи между темами</h2><p class="muted">Предыдущие темы помогают подготовиться к уроку. История и ступень относятся к связанному модулю и могут быть общими для нескольких узлов.</p>'
   +'<div class="grammar-tree-layout"><div class="grammar-tree-list" role="group" aria-label="Темы грамматики">'+grammarSkills.map(item=>
    '<button type="button" aria-pressed="'+(item.id===selected)+'" aria-controls="grammarTreeDetail" data-grammar-node="'+item.id+'">'+escape(item.title)+'</button>').join('')
   +'</div><article id="grammarTreeDetail" class="grammar-tree-detail" tabindex="-1" aria-labelledby="grammarTreeTitle"><h3 id="grammarTreeTitle">'+escape(skill.title)+'</h3><p>'+escape(skill.description)+'</p>'
   +'<p class="muted">'+escape(lesson.level)+' · Освоение модуля: '+escape(stage)+'</p><h4>Предыдущие темы</h4><div class="row">'+requirements+'</div>'
   +'<h4>Связанный урок и задания</h4><p>'+escape(lesson.title)+' · '+lesson.questions.length+' контрольных вопросов</p>'
   +'<div class="row"><button type="button" data-grammar-lesson>'+(isOpen(lesson)?'Открыть урок и задания':'Открыть теорию')+'</button>'
   +'<button type="button" data-grammar-reference>Статья в энциклопедии</button></div>'
   +writing+'<p>Последняя проверка: '+date(review.last?.created_at)+' · Следующее повторение проверки: '+date(review.dueAt)+'</p>'
   +'<details><summary>История проверок ('+history.length+')</summary>'+(historyList?'<ul>'+historyList+'</ul><button type="button" data-grammar-history>Журнал экзаменов</button>':'<p class="muted">'+(ready?'Сохранённых попыток пока нет.':'Историю пока не удалось загрузить.')+'</p>')+'</details>'
   +'<details><summary>Частые ошибки модуля</summary>'+(errors?'<ul>'+errors+'</ul>':'<p class="muted">Нет доступных данных об ошибках в отдельных вопросах.</p>')+'</details>'
   +'<details><summary>Условия освоения</summary><p>Для начального подтверждения пройди серверную проверку. Для закрепления выполни отложенное упражнение, если оно доступно для этого модуля. Mastered требует максимального результата последней проверки, двух отложенных повторений по затронутым конструкциям и верных ответов по теме в полном смешанном раунде в другой день.</p></details></article></div>';
  host.querySelectorAll('[data-grammar-node]').forEach(button=>button.onclick=()=>{
   selected=button.dataset.grammarNode;
   render(button.closest('#grammarTreeDetail')?'detail':'node');
  });
  host.querySelector('[data-grammar-lesson]').onclick=()=>goLesson(lesson.id);
  host.querySelector('[data-grammar-reference]').onclick=()=>goReference(grammarSkillArticles[skill.id]);
  host.querySelectorAll('[data-grammar-writing]').forEach(button=>button.onclick=()=>{
   if(!goWritingQuest(button.dataset.grammarWriting))host.querySelector('[data-grammar-writing-status]').textContent='Квест ещё сохраняется. Открой его после завершения сохранения.';
  });
  host.querySelector('[data-grammar-history]')?.addEventListener('click',goHistory);
  if(focus==='detail') host.querySelector('#grammarTreeDetail').focus();
  if(focus==='node') host.querySelector('[aria-pressed="true"]').focus();
 }
 return {render,reset(){selected='sentence';host.replaceChildren();}};
}
