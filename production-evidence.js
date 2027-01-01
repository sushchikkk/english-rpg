import {localDay} from './universe-engine.js';
import {parsePracticeFeedback} from './practice-feedback.js';
import {createPracticeReviewExport} from './practice-review-export.js?v=15.5.117';

const campaignSkills={grammar:'Grammar',listening:'Listening',speaking:'Speaking',reading:'Reading',vocabulary:'Vocabulary'};
const kinds={
 campaign_practice:{skill:'campaign',label:'Работа кампании'},
 writing_quest:{skill:'writing',label:'Письменный квест'},
 writing_assessment:{skill:'writing',label:'Письменная работа для оценки'},
 speaking_assessment:{skill:'speaking',label:'Заметки к устной работе для оценки'},
 roleplay:{skill:'speaking',label:'Заметки к ролевому диалогу'},
 world_oral:{skill:'speaking',label:'Заметки к устной защите'}
};

export function productionEvidence(records,skill,days='all',now=Date.now()){
 const lastDay=localDay(now);
 const first=new Date(now);
 if(days!=='all')first.setDate(first.getDate()-Number(days)+1);
 const firstDay=localDay(first);
 const entries=[];
 for(const row of records){
  const timestamp=Date.parse(row.created_at);
  if(!Number.isFinite(timestamp)||timestamp>now)continue;
  const day=localDay(timestamp);
  if(day>lastDay||(days!=='all'&&day<firstDay))continue;
  const kind=row.metadata?.kind;
  const type=kinds[kind]||(row.record_type==='speaking'&&!kind?{skill:'speaking',label:'Заметки о разговоре'}:null);
  if(type?.skill!==skill||!String(row.content??'').trim())continue;
  const revised=kind==='writing_quest'&&row.metadata?.stage==='revision';
  entries.push({row,kind,label:kind==='campaign_practice'?type.label+' · '+(campaignSkills[row.record_type]||'Другая практика'):type.label,day,timestamp,revised});
 }
 entries.sort((a,b)=>b.timestamp-a.timestamp);
 return {
  entries, days:new Set(entries.map(entry=>entry.day)).size,
  revisions:entries.filter(entry=>entry.revised).length,
  roleplays:entries.filter(entry=>entry.kind==='roleplay').length
 };
}

const normalizeSearch=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const recordKey=row=>row.id!=null?'id:'+String(row.id):null;

export function filterProductionEvidence(summary,{query='',kind='all'}={}){
 const words=normalizeSearch(query).split(' ').filter(Boolean);
 const entries=summary.entries.filter(entry=>{
  if(kind==='revision'&&!entry.revised)return false;
  if(kind==='draft'&&(entry.kind!=='writing_quest'||entry.revised))return false;
  if(kind==='notes'&&entry.kind!=null)return false;
  if(kind.startsWith('campaign:')){if(entry.kind!=='campaign_practice'||entry.row.record_type!==kind.slice(9))return false;}
  else if(!['all','revision','draft','notes'].includes(kind)&&entry.kind!==kind)return false;
  const haystack=normalizeSearch([entry.label,entry.row.title,entry.row.content,entry.row.correction].join(' '));
  return words.every(word=>haystack.includes(word));
 });
 return {...summary,entries,days:new Set(entries.map(entry=>entry.day)).size,
  revisions:entries.filter(entry=>entry.revised).length,
  roleplays:entries.filter(entry=>entry.kind==='roleplay').length};
}

