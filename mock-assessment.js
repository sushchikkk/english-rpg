import {productionAssessmentTasks} from './production-assessment-tasks.js?v=15.5.117';

const steps=[
 ['language','Грамматика и лексика','Входная диагностика'],
 ['reading','Чтение','Тест на понимание текста'],
 ['listening','Аудирование','Тест на понимание речи'],
 ['writing','Письмо','Письменная работа для разбора'],
 ['speaking','Устная речь','Устное задание и заметки для разбора']
];

export function mockAssessmentOverview({band,owner,placement,reading,listening,records,now=Date.now()}){
 const scores=(entry)=>{
  if(!entry||!Number.isFinite(entry.at)||entry.at>now)return null;
  return entry.bands.find(item=>item.band===band)??null;
 };
 const language=scores(placement);
 const results={language:language?{...language,at:placement.at}:null};
 for(const [kind,entry] of [['reading',reading],['listening',listening]]){
  const score=scores(entry);
  results[kind]=score?{...score,at:entry.at}:null;
 }
 for(const skill of ['writing','speaking']){
  const task=productionAssessmentTasks.find(task=>task.skill===skill&&task.band===band);
  let latest=null;
  if(owner&&records&&task)for(const row of records){
   const at=Date.parse(row.created_at);
   if(row.user_id!==owner||row.metadata?.kind!==skill+'_assessment'||row.metadata.task_id!==task.id||
    row.metadata.band!==band||!Number.isFinite(at)||at>now||!String(row.content??'').trim())continue;
   if(!latest||at>latest.at)latest={at,commented:Boolean(String(row.correction??'').trim())};
  }
  results[skill]=latest;
 }
 return {
  results,completed:Object.values(results).filter(Boolean).length,
  productionReady:records!==null
 };
}

export function mountMockAssessment(host,{getDiagnostics,openStep}){
 const doc=host.ownerDocument;
 host.innerHTML='<div class="card"><h2>Пробный маршрут A2–B1–B2</h2>'
  +'<p class="muted">Собери результаты пяти частей, затем разберись с письмом и устной речью с преподавателем. Маршрут показывает результаты отдельных заданий и не присваивает уровень CEFR.</p>'
  +'<label>Сложность заданий <select data-mock-band><option>A2</option><option>B1</option><option>B2</option></select></label>'
  +'<p class="muted" data-mock-count aria-live="polite"></p><ol data-mock-steps></ol></div>';
 const select=host.querySelector('[data-mock-band]'),list=host.querySelector('[data-mock-steps]'),count=host.querySelector('[data-mock-count]');
 let owner=null,records=null;
 const date=at=>new Date(at).toLocaleDateString('ru-RU');
 function render(){
  if(!owner){count.textContent='';list.replaceChildren();return;}
  const band=select.value;
  const {results,completed,productionReady}=mockAssessmentOverview({band,owner,records,...getDiagnostics(band)});
  count.textContent='Есть результаты по '+completed+' из '+steps.length+' частей. Показаны последние доступные попытки.';
  list.replaceChildren(...steps.map(([id,label,action])=>{
   const row=doc.createElement('li'),title=doc.createElement('b'),status=doc.createElement('p'),button=doc.createElement('button');
   const entry=results[id],production=id==='writing'||id==='speaking';
   title.textContent=label;
   if(!entry)status.textContent=production&&!productionReady?'История работ пока не загружена.':'Попыток пока нет.';
   else if(id==='language')status.textContent='Грамматика '+entry.grammar.correct+'/'+entry.grammar.total+' · Лексика '+entry.vocabulary.correct+'/'+entry.vocabulary.total+' · '+date(entry.at);
   else if(production)status.textContent=(id==='speaking'?'Заметки сохранены':'Работа сохранена')+' · '+date(entry.at)+' · '+(entry.commented?'Есть комментарий':'Ждёт разбора');
   else status.textContent=entry.correct+'/'+entry.total+' · '+date(entry.at);
   status.className='muted';
   button.type='button';button.textContent=action;button.dataset.mockStep=id;
   button.onclick=()=>openStep(id,band);
   row.append(title,status,button);
   return row;
  }));
 }
 select.onchange=render;
 return {
  render,
  setAccount(id){owner=id;records=null;select.value='A2';render();},
  update(rows){records=rows;render();}
 };
}
