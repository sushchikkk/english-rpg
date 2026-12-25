import {localDay} from './universe-engine.js';

const kinds={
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
  entries.push({row,kind,label:type.label,day,timestamp,revised});
 }
 entries.sort((a,b)=>b.timestamp-a.timestamp);
 return {
  entries, days:new Set(entries.map(entry=>entry.day)).size,
  revisions:entries.filter(entry=>entry.revised).length,
  roleplays:entries.filter(entry=>entry.kind==='roleplay').length
 };
}

export function createProductionHistory(host,skill,escape){
 let windowDays='all';
 let records=null;
 let limit=8;
 const title=skill==='writing'?'История письменной практики':'История разговорной практики';
 const detail=skill==='writing'
  ?'Здесь собраны сохранённые версии письменных квестов.'
  :'Здесь собраны заметки к диалогам и устной защите. Аудио в журнал не отправляется.';
 host.innerHTML='<div class="panel-head"><h2>'+title+'</h2><label>Период <select><option value="all">Всё время</option><option value="30">30 дней</option><option value="7">7 дней</option></select></label></div><p class="muted">'+detail+'</p><div data-production-output></div>';
 const filter=host.querySelector('select');
 const output=host.querySelector('[data-production-output]');
 function render(){
  if(!records){
   output.textContent='История появится после синхронизации журнала.';
   return;
  }
  const summary=productionEvidence(records,skill,windowDays);
  const count=skill==='writing'?summary.revisions:summary.roleplays;
  const description=skill==='writing'?'Версий после правок':'Записей из ролевых диалогов';
  output.innerHTML='<div class="rpg-metrics"><div class="rpg-metric"><b>'+summary.entries.length+'</b><small>Сохранено записей</small></div><div class="rpg-metric"><b>'+summary.days+'</b><small>Дней с записями</small></div><div class="rpg-metric"><b>'+count+'</b><small>'+description+'</small></div></div>'
   +(summary.entries.length?'<div class="record-list">'+summary.entries.slice(0,limit).map(({row,label,day,revised})=>
    '<details class="record"><summary>'+escape(row.title)+' · <time datetime="'+day+'">'+day+'</time></summary><small>'+label+(revised?' · Версия после правок':'')+(row.metadata?.review==='pending'?' · Ожидает разбора':'')+'</small><p>'+escape(row.content)+'</p>'+(row.correction?'<p><b>Сохранённый комментарий:</b> '+escape(row.correction)+'</p>':'')+'</details>'
   ).join('')+'</div>':'<p class="muted">За выбранный период записей пока нет.</p>')
   +(summary.entries.length>limit?'<button type="button" data-production-more>Показать ещё</button>':'')
   +'<p class="muted">Эти показатели отражают сохранённую практику. Оценка качества речи и письма проводится отдельно.</p>';
  const more=output.querySelector('[data-production-more]');
  if(more)more.onclick=()=>{limit+=8;render();(output.querySelector('[data-production-more]')??output.querySelector('details:last-child summary'))?.focus();};
 }
 filter.onchange=()=>{windowDays=filter.value;limit=8;render();};
 render();
 return {
  update(rows){records=rows;render();},
  reset(){records=null;windowDays='all';filter.value='all';limit=8;render();}
 };
}
