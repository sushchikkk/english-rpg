import {productionEvidence} from './production-evidence.js';
import {writingQuests} from './writing-workshop.js?v=15.5.120';

export const writingSkills=[
 ['sentences','Sentence Accuracy','Проверить глагол, согласование и порядок слов в каждом предложении.',[],['first-day-market','platform-three','model-volunteer-shift-questions','model-trainee-information']],
 ['paragraphs','Paragraph Structure','Дать каждому абзацу одну функцию и расположить абзацы в читаемом порядке.',['sentences'],['missing-sketchbook','midnight-exhibition']],
 ['coherence','Coherence','Связать события и идеи так, чтобы читатель мог проследить ход мысли.',['paragraphs'],['timeline-lost-library-pass','timeline-studio-documentary','model-shipping-delay']],
 ['cohesion','Cohesion','Сделать ссылки, переходы и местоимения однозначными.',['paragraphs','coherence'],['midnight-exhibition','archive-of-tomorrow','focus-cohesion-mystery','model-arcade-restoration-clauses','model-collectors-fair-stock']],
 ['vocabulary','Vocabulary Range','Подбирать точные существительные, глаголы и устойчивые сочетания.',['sentences'],['missing-sketchbook','museum-labels','focus-small-words-city']],
 ['grammar','Grammar Range','Выбирать времена, модальность и придаточные по смыслу.',['sentences'],['timeline-market-opening','public-space-at-night','focus-small-words-city','focus-verb-patterns-habit','model-borrowed-camera','model-community-exhibit','model-record-shop-message','model-vintage-repair','model-collectors-market-conditions','model-arcade-restoration-clauses','model-time-window','model-community-radio-briefing','model-volunteer-shift-questions','model-collectors-fair-stock','model-exhibition-evidence','model-trainee-information','model-shipping-delay']],
 ['register','Register','Менять тон текста в зависимости от адресата и цели.',['sentences','paragraphs'],['rental-repair-dialogue','museum-labels','model-cinema-evening','model-community-radio-briefing','model-trainee-information','model-shipping-delay']],
 ['style','Style','Писать ясно и управлять деталями, длиной фраз и акцентами.',['register','vocabulary'],['festival-aftercare','city-memory','model-exhibition-evidence']],
 ['argument','Argumentation','Дать тезис, обосновать его и ответить на реальное возражение.',['coherence','cohesion'],['market-proposal','repair-or-replace']],
 ['editing','Editing','Сравнить две версии и объяснить содержательные и языковые правки.',['sentences','cohesion'],['source-library-evidence','source-mural-debate']]
].map(([id,title,description,requires,quests])=>({id,title,description,requires,quests}));

export function writingSkillEvidence(records,owner,now=Date.now()){
 const byQuest=new Map();
 if(!owner)return byQuest;
 const owned=records.filter(row=>row.user_id===owner);
 for(const {row,day,revised,timestamp} of productionEvidence(owned,'writing','all',now).entries){
  const questId=row.metadata.quest_id;
  const stage=row.metadata.stage;
  if(stage!=='draft'&&stage!=='revision')continue;
  if(!byQuest.has(questId))byQuest.set(questId,[]);
  byQuest.get(questId).push({day,revised,timestamp,commented:Boolean(String(row.correction??'').trim())});
 }
 return byQuest;
}

// Saved versions are practice evidence, not a mastery score. Prefer a draft needing
// revision, then an unfamiliar quest; do not make a recommendation before synchronization.
export function writingQuestProgress(questIds,evidence){
 const quests=questIds.map(id=>{
  const versions=evidence?.get(id)??[];
  const latest=versions.reduce((current,entry)=>!current||entry.timestamp>current.timestamp?entry:current,null);
  const state=evidence===null?'unknown':latest?.revised?'revised':latest?'draft':'new';
  return {id,state,versions:versions.length};
 });
 const next=evidence===null?null:quests.find(q=>q.state==='draft')??quests.find(q=>q.state==='new')??null;
 return {quests,next};
}

