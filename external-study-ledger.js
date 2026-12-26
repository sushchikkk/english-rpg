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
export function renderExternalStudyLedger(host,records){
 if(!host)return;
 const d=host.ownerDocument,summary=externalStudyLedger(records),el=(tag,txt,cls)=>{const n=d.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
 const root=el('div'),heading=el('h2','XP за занятия вне сайта');
 root.append(el('div','EXTERNAL STUDY · JOURNAL','eyebrow'),heading,el('p','Записанные награды за проверенные занятия в ChatGPT и Notion. Это часть общего XP, а не дополнительное начисление. Проверки внутри кампании учитываются отдельно.','muted'));
 const metrics=el('div',null,'rpg-metrics');
 for(const [value,label] of [[summary.total+' XP','Всего в журнале импорта'],[summary.entries.length,'Записанных начислений'],[summary.bySource.ChatGPT+' XP','ChatGPT'],[summary.bySource.Notion+' XP','Notion']]){
  const metric=el('div',null,'rpg-metric');metric.append(el('b',value),el('small',label));metrics.append(metric);
 }
 root.append(metrics);
 if(summary.conflicts)root.append(el('p','Есть конфликтующие записи импорта: они исключены из этой суммы. Баланс профиля не изменён.','rpg-note'));
 if(!summary.entries.length)root.append(el('p','Пока нет импортированных начислений.','muted'));
 else{
  const list=el('div',null,'record-list');
  for(const entry of summary.entries.slice(0,12)){
   const card=el('article',null,'record');
   const label=[entry.date,entry.source,entry.outcome==='partial'?'Часть работы':entry.outcome==='needs_review'?'Требует повторения':null,entry.score?'Результат '+entry.score:null].filter(Boolean).join(' · ');
   card.append(el('h3',entry.title),el('small',label),el('p','Записано: +'+entry.xp+' XP'));list.append(card);
  }
  root.append(list);
  if(summary.entries.length>12)root.append(el('p','Показаны 12 последних начислений; остальные записи хранятся в учебной истории.','muted'));
 }
 host.replaceChildren(root);
}
