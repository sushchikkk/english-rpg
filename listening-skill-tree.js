// Dictation scores describe matching words. Comprehension checks remain local to the exercise.
export const listeningSkills=[
 ['words','Word Recognition','На первом прослушивании запиши только слова, которые узнал. На втором найди их границы.',[],'First morning','front-desk'],
 ['connected','Connected Speech','Послушай по предложениям. Отметь места, где конец одного слова звучит слитно с началом следующего.',['words'],'A neighbour on the phone'],
 ['contractions','Contractions','Запиши сокращённые формы, которые услышишь. После проверки восстанови полные формы.',['words'],'A missed train','borrowed-bike'],
 ['reductions','Reductions','Отметь короткие служебные слова. Их часто произносят слабее главных слов фразы. Сравни со своим чтением вслух.',['connected','contractions'],'A briefing on a delayed opening'],
 ['speed','Speech Speed','Сначала послушай на обычной скорости, потом выбери 1.15× и перескажи основную мысль.',['connected'],'Cinema queue instructions','ticket-choice-voice'],
 ['accents','Accents','Сравни две озвучки браузера, если доступны оба голоса. Запиши одно услышанное различие.',['words'],'An interview about repair'],
 ['intonation','Intonation','Найди слово, на котором голос делает акцент. Повтори фразу, меняя главное слово и смысл.',['connected'],'The apartment visit'],
 ['comprehension','Listening Comprehension','Выдели главную мысль и две детали, прежде чем открыть оригинал.',['words'],null,'appointment-change'],
 ['inference','Inference','Отметь, что сказано прямо, и сформулируй, какой вывод следует из услышанного.',['comprehension'],'The survey and the silence','quiet-recommendation'],
 ['dictation','Dictation','Запиши фрагмент на слух, сравни с оригиналом и снова прослушай предложение с пропуском.',['words','connected'],'A voice message from the shop']
].map(([id,title,practice,requires,dictation,comprehension])=>({id,title,practice,requires,dictation,comprehension}));

export function listeningSkillEvidence(records,owner,dictations,now=Date.now()){
 const evidence=new Map();
 if(!owner)return evidence;
 const known=new Map(dictations.map(item=>[item.name,item.text]));
 for(const row of records){
  if(row.user_id!==owner||row.metadata?.kind!=='dictation'||!String(row.content??'').trim())continue;
  const name=row.metadata.exercise_name??(typeof row.title==='string'&&row.title.startsWith('Dictation · ')?row.title.slice('Dictation · '.length):null);
  const timestamp=Date.parse(row.created_at),score=row.metadata.score;
  if(!known.has(name)||known.get(name)!==row.metadata.reference||!Number.isFinite(timestamp)||timestamp>now||!Number.isInteger(score)||score<0||score>100)continue;
  const stats=evidence.get(name)??{count:0,last:0,score:null};
  stats.count++;
  if(stats.score===null||timestamp>stats.last){stats.last=timestamp;stats.score=score;}
  evidence.set(name,stats);
 }
 return evidence;
}

export function createListeningSkillTree(host,{dictations,comprehension,escape,openExercise}){
 const dictationByName=new Map(dictations.map((item,index)=>[item.name,{item,index}]));
 const comprehensionById=new Map(comprehension.map(item=>[item.id,item]));
 const nodes=new Map(listeningSkills.map(skill=>[skill.id,skill]));
 let selected='words',evidence=null;

 function render(focus){
  const skill=nodes.get(selected);
  const dictation=dictationByName.get(skill.dictation);
  const exercise=comprehensionById.get(skill.comprehension);
  const stats=evidence?.get(skill.dictation);
  const button=(id,selectable=false)=>'<button type="button" data-listening-node="'+id+'"'+
   (selectable?' aria-controls="listeningTreeDetail" aria-pressed="'+(id===selected)+'"':'')+'>'+escape(nodes.get(id).title)+'</button>';
  const prerequisites=skill.requires.length?skill.requires.map(id=>button(id)).join(''):'<span>Начальная тема</span>';
  const progress=evidence===null?'История диктанта пока недоступна.':stats
   ?'Сохранено попыток: '+stats.count+' · Последняя: '+new Date(stats.last).toLocaleDateString('ru-RU')+' · Совпадение слов: '+stats.score+'%'
   :'Сохранённых попыток по этому диктанту пока нет.';
  host.innerHTML='<h2>Аудирование: связи между темами</h2><p class="muted">Упражнения используют озвучку браузера. По диктантам видна история совпадений слов. Проверка понимания показывает результат внутри упражнения.</p>'
   +'<div class="grammar-tree-layout"><div class="grammar-tree-list" role="group" aria-label="Темы аудирования">'+listeningSkills.map(item=>button(item.id,true)).join('')
   +'</div><article id="listeningTreeDetail" class="grammar-tree-detail" tabindex="-1" aria-labelledby="listeningTreeTitle"><h3 id="listeningTreeTitle">'+escape(skill.title)+'</h3>'
   +'<h4>Предыдущие темы</h4><div class="row">'+prerequisites+'</div><h4>На что обратить внимание</h4><p>'+escape(skill.practice)+'</p>'
   +'<ul class="skill-tree-activities">'
   +(dictation?'<li><button type="button" data-listening-dictation>Диктант · '+escape(dictation.item.name)+' · '+escape(dictation.item.level)+'</button><small data-listening-progress>'+progress+'</small></li>':'')
   +(exercise?'<li><button type="button" data-listening-comprehension>Понимание · '+escape(exercise.title)+' · '+escape(exercise.level)+'</button></li>':'')
   +'</ul><p data-listening-open-status role="status"></p></article></div>';
  host.querySelectorAll('[data-listening-node]').forEach(node=>node.onclick=()=>{
   selected=node.dataset.listeningNode;
   render(node.closest('#listeningTreeDetail')?'#listeningTreeDetail':'[aria-pressed="true"]');
  });
  host.querySelector('[data-listening-dictation]')?.addEventListener('click',()=>{
   if(!openExercise('dictation',dictation.index))host.querySelector('[data-listening-open-status]').textContent='Дождись завершения сохранения диктанта.';
  });
  host.querySelector('[data-listening-comprehension]')?.addEventListener('click',()=>openExercise('comprehension',exercise.id));
  if(focus)host.querySelector(focus)?.focus();
 }
 return {
  render,
  update(rows,owner,visible){evidence=listeningSkillEvidence(rows,owner,dictations);if(visible)render();},
  reset(){evidence=null;selected='words';host.replaceChildren();}
 };
}