export function createProductionHistory(host,skill,escape,{lessons=[],goLesson=()=>{},saveFeedback}={}){
 const campaign=skill==='campaign',byId=new Map(lessons.map(l=>[l.id,l]));
 let windowDays='all',query='',kind='all';
 let records=null,limit=8;
 const title=campaign?'Мои работы в кампании':skill==='writing'?'История письменной практики':'История разговорной практики';
 const detail=campaign?'Все сохранённые версии работ из уроков. Локальные черновики здесь не отображаются.':skill==='writing'
  ?'Здесь собраны сохранённые версии письменных квестов и работы для оценки.'
  :'Здесь собраны заметки к диалогам и устной защите. Аудио в журнал не отправляется.';
 const kindsOptions=campaign?Object.entries(campaignSkills).map(([id,label])=>'<option value="campaign:'+id+'">'+label+'</option>').join(''):skill==='writing'
  ?'<option value="draft">Черновики</option><option value="revision">После правок</option><option value="writing_assessment">Работы для оценки</option>'
  :'<option value="roleplay">Ролевые диалоги</option><option value="world_oral">Устная защита</option><option value="speaking_assessment">Заметки к заданиям для оценки</option><option value="notes">Другие заметки</option>';
 host.innerHTML='<div class="panel-head"><h2>'+title+'</h2><label>Период <select data-history-period><option value="all">Всё время</option><option value="30">30 дней</option><option value="7">7 дней</option></select></label></div><p class="muted">'+detail+'</p><div class="rpg-controls"><label>Поиск <input type="search" data-history-search maxlength="200" placeholder="Тема, слово или комментарий"></label><label>Тип записи <select data-history-kind><option value="all">Все записи</option>'+kindsOptions+'</select></label><button type="button" data-history-clear>Сбросить фильтры</button></div><p class="muted" data-history-count role="status"></p><div data-production-output></div>';
 const filter=host.querySelector('[data-history-period]'),search=host.querySelector('[data-history-search]'),type=host.querySelector('[data-history-kind]');
 const countLine=host.querySelector('[data-history-count]'),output=host.querySelector('[data-production-output]');
 const renderedKeys=new WeakMap();
 const reviewExport=!campaign?createPracticeReviewExport(host.ownerDocument,skill):null;
 if(reviewExport)output.before(reviewExport.panel);
 const editor=host.ownerDocument.createElement('form');
 editor.className='learning-form';
 editor.hidden=true;
 editor.innerHTML='<h3>Добавить обратную связь</h3><p data-feedback-title></p><label>Комментарий или JSON <textarea maxlength="4000" required></textarea></label><details><summary>Формат JSON</summary><pre>{"format":"english-rpg-feedback-v1","comment":"Комментарий к работе","next_step":"Что попробовать дальше"}</pre></details><div class="row"><button type="submit">Предпросмотр</button><button type="button" data-feedback-save hidden>Сохранить</button><button type="button" data-feedback-close>Закрыть</button></div><p data-feedback-status role="status" style="white-space:pre-wrap"></p>';
 if(saveFeedback)output.before(editor);
 const feedbackInput=editor.querySelector('textarea'),feedbackSave=editor.querySelector('[data-feedback-save]');
 const feedbackStatus=editor.querySelector('[data-feedback-status]');
 let feedback=null;
 function closeFeedback(){
  feedback=null;editor.hidden=true;feedbackInput.value='';feedbackSave.hidden=true;
  feedbackInput.disabled=false;feedbackSave.disabled=false;feedbackStatus.textContent='';
 }
 function openFeedback(row){
  if(feedback?.busy)return;
  if(feedback&&feedback.row.id!==row.id&&feedbackInput.value.trim()){
   feedbackStatus.textContent='Сохрани или закрой текущий комментарий перед выбором другой работы.';
   feedbackInput.focus();
   return;
  }
  if(feedback?.row.id!==row.id)closeFeedback();
  feedback??={row,busy:false,preview:null};
  editor.hidden=false;
  editor.querySelector('[data-feedback-title]').textContent=row.title;
  feedbackInput.focus();
 }
 editor.querySelector('[data-feedback-close]').onclick=()=>{if(!feedback?.busy)closeFeedback();};
 feedbackInput.oninput=()=>{if(feedback){feedback.preview=null;feedbackSave.hidden=true;feedbackStatus.textContent='';}};
 editor.onsubmit=event=>{
  event.preventDefault();
  if(!feedback||feedback.busy)return;
  try{
   feedback.preview=parsePracticeFeedback(feedbackInput.value);
   feedbackStatus.textContent=feedback.preview;
   feedbackSave.hidden=false;
  }catch(error){feedbackStatus.textContent=error.message;}
 };
 feedbackSave.onclick=async()=>{
  const task=feedback;
  if(!task?.preview||task.busy)return;
  task.busy=true;feedbackInput.disabled=true;feedbackSave.disabled=true;
  feedbackStatus.textContent='Сохраняю…';
  try{
   const saved=await saveFeedback(task.row,task.preview);
   if(saved&&feedback===task){
    closeFeedback();
    countLine.textContent='Комментарий сохранён в журнале.';
   }else if(feedback===task)feedbackStatus.textContent='Комментарий остался в форме.';
  }catch(error){if(feedback===task)feedbackStatus.textContent=error.message||'Не удалось сохранить комментарий.';}
  finally{
   if(feedback===task){task.busy=false;feedbackInput.disabled=false;feedbackSave.disabled=false;}
  }
 };
 function render(preserve=false){
  const openKeys=new Set(),active=host.ownerDocument.activeElement,activeDetails=active?.closest?.('details.record');
  const focusKey=preserve&&activeDetails?renderedKeys.get(activeDetails):null;
  if(preserve)for(const elem of output.querySelectorAll('details.record[open]')){
   const key=renderedKeys.get(elem);if(key)openKeys.add(key);
  }
  if(!records){countLine.textContent='';output.textContent='История появится после синхронизации журнала.';return;}
  const base=productionEvidence(records,skill,windowDays),summary=filterProductionEvidence(base,{query,kind});
  const count=campaign?new Set(summary.entries.map(e=>e.row.metadata?.lesson_id).filter(Boolean)).size:skill==='writing'?summary.revisions:summary.roleplays;
  const description=campaign?'Разных уроков':skill==='writing'?'Версий после правок':'Записей из ролевых диалогов';
  countLine.textContent='Найдено '+summary.entries.length+' из '+base.entries.length+' записей за период.';
  const displayed=summary.entries.slice(0,limit);
  output.innerHTML='<div class="rpg-metrics"><div class="rpg-metric"><b>'+summary.entries.length+'</b><small>Сохранено записей</small></div><div class="rpg-metric"><b>'+summary.days+'</b><small>Дней с записями</small></div><div class="rpg-metric"><b>'+count+'</b><small>'+description+'</small></div></div>'
   +(displayed.length?'<div class="record-list">'+displayed.map(({row,label,day,revised},i)=>
    '<details class="record"><summary>'+escape(row.title)+' · <time datetime="'+day+'">'+day+'</time></summary><small>'+label+(revised?' · Версия после правок':'')+(row.metadata?.review==='pending'&&!row.correction?' · Ожидает разбора':'')+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+escape(row.content)+'</p>' +(row.correction?'<p style="white-space:pre-wrap;overflow-wrap:anywhere"><b>Сохранённый комментарий:</b> '+escape(row.correction)+'</p>':'')+(saveFeedback&&row.id!=null&&!row.correction?'<button type="button" data-add-feedback="'+i+'">Добавить комментарий</button>':'')+(campaign&&byId.has(row.metadata?.lesson_id)?'<button type="button" data-campaign-work="'+i+'">Вернуться к уроку</button>':'')+'</details>'
   ).join('')+'</div>':'<p class="muted">'+(base.entries.length?'По этим фильтрам ничего не найдено.':'За выбранный период записей пока нет.')+'</p>')
   +(summary.entries.length>limit?'<button type="button" data-production-more>Показать ещё</button>':'')
   +'<p class="muted">Эти показатели отражают сохранённую практику. Оценка качества речи и письма проводится отдельно.</p>';
  [...output.querySelectorAll('details.record')].forEach((elem,i)=>{
   const key=recordKey(displayed[i].row);if(!key)return;
   renderedKeys.set(elem,key);
   if(openKeys.has(key))elem.open=true;
   if(focusKey===key)elem.querySelector('summary')?.focus({preventScroll:true});
  });
  if(reviewExport){
   [...output.querySelectorAll('details.record')].forEach((details,i)=>{
    const button=host.ownerDocument.createElement('button');
    button.type='button';
    button.textContent='Подготовить для разбора';
    button.dataset.reviewExport='';
    button.onclick=()=>{
     if(output.contains(button))reviewExport.open(displayed[i].row,button);
    };
    details.append(button);
   });
  }
  output.querySelectorAll('[data-campaign-work]').forEach(button=>button.onclick=()=>{const id=displayed[Number(button.dataset.campaignWork)]?.row.metadata?.lesson_id;if(byId.has(id))goLesson(id);});
  output.querySelectorAll('[data-add-feedback]').forEach(button=>button.onclick=()=>{
   if(output.contains(button))openFeedback(displayed[Number(button.dataset.addFeedback)].row);
  });
  const more=output.querySelector('[data-production-more]');
  if(more)more.onclick=()=>{limit+=8;render(true);(output.querySelector('[data-production-more]')??output.querySelector('details:last-child summary'))?.focus();};
 }
 function applyFilters(){limit=8;render();}
 function clearFilters(){windowDays='all';query='';kind='all';filter.value='all';search.value='';type.value='all';limit=8;render();}
 filter.onchange=()=>{windowDays=filter.value;applyFilters();};
 search.oninput=()=>{query=search.value;applyFilters();};
 type.onchange=()=>{kind=type.value;applyFilters();};
 host.querySelector('[data-history-clear]').onclick=clearFilters;
 render();
 return {
  update(rows){records=rows;render(true);},
  reset(){records=null;closeFeedback();reviewExport?.reset();clearFilters();}
 };
}
