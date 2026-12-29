import {scoreReading} from './reading-expansion.js?v=15.5.48';

export const readingSkills=[
 ['recognition','Vocabulary Recognition','Попробуй понять два незнакомых слова по соседним фразам, затем проверь себя по списку выражений.',[],['reader-1','reader-16','reader-31']],
 ['comprehension','Reading Comprehension','Сформулируй главную мысль и найди в тексте два предложения, которые её подтверждают.',['recognition'],['reader-1','reader-2']],
 ['speed','Reading Speed','Засеки время первого чтения. После вопросов перечитай текст и сравни, сколько деталей ты сохранил при той же скорости.',['comprehension'],['reader-19','reader-21']],
 ['skimming','Skimming','Быстро прочитай заголовок и начало абзацев. Скажи, о чём текст, и проверь догадку после полного чтения.',['comprehension'],['reader-15','reader-28']],
 ['scanning','Scanning','До чтения выбери одну конкретную деталь: имя, время или место. Найди её и проверь контекст.',['recognition'],['reader-3','reader-26','reader-34']],
 ['inference','Inference','Сделай вывод, которого нет в тексте дословно. Назови слова или события, на которых он основан.',['comprehension'],['reader-5','reader-23','reader-32','reader-38']],
 ['literature','Literature','Выдели значимую деталь и объясни, как она меняет представление о герое или сцене.',['inference'],['The portrait','reader-27','reader-32','reader-33','reader-35']],
 ['academic','Academic Reading','Отдели исследовательский вопрос, результат и ограничения. Перескажи их тремя предложениями.',['skimming','scanning'],['reader-17','reader-29','reader-39']],
 ['critical','Critical Reading','Сформулируй авторский тезис, проверь одно допущение и предложи другое объяснение.',['inference','academic'],['reader-24','reader-30','reader-39']]
].map(([id,title,practice,requires,texts])=>({id,title,practice,requires,texts}));

export function readingSkillEvidence(records,owner,texts,now=Date.now()){
 const evidence=new Map();
 if(!owner)return evidence;
 const byId=new Map(texts.filter(text=>text.id).map(text=>[text.id,text]));
 const byLegacyTitle=new Map(texts.filter(text=>!text.id).map(text=>['Reading · '+text.name,text]));
 for(const row of records){
  if(row.user_id!==owner||row.metadata?.kind!=='reading_studio'||!String(row.content??'').trim())continue;
  const timestamp=Date.parse(row.created_at);
  if(!Number.isFinite(timestamp)||timestamp>now)continue;
  const {reader_id,total,answers,score}=row.metadata;
  const text=reader_id==null?byLegacyTitle.get(row.title):byId.get(reader_id);
  if(!text)continue;
  const key=text.id??text.name;
  const stats=evidence.get(key)??{saved:0,checked:0,last:null,lastCheck:null};
  stats.saved++;
  stats.last=Math.max(stats.last??timestamp,timestamp);
  if(total===text.questions.length&&Number.isInteger(score)&&scoreReading(text.questions,answers)===score){
   stats.checked++;
   if(!stats.lastCheck||timestamp>stats.lastCheck.timestamp)stats.lastCheck={score,total,timestamp};
  }
  evidence.set(key,stats);
 }
 return evidence;
}

export function createReadingSkillTree(host,{texts,escape,openText}){
 const available=new Map(texts.map((text,index)=>[text.id??text.name,{text,index}]));
 const nodes=new Map(readingSkills.map(skill=>[skill.id,skill]));
 let selected='recognition',evidence=null;

 function render(focus){
  const skill=nodes.get(selected);
  const button=(id,selectable=false)=>'<button type="button" data-reading-node="'+id+'"'+
   (selectable?' aria-controls="readingTreeDetail" aria-pressed="'+(id===selected)+'"':'')+'>'+escape(nodes.get(id).title)+'</button>';
  const requirements=skill.requires.length?skill.requires.map(id=>button(id)).join(''):'<span>Начальная тема</span>';
  const activities=skill.texts.map(id=>{
   const entry=available.get(id);
   if(!entry)return '';
   const stats=evidence?.get(id);
   const details=evidence===null?'История пока недоступна.':stats
    ?'Сохранено практик: '+stats.saved+' · С проверкой: '+stats.checked+' · Последняя: '+new Date(stats.last).toLocaleDateString('ru-RU')+
      (stats.lastCheck?' · Последняя проверка: '+stats.lastCheck.score+'/'+stats.lastCheck.total:' · Нет сохранённой проверки')
    :'Сохранённых работ по тексту пока нет.';
   return '<li><button type="button" data-reading-text="'+entry.index+'">'+escape(entry.text.name)+' · '+escape(entry.text.level)+'</button><small data-reading-progress>'+details+'</small></li>';
  }).join('');
  host.innerHTML='<h2>Чтение: связи между темами</h2><p class="muted">Результаты относятся к вопросам по конкретному тексту. Скорость чтения можно засечь самостоятельно.</p>'
   +'<div class="grammar-tree-layout"><div class="grammar-tree-list" role="group" aria-label="Темы чтения">'+readingSkills.map(item=>button(item.id,true)).join('')
   +'</div><article id="readingTreeDetail" class="grammar-tree-detail" tabindex="-1" aria-labelledby="readingTreeTitle"><h3 id="readingTreeTitle">'+escape(skill.title)+'</h3>'
   +'<h4>Предыдущие темы</h4><div class="row">'+requirements+'</div><h4>Задание</h4><p>'+escape(skill.practice)+'</p>'
   +'<ul class="skill-tree-activities">'+activities+'</ul><p data-reading-open-status role="status"></p></article></div>';
  host.querySelectorAll('[data-reading-node]').forEach(node=>node.onclick=()=>{
   selected=node.dataset.readingNode;
   render(node.closest('#readingTreeDetail')?'#readingTreeDetail':'[aria-pressed="true"]');
  });
  host.querySelectorAll('[data-reading-text]').forEach(button=>button.onclick=()=>{
   if(!openText(Number(button.dataset.readingText)))host.querySelector('[data-reading-open-status]').textContent='Дождись завершения сохранения в Читальном зале.';
  });
  if(focus)host.querySelector(focus)?.focus();
 }
 return {
  render,
  update(rows,owner,visible){evidence=readingSkillEvidence(rows,owner,texts);if(visible)render();},
  reset(){evidence=null;selected='recognition';host.replaceChildren();}
 };
}