export function createWritingSkillTree(host,{escape,openQuest,goHistory}){
 const quests=new Map(writingQuests.map(quest=>[quest.id,quest]));
 const nodes=new Map(writingSkills.map(skill=>[skill.id,skill]));
 let selected=writingSkills[0].id, evidence=null;

 function render(focus){
  const skill=nodes.get(selected);
  const entries=skill.quests.flatMap(id=>(evidence?.get(id)??[]).map(entry=>({...entry,id})))
   .sort((a,b)=>b.timestamp-a.timestamp);
  const nodeButton=(id,selectable=false)=>'<button type="button" data-writing-node="'+id+'"'+
   (selectable?' aria-controls="writingTreeDetail" aria-pressed="'+(id===selected)+'"':'')+'>'+escape(nodes.get(id).title)+'</button>';
  const requirements=skill.requires.length?skill.requires.map(id=>nodeButton(id)).join(''):'<span>Начальная тема</span>';
  const plan=writingQuestProgress(skill.quests,evidence);
  const stateLabel={unknown:'Ждём синхронизацию',new:'Ещё нет сохранённых работ',draft:'Последняя версия — черновик',revised:'Последняя версия — редактура'};
  const available=plan.quests.map(({id,state,versions})=>{
   const quest=quests.get(id);
   return '<li><button type="button" data-writing-quest="'+id+'">'+escape(quest.title)+' · '+escape(quest.level)+'</button>'+
    '<small class="muted" data-writing-state="'+state+'">'+stateLabel[state]+(versions?' · Версий: '+versions:'')+'</small></li>';
  }).join('');
  const next=plan.next?'Следующий шаг: '+escape(quests.get(plan.next.id).title)+
   (plan.next.state==='draft'?' — перечитай и сохрани редактуру.':' — начни черновик.')
   :evidence===null?'':'Последняя версия каждого квеста — редактура. Проверь комментарии или попробуй написать заново.';

  const progress=evidence===null?'История письменных работ пока недоступна.':entries.length
   ?'Сохранено версий: '+entries.length+' · Дней практики: '+new Set(entries.map(entry=>entry.day)).size+
    ' · После редактуры: '+entries.filter(entry=>entry.revised).length+
    ' · С комментариями: '+entries.filter(entry=>entry.commented).length
   :'Сохранённых работ по связанным квестам пока нет.';
  const recent=entries.slice(0,5).map(({id,day,revised,commented})=>
   '<li><time datetime="'+day+'">'+day+'</time> · '+escape(quests.get(id).title)+
   (revised?' · Редактура':' · Черновик')+(commented?' · Есть комментарий':'')+'</li>').join('');

  host.innerHTML='<h2>Письмо: связи между темами</h2><p class="muted">Счётчики показывают сохранённые версии связанных квестов. Одна работа может относиться к нескольким темам. Качество текста оценивается при разборе.</p>'
   +'<div class="grammar-tree-layout"><div class="grammar-tree-list" role="group" aria-label="Темы письма">'+writingSkills.map(item=>nodeButton(item.id,true)).join('')
   +'</div><article id="writingTreeDetail" class="grammar-tree-detail" tabindex="-1" aria-labelledby="writingTreeTitle"><h3 id="writingTreeTitle">'+escape(skill.title)+'</h3>'
   +'<p>'+escape(skill.description)+'</p><p data-writing-progress>'+progress+'</p><h4>Предыдущие темы</h4><div class="row">'+requirements+'</div>'
   +'<h4>Письменные квесты</h4><p data-writing-next>'+next+'</p><ul class="skill-tree-activities">'+available+'</ul><p data-writing-open-status role="status"></p>'
   +(recent?'<details><summary>Последние сохранённые версии</summary><ul>'+recent+'</ul><button type="button" data-writing-history>Журнал письма</button></details>':'')
   +'<details><summary>Как проверить результат</summary><p>Напиши черновик, проверь цель темы и сохрани исправленную версию. При разборе отметь одну повторяющуюся ошибку и проверь, исправлена ли она в следующей работе. В этом разделе доступны даты сохранения. Интервал повторения письма не рассчитывается автоматически.</p></details></article></div>';

  host.querySelectorAll('[data-writing-node]').forEach(button=>button.onclick=()=>{
   selected=button.dataset.writingNode;
   render(button.closest('#writingTreeDetail')?'#writingTreeDetail':'[aria-pressed="true"]');
  });
  host.querySelectorAll('[data-writing-quest]').forEach(button=>button.onclick=()=>{
   if(!openQuest(button.dataset.writingQuest))host.querySelector('[data-writing-open-status]').textContent='Квест ещё сохраняется. Открой задание после завершения сохранения.';
  });
  host.querySelector('[data-writing-history]')?.addEventListener('click',goHistory);
  if(focus)host.querySelector(focus)?.focus();
 }
 return {
  render,
  update(rows,owner,visible){evidence=writingSkillEvidence(rows,owner);if(visible)render();},
  reset(){evidence=null;selected=writingSkills[0].id;host.replaceChildren();}
 };
}
