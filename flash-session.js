import {selectReviewDeck} from './vocabulary-engine.js';
// A local checkpoint only holds IDs, ratings, and review-state fingerprints.
// The authoritative scheduling state is loaded from Supabase before resuming.
export const flashCheckpointKey=uid=>'rpg-flash-session-v1:'+uid;
const ratings=['again','hard','good','easy'];
export const flashDirections=['en-ru','ru-en'];
export function flashDirectionPool(words,direction='en-ru'){return direction==='ru-en'?words.filter(w=>String(w.translation??'').trim()&&String(w.word??'').trim()):words;}
export function reviewFingerprint(p){
 return p?JSON.stringify([p.last_reviewed_at??null,p.due_at??null,p.repetitions??null,p.lapses??null,p.status??null,p.updated_at??null]):null;
}
export function flashCheckpoint({pending,baseline,ratings:values,scope,mode,limit,direction='en-ru',skipped=0}){
 return {version:1,pending:pending.map(w=>({id:w.id,fingerprint:baseline.get(w.id)??null})),ratings:values.slice(),scope,mode,limit,direction,skipped};
}
export function restoreFlashCheckpoint(raw,words,progress,now=Date.now()){
 if(!raw||raw.version!==1||!Array.isArray(raw.pending)||raw.pending.length>20||
 !Array.isArray(raw.ratings)||raw.ratings.length>20||raw.ratings.some(r=>!ratings.includes(r))||
 !flashDirections.includes(raw.direction??'en-ru')||!['all','filtered'].includes(raw.scope)||!['mixed','due','new'].includes(raw.mode)||![5,10,20].includes(raw.limit)||
 !Number.isInteger(raw.skipped)||raw.skipped<0||raw.pending.length+raw.ratings.length+raw.skipped>raw.limit)return null;
 const direction=raw.direction??'en-ru',byId=new Map(flashDirectionPool(words,direction).map(w=>[w.id,w])),seen=new Set(),pending=[],baseline=new Map();let skipped=raw.skipped;
 for(const entry of raw.pending){
  if(!entry||!Number.isInteger(entry.id)||seen.has(entry.id)||!(entry.fingerprint===null||typeof entry.fingerprint==='string'))return null;
  seen.add(entry.id);const w=byId.get(entry.id);
  // A review may have been committed immediately before a tab closed, or on another device.
  // Never apply the old queued review to changed cloud state.
  if(!w||reviewFingerprint(progress.get(entry.id))!==entry.fingerprint||
     !selectReviewDeck([w],progress,{mode:raw.mode,limit:5,now}).length){skipped++;continue;}
  pending.push(w);baseline.set(w.id,entry.fingerprint);
 }
 return {pending,baseline,ratings:raw.ratings.slice(),scope:raw.scope,mode:raw.mode,limit:raw.limit,direction,skipped};
}
