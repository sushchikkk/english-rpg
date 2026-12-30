// Dictionary practice uses the user's loaded review state, not a random draw
// from thousands of unrelated entries. These rounds never modify SRS or XP.
export function normalizeWordGame(v){return String(v??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/ё/g,'е').replace(/[.!?;:,]/g,'').trim().replace(/\s+/g,' ');}
const idFor=(type,w)=>`word-${type}-${w.id??encodeURIComponent(normalizeWordGame(w.word)+'|'+normalizeWordGame(w.translation))}`;
function tier(w,progress,now){const p=progress?.get(w.id);if(p&&Number.isFinite(Date.parse(p.due_at))&&Date.parse(p.due_at)<=now)return 0;if(p)return 1;return /^[AB][12]$/i.test(String(w.cefr||''))?2:3;}
export function makeWordGame(type,words,progress=new Map(),history=[],{now=Date.now(),rng=Math.random}={}){
 if(!['match','recall'].includes(type))return [];
 const pool=words.filter(w=>typeof w.word==='string'&&typeof w.translation==='string'&&normalizeWordGame(w.word)&&normalizeWordGame(w.translation)&&w.word.length<60&&w.translation.length<150);
 const recent=new Map();for(const id of history)if(typeof id==='string'&&id.startsWith('word-'+type+'-')&&!recent.has(id)&&recent.size<40)recent.set(id,recent.size);
 const byGloss=new Map();for(const w of pool){const key=normalizeWordGame(w.translation);if(!byGloss.has(key))byGloss.set(key,new Set());byGloss.get(key).add(normalizeWordGame(w.word));}
 const sorted=pool.map(w=>({w,id:idFor(type,w),tier:tier(w,progress,now),random:rng()})).sort((a,b)=>Number(recent.has(a.id))-Number(recent.has(b.id))||a.tier-b.tier||(recent.has(a.id)?recent.get(b.id)-recent.get(a.id):0)||(a.tier===0?Date.parse(progress.get(a.w.id).due_at)-Date.parse(progress.get(b.w.id).due_at):0)||a.random-b.random);
 const seenWords=new Set(),seenGlosses=new Set(),questions=[];
 for(const row of sorted){const w=row.w,word=normalizeWordGame(w.word),gloss=normalizeWordGame(w.translation);if(seenWords.has(word)||seenGlosses.has(gloss))continue;seenWords.add(word);seenGlosses.add(gloss);
  questions.push({id:row.id,prompt:type==='match'?w.word:w.translation,answer:type==='match'?w.translation:w.word,alternatives:type==='recall'?[...byGloss.get(gloss)]:[],explanation:w.example||w.definition_en||'Сопоставь значение с контекстом.'});
  if(questions.length>=(type==='match'?6:8))break;
 }
 return questions;
}
export function matchesWordRecall(q,input){const normalized=normalizeWordGame(input);return !!normalized&&(normalized===normalizeWordGame(q.answer)||(q.alternatives||[]).some(a=>normalized===normalizeWordGame(a)));}
