// Display already recorded external study rewards. No database or XP writes.
export function externalStudyLedger(records){
 const candidates=new Map(),conflicts=new Set();
 for(const row of records||[]){
  const m=row?.metadata,key=m?.import_key,source=m?.external_source,xp=m?.external_xp;
  if(typeof key!=='string'||!key.trim()||!['ChatGPT','Notion'].includes(source)||
    !key.startsWith(source==='ChatGPT'?'chat:':'notion:')||!Number.isSafeInteger(xp)||xp<0)continue;
  const entry={key,source,xp,title:String(row.title||'Учебная работа'),outcome:m.outcome,
    date:/^\d{4}-\d{2}-\d{2}$/.test(m.lesson_date||'')?m.lesson_date:String(row.created_at||'').slice(0,10),
    at:String(row.created_at||''),score:Number.isFinite(m.score)&&Number.isFinite(m.total)&&m.total>0&&m.score>=0&&m.score<=m.total?m.score+'/'+m.total:null};
  const old=candidates.get(key);
  if(old&&(old.xp!==xp||old.source!==source))conflicts.add(key);
  if(!old||entry.at>old.at)candidates.set(key,entry);
 }
 const entries=[...candidates.values()].filter(x=>x.xp>0&&!conflicts.has(x.key)).sort((a,b)=>b.date.localeCompare(a.date)||b.at.localeCompare(a.at)||a.key.localeCompare(b.key));
 const bySource={ChatGPT:0,Notion:0};
 for(const item of entries)bySource[item.source]+=item.xp;
 return {entries,bySource,total:bySource.ChatGPT+bySource.Notion,conflicts:conflicts.size};
}
const ledgerViews=new WeakMap();
export function renderExternalStudyLedger(host,records,accountId=null){
 if(!host)return;
 const d=host.ownerDocument,summary=externalStudyLedger(records),el=(tag,txt,cls)=>{const n=d.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
 const previous=ledgerViews.get(host),reuse=previous?.accountId===accountId&&previous.root===host.firstElementChild;
 const state={source:reuse?previous.source:'all',date:reuse?previous.date:'all',page:reuse?previous.page:0,accountId};
 const root=el('div'),heading=el('h2','XP за занятия вне сайта');state.root=root;ledgerViews.set(host,state);
 root.append(el('div','EXTERNAL STUDY · JOURNAL','eyebrow'),heading,el('p','Записанные награды за проверенные занятия в ChatGPT и Notion. Это часть общего XP, а не дополнительное начисление. Проверки внутри кампании учитываются отдельно.','muted'));
 const metrics=el('div',null,'rpg-metrics');
 for(const [value,label] of [[summary.total+' XP','Всего в журнале импорта'],[summary.entries.length,'Записанных начислений'],[summary.bySource.ChatGPT+' XP','ChatGPT'],[summary.bySource.Notion+' XP','Notion']]){
  const metric=el('div',null,'rpg-metric');metric.append(el('b',value),el('small',label));metrics.append(metric);
 }
 root.append(metrics);
 if(summary.conflicts)root.append(el('p','Есть конфликтующие записи импорта: они исключены из этой суммы. Баланс профиля не изменён.','rpg-note'));
 if(!summary.entries.length)root.append(el('p','Пока нет импортированных начислений.','muted'));
 else{
  const dates=[...new Set(summary.entries.map(x=>x.date).filter(Boolean))];
  if(state.date!=='all'&&!dates.includes(state.date)){state.date='all';state.page=0;}
  const controls=el('div',null,'learning-form');
  const select=(label,items,value)=>{
   const field=el('label',label),input=el('select');input.setAttribute('aria-label',label);
   for(const [key,text] of items){const option=el('option',text);option.value=key;input.append(option);}
   input.value=value;field.append(input);controls.append(field);return input;
  };
  const date=select('Дата занятия',[['all','Все даты'],...dates.map(x=>[x,x])],state.date);
  const source=select('Источник начисления',[['all','Все источники'],['ChatGPT','ChatGPT'],['Notion','Notion']],state.source);
  const filtered=el('p',null,'rpg-note');filtered.setAttribute('aria-live','polite');
  const list=el('div',null,'record-list');
  const nav=el('div',null,'academy-toolbar'),prev=el('button','← Назад'),next=el('button','Далее →');
  prev.type=next.type='button';nav.append(prev,next);
  const active=()=>host.firstElementChild===root&&ledgerViews.get(host)===state;
  const pageSize=10;
  function show(){
   const entries=summary.entries.filter(x=>(state.source==='all'||state.source===x.source)&&(state.date==='all'||state.date===x.date));
   const last=Math.max(0,Math.ceil(entries.length/pageSize)-1);state.page=Math.max(0,Math.min(state.page,last));
   const first=state.page*pageSize,count=entries.length;
   const total=entries.reduce((sum,item)=>sum+item.xp,0);
   filtered.textContent='По фильтру: '+total+' XP · '+count+' начислений'+(count?' · '+(first+1)+'–'+Math.min(first+pageSize,count)+' из '+count:'');
   list.replaceChildren();
   for(const entry of entries.slice(first,first+pageSize)){
    const card=el('article',null,'record');
    const label=[entry.date,entry.source,entry.outcome==='partial'?'Часть работы':entry.outcome==='needs_review'?'Требует повторения':null,entry.score?'Результат '+entry.score:null].filter(Boolean).join(' · ');
    card.append(el('h3',entry.title),el('small',label),el('p','Записано: +'+entry.xp+' XP'));list.append(card);
   }
   if(!count)list.append(el('p','Нет начислений с выбранными фильтрами.','muted'));
   prev.disabled=state.page===0;next.disabled=state.page===last;nav.hidden=count<=pageSize;
  }
  date.onchange=()=>{if(!active())return;state.date=date.value;state.page=0;show();};
  source.onchange=()=>{if(!active())return;state.source=source.value;state.page=0;show();};
  prev.onclick=()=>{if(active()&&!prev.disabled){state.page--;show();}};
  next.onclick=()=>{if(active()&&!next.disabled){state.page++;show();}};
  root.append(controls,filtered,list,nav);show();
 }
 host.replaceChildren(root);
}
