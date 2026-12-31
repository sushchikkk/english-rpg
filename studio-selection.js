// Local practice markers, not completion or mastery evidence.
import {restoreSpeakingTimer} from "./speaking-timer.js?v=15.5.52";
export function studioPracticeKey(kind,uid,item){
 const id=kind==='speaking'?item.title:kind==='reading'?(item.id||item.name):item.name;
 return 'rpg-'+(kind==='listening'?'dictation':kind)+'-v1:'+uid+':'+id;
}
const trimmed=value=>typeof value==='string'?value.trim():'';
// An empty notes field retains the old saved-mark format for existing drafts.
export function readingPracticeMark(retell,answers,vocabularyNotes=''){
 const notes=trimmed(vocabularyNotes).slice(0,2000).trim();
 const mark=[trimmed(retell),answers];
 if(notes)mark.push(notes);
 return JSON.stringify(mark);
}
// Store written answers against the exact question, never against a mutable index.
export function speakingTurnNotes(item,raw){
 const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 return Object.fromEntries((item.turns||[]).filter(q=>typeof q==='string').map(q=>[q,typeof source[q]==='string'?source[q].slice(0,1000):'']).filter(([,v])=>v.trim()));
}
export function speakingPracticeMark(item,notes,elapsed,raw){
 const answers=Object.entries(speakingTurnNotes(item,raw)).map(([q,v])=>[q,v.trim()]);
 const mark=[item.title,trimmed(notes),elapsed];if(answers.length)mark.push(answers);
 return JSON.stringify(mark);
}
export function speakingWrittenEvidence(item,notes,raw){
 const answers=Object.entries(speakingTurnNotes(item,raw));
 if(!answers.length)return trimmed(notes);
 return [trimmed(notes),...answers.map(([q,v])=>'Question (scenario prompt): '+q+'\nMy remembered answer: '+v.trim())].filter(Boolean).join('\n\n');
}
export function studioPracticeStatus(kind,item,raw){
 const x=raw&&typeof raw==='object'?raw:{};let mark=null,hasDraft=false,checked=false;
 if(kind==='listening'){
  const attempt=trimmed(x.attempt);hasDraft=!!attempt;checked=hasDraft&&x.checked===true&&x.reference===item.text;
  if(checked)mark=JSON.stringify([item.text,attempt]);
 }else if(kind==='reading'){
  const retell=trimmed(x.retell),signature=JSON.stringify(item.questions.map(q=>[q[0],q[1]]));
  const answers=x.signature===signature&&Array.isArray(x.answers)?item.questions.map((q,i)=>Number.isInteger(x.answers[i])&&x.answers[i]>=0&&x.answers[i]<q[1].length?x.answers[i]:null):item.questions.map(()=>null);
  checked=x.checked===true&&answers.every(v=>v!==null);
  const notes=trimmed(x.vocabularyNotes);
  hasDraft=!!retell||!!notes||answers.some(v=>v!==null);
  if(hasDraft)mark=readingPracticeMark(retell,checked?answers:null,notes);
  // Never identify a saved version if the question set has changed.
  if(x.signature!==signature)mark=null;
 }else if(kind==='speaking'){
  const notes=trimmed(x.notes),{elapsed}=restoreSpeakingTimer(x);
  const answers=speakingTurnNotes(item,x.turnNotes);
  hasDraft=!!notes||Object.keys(answers).length>0||elapsed>0||(Number.isInteger(x.idx)&&x.idx>0);
  if(notes||Object.keys(answers).length)mark=speakingPracticeMark(item,notes,elapsed,answers);
 }
 if(mark!==null&&x.lastSaved===mark)return 'В журнале';
 if(checked)return 'Проверено локально';
 return hasDraft?'Черновик':'Не начато';
}
export function localStudioStatus(storage,kind,uid,item){
 try{const key=studioPracticeKey(kind,uid,item),raw=storage.getItem(key);if(raw===null&&storage.persisted?.(key)===false)return 'Статус недоступен';return studioPracticeStatus(kind,item,JSON.parse(raw||'null'));}
 catch{return 'Статус недоступен';}
}
export const studioOptionLabel=(item,status)=>item.level+' · '+(item.name||item.title)+' · '+status;
export function studioOptions(items,kind,uid,storage,escape){
 const groups=new Map();
 items.forEach((item,index)=>{if(!groups.has(item.level))groups.set(item.level,[]);groups.get(item.level).push({item,index});});
 return [...groups].sort(([a],[b])=>a.localeCompare(b)).map(([level,entries])=>'<optgroup label="'+escape(level)+'">'+entries.map(({item,index})=>{const status=localStudioStatus(storage,kind,uid,item);return '<option value="'+index+'" data-practice-status="'+escape(status)+'"'+(index===1?' selected':'')+'>'+escape(studioOptionLabel(item,status))+'</option>';}).join('')+'</optgroup>').join('');
}
export function refreshStudioOption(selector,items,kind,uid,storage){
 const index=Number(selector.value),item=items[index],option=Array.from(selector.options).find(o=>o.value===selector.value);
 if(item&&option){const status=localStudioStatus(storage,kind,uid,item);option.dataset.practiceStatus=status;option.textContent=studioOptionLabel(item,status);}
}

// Use the exact local status, never a guess about a missing or unreadable draft.
export function studioNavigation(items,selected,statusByIndex,{resumeChecked=false}={}){
 const level=items[selected]?.level;
 const same=items.map((item,index)=>({index,level:item.level,status:statusByIndex.get(index)})).filter(item=>item.level===level);
 const ordered=items.map((item,index)=>({index,level:item.level,status:statusByIndex.get(index)}));
 const alternatives=ordered.slice(selected+1).concat(ordered.slice(0,selected));
 const drafts=alternatives.filter(item=>item.status==='Черновик'||(resumeChecked&&item.status==='Проверено локально'));
 const count=status=>same.filter(item=>item.status===status).length;
 return {level,total:same.length,newCount:count('Не начато'),draftCount:count('Черновик'),savedCount:count('В журнале'),checkedCount:count('Проверено локально'),
  unknownCount:same.filter(item=>!['Не начато','Черновик','В журнале','Проверено локально'].includes(item.status)).length,
  nextNew:alternatives.find(item=>item.level===level&&item.status==='Не начато')?.index??null,
  nextDraft:(drafts.find(item=>item.level===level)??drafts[0])?.index??null};
}
