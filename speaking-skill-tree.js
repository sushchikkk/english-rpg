import {productionEvidence} from './production-evidence.js';

export const speakingSkills=[
 ['fluency','Fluency','Ответь вслух без конспекта. Если нужна пауза, закончи мысль короткой фразой и продолжай.',['interaction'],['A weekend with visitors','An unexpected change of plans']],
 ['accuracy','Accuracy','После ответа проверь времена и порядок слов. Затем ответь заново, сохранив смысл.',['interaction'],['Finding a place to live','Returning a difficult purchase','A misunderstanding at work','A first conversation with a recruiter']],
 ['pronunciation','Pronunciation','Выбери три слова из вопросов. Прослушай образец, произнеси их в своих фразах и сравни запись на слух.',[],['At a café','At the ticket window']],
 ['intonation','Intonation','Произнеси вопрос, уточнение и подтверждение. Прослушай запись и проверь ударение главного слова.',['pronunciation'],['Asking for directions','A parcel at the wrong address']],
 ['interaction','Interaction','Ответь на реплику, задай встречный вопрос и подтверди, что понял ответ.',[],['Meeting someone','Finding a place to live','At a municipal appointment','Serving a customer at a counter','A first conversation with a recruiter']],
 ['storytelling','Storytelling','Расскажи о событии: обстановка, поворот, результат. В конце добавь, что изменилось.',['accuracy','fluency'],['A new job','A second-hand discovery','A discrepancy on a delivery note']],
 ['argumentation','Argumentation','Назови позицию, приведи пример и ответь на самое существенное возражение.',['accuracy','interaction'],['Films and technology','A proposal challenged','A game tournament with a disputed rule','Explaining an automation to a nontechnical colleague']],
 ['spontaneous','Spontaneous Speech','Начни отвечать сразу после вопроса. Если аргумент меняется, сформулируй новое решение вслух.',['fluency','interaction'],['An unexpected change of plans','A difficult editorial decision']],
 ['strategies','Conversational Strategies','Уточни неоднозначность, перефразируй сказанное и проверь, о чём удалось договориться.',['interaction','intonation'],['Returning a difficult purchase','The community repair workshop','Choosing a phone plan','At a municipal appointment','Clarifying a shift before agreeing','Learning a new task on the first day']]
].map(([id,title,task,requires,scenarios])=>({id,title,task,requires,scenarios}));

export function speakingSkillEvidence(records,owner,scenarioTitles,now=Date.now()){
 const evidence=new Map();
 if(!owner)return evidence;
 const known=new Set(scenarioTitles);
 for(const {row,day,kind} of productionEvidence(records.filter(row=>row.user_id===owner),'speaking','all',now).entries){
  if(kind!=='roleplay')continue;
  const title=row.metadata.scenario_title??(typeof row.title==='string'&&row.title.startsWith('Roleplay · ')?row.title.slice('Roleplay · '.length):null);
  if(!known.has(title))continue;
  if(!evidence.has(title))evidence.set(title,[]);
  evidence.get(title).push({day,commented:Boolean(String(row.correction??'').trim())});
 }
 return evidence;
}

export function createSpeakingSkillTree(host,{scenarios,escape,openScenario,goHistory}){
 const available=new Map(scenarios.map((scenario,index)=>[scenario.title,{scenario,index}]));
 const nodes=new Map(speakingSkills.map(skill=>[skill.id,skill]));
 let selected='interaction',evidence=null;

 function render(focus){
  const skill=nodes.get(selected);
  const entries=skill.scenarios.flatMap(title=>evidence?.get(title)??[]);
  const nodeButton=(id,selectable=false)=>'<button type="button" data-speaking-node="'+id+'"'+
   (selectable?' aria-controls="speakingTreeDetail" aria-pressed="'+(id===selected)+'"':'')+'>'+escape(nodes.get(id).title)+'</button>';
  const prerequisites=skill.requires.length?skill.requires.map(id=>nodeButton(id)).join(''):'<span>Начальная тема</span>';
  const scenariosMarkup=skill.scenarios.map(title=>{
   const item=available.get(title);
   if(!item)return '';
   const rows=evidence?.get(title)??[];
   const status=evidence===null?'История пока недоступна':rows.length
    ?'Заметок: '+rows.length+' · Последняя: '+rows[0].day:'Сохранённых заметок пока нет';
   return '<li><button type="button" data-speaking-scenario="'+item.index+'">'+escape(title)+' · '+escape(item.scenario.level)+'</button><small class="muted">'+status+'</small></li>';
  }).join('');
  const progress=evidence===null?'История связанных сценариев пока недоступна':entries.length
   ?'Сохранено заметок: '+entries.length+' · Дней с заметками: '+new Set(entries.map(entry=>entry.day)).size+
    ' · С комментариями: '+entries.filter(entry=>entry.commented).length
   :'Сохранённых заметок по связанным сценариям пока нет.';
  host.innerHTML='<h2>Устная речь: связи между темами</h2><p class="muted">Здесь учитываются заметки к связанным сценариям. Одна заметка может относиться к нескольким темам. Произношение, беглость и интонацию проверяй на слух или с преподавателем.</p>'
   +'<div class="grammar-tree-layout"><div class="grammar-tree-list" role="group" aria-label="Темы устной речи">'+speakingSkills.map(item=>nodeButton(item.id,true)).join('')
   +'</div><article id="speakingTreeDetail" class="grammar-tree-detail" tabindex="-1" aria-labelledby="speakingTreeTitle"><h3 id="speakingTreeTitle">'+escape(skill.title)+'</h3>'
   +'<p>'+escape(skill.task)+'</p><p data-speaking-progress>'+progress+'</p><h4>Предыдущие темы</h4><div class="row">'+prerequisites+'</div>'
   +'<h4>Разговорные сценарии</h4><ul class="skill-tree-activities">'+scenariosMarkup+'</ul><p data-speaking-open-status role="status"></p>'
   +(entries.length?'<button type="button" data-speaking-history>Журнал устной практики</button>':'')
   +'</article></div>';
  host.querySelectorAll('[data-speaking-node]').forEach(button=>button.onclick=()=>{
   selected=button.dataset.speakingNode;
   render(button.closest('#speakingTreeDetail')?'#speakingTreeDetail':'[aria-pressed="true"]');
  });
  host.querySelectorAll('[data-speaking-scenario]').forEach(button=>button.onclick=()=>{
   if(!openScenario(Number(button.dataset.speakingScenario)))host.querySelector('[data-speaking-open-status]').textContent='Заметки ещё сохраняются. Открой сценарий после завершения сохранения.';
  });
  host.querySelector('[data-speaking-history]')?.addEventListener('click',goHistory);
  if(focus)host.querySelector(focus)?.focus();
 }
 return {
  render,
  update(rows,owner,visible){evidence=speakingSkillEvidence(rows,owner,available.keys());if(visible)render();},
  reset(){evidence=null;selected='interaction';host.replaceChildren();}
 };
}
