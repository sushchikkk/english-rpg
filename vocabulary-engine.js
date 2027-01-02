// Search, deck selection and scheduling are local, deterministic and independently testable.
// The vocabulary and personal review state remain backed by the existing Supabase tables.
import {matchesVocabularyTopic,vocabularyKnowledge} from './vocabulary-topics.js';

export const normalizeWord=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑‒–—―]/g,'-').trim().replace(/\s+/g,' ');
// Search-only equivalents: preserve source spelling, definitions and progress.
const searchFold=value=>normalizeWord(value).replace(/ё/g,'е').replace(/[-‐‑‒–—―]/g,' ').replace(/\s+/g,' ').trim();
const fieldNames=['word','translation','definition_en','usage_note','category','example','example_translation','part_of_speech','register','dialect','collocations','synonyms','antonyms','topic_tags','word_family'];
const fieldText=v=>Array.isArray(v)?v.map(fieldText).join(' '):typeof v==='object'&&v?fieldText(v.word||v.form||v.text||''):String(v??'');
const rank=w=>Number.isFinite(Number(w.frequency_rank))&&Number(w.frequency_rank)>0?Number(w.frequency_rank):9999999;
const head=w=>normalizeWord(w.word);
const dueTime=p=>p&&p.due_at?new Date(p.due_at).getTime():Infinity;
const hasTranslation=w=>Boolean(String(w.translation??'').trim());
const hasMeaning=w=>hasTranslation(w)||Boolean(String(w.definition_en??'').trim());
export function createVocabularySearch(words){
 const index=words.map(w=>{const literalHead=head(w),translation=normalizeWord(w.translation),hay=normalizeWord(fieldNames.map(k=>fieldText(w[k])).join(' '));return {w,head:literalHead,translation,hay,foldedHead:searchFold(literalHead),foldedTranslation:searchFold(translation),foldedHay:searchFold(hay)};});
 return function search(filters={},progress=new Map(),now=Date.now()){
  const q=normalizeWord(filters.q),foldedQ=searchFold(q),terms=foldedQ.split(' ').filter(Boolean),out=[];
  for(const entry of index){const {w,head,translation,hay,foldedHead,foldedTranslation,foldedHay}=entry,p=progress.get(w.id),status=p?.status||'new';if(q&&(!terms.length||!terms.every(t=>foldedHay.includes(t))))continue;
   if(filters.category&&w.category!==filters.category)continue;
   if(filters.level==='ungraded'&&w.cefr||filters.level&&filters.level!=='ungraded'&&w.cefr!==filters.level)continue;
   if(filters.status==='due'&&(!p||!(dueTime(p)<=now)))continue;
   if(filters.status&&filters.status!=='all'&&filters.status!=='due'&&status!==filters.status)continue;
   if(filters.knowledge&&vocabularyKnowledge(p)!==filters.knowledge)continue;
   if(filters.topic&&!matchesVocabularyTopic(w,p,filters.topic))continue;
   if(filters.translation==='bilingual'&&!hasTranslation(w)||filters.translation==='english'&&(hasTranslation(w)||!hasMeaning(w))||filters.translation==='learner'&&!w.learner_gloss)continue;
   const relevance=!q?0:head===q?0:foldedQ&&foldedHead===foldedQ?1:head.startsWith(q)?2:foldedQ&&foldedHead.startsWith(foldedQ)?3:head.includes(q)?4:foldedQ&&foldedHead.includes(foldedQ)?5:translation===q?6:foldedQ&&foldedTranslation===foldedQ?7:translation.includes(q)?8:foldedQ&&foldedTranslation.includes(foldedQ)?9:hay.includes(q)?10:foldedQ&&foldedHay.includes(foldedQ)?11:12;
   out.push({w,relevance,p});
  }
  const sort=filters.sort||'smart';out.sort((a,b)=>{if(sort==='alpha')return a.w.word.localeCompare(b.w.word)||Number(a.w.id)-Number(b.w.id);if(sort==='frequency')return rank(a.w)-rank(b.w)||a.w.word.localeCompare(b.w.word);if(sort==='due'||!q&&filters.status==='due')return dueTime(a.p)-dueTime(b.p)||rank(a.w)-rank(b.w)||a.w.word.localeCompare(b.w.word);
   return a.relevance-b.relevance||((a.p?0:a.w.translation?1:2)-(b.p?0:b.w.translation?1:2))||rank(a.w)-rank(b.w)||a.w.word.localeCompare(b.w.word);
  });return out.map(r=>r.w);
 };
}
// Dictionary navigation aid, not a lemmatiser or a grammar assessment. Candidate
// spellings are shown only when the exact headword exists in the loaded dictionary.
const irregularForms=Object.freeze({
 am:['be'],is:['be'],are:['be'],was:['be'],were:['be'],been:['be'],being:['be'],
 has:['have'],had:['have'],does:['do'],did:['do'],done:['do'],went:['go'],gone:['go'],
 came:['come'],became:['become'],saw:['see'],seen:['see'],took:['take'],taken:['take'],
 gave:['give'],given:['give'],got:['get'],gotten:['get'],made:['make'],said:['say'],
 told:['tell'],thought:['think'],bought:['buy'],brought:['bring'],caught:['catch'],
 taught:['teach'],felt:['feel'],found:['find'],left:['leave'],lost:['lose'],
 kept:['keep'],slept:['sleep'],met:['meet'],sent:['send'],spent:['spend'],stood:['stand'],
 understood:['understand'],knew:['know'],known:['know'],wrote:['write'],written:['write'],
 spoke:['speak'],spoken:['speak'],drank:['drink'],drunk:['drink'],ate:['eat'],eaten:['eat'],
 ran:['run'],swam:['swim'],swum:['swim'],drove:['drive'],driven:['drive'],rode:['ride'],
 ridden:['ride'],broke:['break'],broken:['break'],chose:['choose'],chosen:['choose'],
 wore:['wear'],worn:['wear'],grew:['grow'],grown:['grow'],fell:['fall'],fallen:['fall'],
 flew:['fly'],flown:['fly'],drew:['draw'],drawn:['draw'],sang:['sing'],sung:['sing'],
 began:['begin'],begun:['begin'],forgot:['forget'],forgotten:['forget'],held:['hold'],
 heard:['hear'],led:['lead'],paid:['pay'],sold:['sell'],sat:['sit'],won:['win'],
 lay:['lie'],lain:['lie'],lying:['lie'],dying:['die'],tying:['tie'],
 children:['child'],men:['man'],women:['woman'],people:['person'],teeth:['tooth'],
 feet:['foot'],mice:['mouse'],geese:['goose'],better:['good','well'],best:['good','well'],
 worse:['bad','badly'],worst:['bad','badly']
});
export function createVocabularyFormLookup(words){
 const heads=new Map();
 for(const w of words){const k=normalizeWord(w.word);if(/^[a-z]{2,}$/.test(k)&&!heads.has(k))heads.set(k,String(w.word));}
 return function possibleForms(query){
  const q=normalizeWord(query);if(!/^[a-z]{2,35}$/.test(q))return [];
  const candidates=[...(Object.hasOwn(irregularForms,q)?irregularForms[q]:[])],add=(...xs)=>candidates.push(...xs);
  const undouble=stem=>/(?:bb|dd|ff|gg|mm|nn|pp|rr|tt|zz)$/.test(stem)?stem.slice(0,-1):'';
  if(q.endsWith('ing')&&q.length>4){const stem=q.slice(0,-3);add(stem,stem+'e',undouble(stem));}
  if(q.endsWith('ed')&&q.length>3){const stem=q.slice(0,-2);add(stem,stem+'e',undouble(stem));if(stem.endsWith('i'))add(stem.slice(0,-1)+'y');}
  if(q.endsWith('ies')&&q.length>4)add(q.slice(0,-3)+'y');
  if(q.endsWith('ves')&&q.length>4)add(q.slice(0,-3)+'f',q.slice(0,-3)+'fe');
  if(q.endsWith('es')&&q.length>3)add(q.slice(0,-2));
  if(q.endsWith('s')&&q.length>3&&!q.endsWith('ss'))add(q.slice(0,-1));
  return [...new Set(candidates)].filter(x=>x!==q&&heads.has(x)).slice(0,5).map(x=>heads.get(x));
 };
}
// A search aid for misspellings, never an automatic correction or review result.
// Compare only real single-word dictionary headwords, with a small edit budget.
function spellingDistance(a,b){
 let older=null,previous=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const row=[i];for(let j=1;j<=b.length;j++){
   row[j]=Math.min(previous[j]+1,row[j-1]+1,previous[j-1]+(a[i-1]===b[j-1]?0:1));
   if(older&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1);
  }
  older=previous;previous=row;
 }
 return previous[b.length];
}
export function createVocabularySpellingLookup(words){
 const heads=new Map(),lengths=new Map(),cache=new Map();
 for(const w of words){const k=head(w);if(!/^[a-z]{3,25}$/.test(k))continue;
  const existing=heads.get(k);if(!existing||rank(w)<rank(existing))heads.set(k,w);
 }
 for(const [k,w] of heads){if(!lengths.has(k.length))lengths.set(k.length,[]);lengths.get(k.length).push({k,w});}
 return function possibleSpellings(query){
  const q=normalizeWord(query);if(!/^[a-z]{4,24}$/.test(q)||heads.has(q))return [];
  if(cache.has(q))return [...cache.get(q)];
  // Ordinary prefixes already have useful search results. Avoid noisy corrections while typing.
  if([...heads.keys()].some(k=>k.startsWith(q)))return [];
  const budget=q.length>=8?2:1,found=[];
  for(let n=q.length-budget;n<=q.length+budget;n++)for(const {k,w} of lengths.get(n)||[]){
   const distance=spellingDistance(q,k);if(distance<=budget)found.push({w,distance,k});
  }
  found.sort((a,b)=>a.distance-b.distance||rank(a.w)-rank(b.w)||Number(!hasTranslation(a.w))-Number(!hasTranslation(b.w))||a.k.localeCompare(b.k));
  const result=found.slice(0,5).map(x=>String(x.w.word));
  if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(q,result);return [...result];
 };
}
// Counts describe the complete pool, not just the first 5/10/20 cards.
export function reviewDeckStats(words,progress,{mode='mixed',limit=10,now=Date.now()}={}){
 const size=[5,10,20].includes(Number(limit))?Number(limit):10;
 let due=0,fresh=0,untranslated=0,scheduled=0,missing=0;
 for(const w of words){const p=progress.get(w.id);if(!hasMeaning(w)){missing++;continue;}if(p){if(dueTime(p)<=now)due++;else scheduled++;}else if(hasTranslation(w))fresh++;else untranslated++;}
 const eligible=(mode==='new'?0:due)+(mode==='due'?0:fresh);
 return {due,fresh,untranslated,scheduled,missing,total:words.length,eligible,size,selected:Math.min(size,eligible)};
}
export function selectReviewDeck(words,progress,{mode='mixed',limit=10,now=Date.now()}={}){
 const size=[5,10,20].includes(Number(limit))?Number(limit):10;
 return words.filter(w=>{const p=progress.get(w.id);if(!hasMeaning(w))return false;if(p)return mode!=='new'&&dueTime(p)<=now;return mode!=='due'&&hasTranslation(w);})
  .sort((a,b)=>{const pa=progress.get(a.id),pb=progress.get(b.id);return (pa?0:1)-(pb?0:1)||(pa&&pb?dueTime(pa)-dueTime(pb):0)||rank(a)-rank(b)||a.word.localeCompare(b.word);}).slice(0,size);
}
export function scheduleReview(previous={},rating,now=Date.now()){
 if(!['again','hard','good','easy'].includes(rating))throw Error('Unknown review rating');
 const finite=(v,fallback)=>Number.isFinite(Number(v))&&v!=null?Number(v):fallback;
 const reps=Math.max(0,Math.floor(finite(previous.repetitions,0))),prev=Math.max(0,finite(previous.interval_days,0)),ease=Math.max(1.3,Math.min(3.5,finite(previous.ease_factor,2.5))),lapses=Math.max(0,Math.floor(finite(previous.lapses,0)));
 let nextReps=reps+1,interval=1,nextEase=ease,nextLapses=lapses;
 if(rating==='again'){nextReps=0;interval=0;nextEase=Math.max(1.3,ease-.2);nextLapses=lapses+1;}
 if(rating==='hard'){interval=Math.max(1,Math.round((prev||1)*1.2));nextEase=Math.max(1.3,ease-.15);}
 if(rating==='good')interval=reps===0?1:reps===1?3:Math.max(1,Math.round((prev||3)*ease));
 if(rating==='easy'){interval=reps===0?4:Math.max(4,Math.round((prev||3)*ease*1.3));nextEase=Math.min(3.5,ease+.15);}
 interval=Math.min(365,interval);const delay=rating==='again'?600000:interval*86400000;
 return {status:interval>=21?'mastered':nextReps<=1?'learning':'review',due_at:new Date(now+delay).toISOString(),interval_days:interval,ease_factor:Number(nextEase.toFixed(2)),repetitions:nextReps,lapses:nextLapses};
}
export const intervalLabel=interval=>interval===0?'10 мин':interval===1?'1 день':`${interval} дн.`;
// Fetch a stable ordered public dictionary in bounded parallel batches, not 26 serial round trips.
// Fall back to the original sequential loader if exact count is unavailable or changed in flight.
export async function fetchDictionaryPages(fetchPage,fallback,{pageSize=500,maxConcurrent=4,onProgress=()=>{}}={}){
 const first=await fetchPage(0,pageSize-1,true);if(first.error)throw first.error;
 const count=first.count;if(!Number.isInteger(count)||count<0)return fallback();
 const output=[...(first.data||[])];onProgress(output.length,count);
 if(output.length!==Math.min(count,pageSize))return fallback();
 for(let start=pageSize;start<count;start+=pageSize*maxConcurrent){
  const jobs=[];for(let i=0;i<maxConcurrent&&start+i*pageSize<count;i++){const offset=start+i*pageSize;jobs.push(fetchPage(offset,offset+pageSize-1,false));}
  const pages=await Promise.all(jobs);for(const p of pages){if(p.error)throw p.error;output.push(...(p.data||[]));}onProgress(output.length,count);
 }
 if(output.length!==count||new Set(output.map(w=>w.id)).size!==count)return fallback();return output;
}
