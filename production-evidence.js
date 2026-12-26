import {localDay} from './universe-engine.js';

const campaignSkills={grammar:'Grammar',listening:'Listening',speaking:'Speaking',reading:'Reading',vocabulary:'Vocabulary'};
const kinds={
 campaign_practice:{skill:'campaign',label:'Работа кампании'},
 writing_quest:{skill:'writing',label:'Письменный квест'},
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

export function createProductionHistory(host,skill,escape,{lessons=[],goLesson=()=>{}}={}){
 const campaign=skill==='campaign',byId=new Map(lessons.map(l=>[l.id,l]));
 let windowDays='all',query='',kind='all';
 let records=null,limit=8;
 const title=campaign?'Мои работы в кампании':skill==='writing'?'История письменной практики':'История разговорной практики';
 const detail=campaign?'Все сохранённые версии работ из уроков. Локальные черновики здесь не отображаются.':skill==='writing'
  ?'Здесь собраны сохранённые версии письменных квестов.'
  :'Здесь собраны заметки к диалогам и устной защите. Аудио в журнал не отправляется.';
 const kindsOptions=campaign?Object.entries(campaignSkills).map(([id,label])=>'<option value="campaign:'+id+'">'+label+'</option>').join(''):skill==='writing'
  ?'<option value="draft">Черновики</option><option value="revision">После правок</option>'
  :'<option value="roleplay">Ролевые диалоги</option><option value="world_oral">Устная защита</option><option value="notes">Другие заметки</option>';
 host.innerHTML='<div class="panel-head"><h2>'+title+'</h2><label>Период <select data-history-period><option value="all">Всё время</option><option value="30">30 дней</option><option value="7">7 дней</option></select></label></div><p class="muted">'+detail+'</p><div class="rpg-controls"><label>Поиск <input type="search" data-history-search maxlength="200" placeholder="Тема, слово или комментарий"></label><label>Тип записи <select data-history-kind><option value="all">Все записи</option>'+kindsOptions+'</select></label><button type="button" data-history-clear>Сбросить фильтры</button></div><p class="muted" data-history-count role="status"></p><div data-production-output></div>';
 const filter=host.querySelector('[data-history-period]'),search=host.querySelector('[data-history-search]'),type=host.querySelector('[data-history-kind]');
 const countLine=host.querySelector('[data-history-count]'),output=host.querySelector('[data-production-output]');
 const renderedKeys=new WeakMap();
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
    '<details class="record"><summary>'+escape(row.title)+' · <time datetime="'+day+'">'+day+'</time></summary><small>'+label+(revised?' · Версия после правок':'')+(row.metadata?.review==='pending'?' · Ожидает разбора':'')+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+escape(row.content)+'</p>' +(row.correction?'<p><b>Сохранённый комментарий:</b> '+escape(row.correction)+'</p>':'')+(campaign&&byId.has(row.metadata?.lesson_id)?'<button type="button" data-campaign-work="'+i+'">Вернуться к уроку</button>':'')+'</details>'
   ).join('')+'</div>':'<p class="muted">'+(base.entries.length?'По этим фильтрам ничего не найдено.':'За выбранный период записей пока нет.')+'</p>')
   +(summary.entries.length>limit?'<button type="button" data-production-more>Показать ещё</button>':'')
   +'<p class="muted">Эти показатели отражают сохранённую практику. Оценка качества речи и письма проводится отдельно.</p>';
  [...output.querySelectorAll('details.record')].forEach((elem,i)=>{
   const key=recordKey(displayed[i].row);if(!key)return;
   renderedKeys.set(elem,key);
   if(openKeys.has(key))elem.open=true;
   if(focusKey===key)elem.querySelector('summary')?.focus({preventScroll:true});
  });
  output.querySelectorAll('[data-campaign-work]').forEach(button=>button.onclick=()=>{const id=displayed[Number(button.dataset.campaignWork)]?.row.metadata?.lesson_id;if(byId.has(id))goLesson(id);});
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
  reset(){records=null;clearFilters();}
 };
}
