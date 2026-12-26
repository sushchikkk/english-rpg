const table='rpg_recall_progress';
const episodePattern=/^campaign-\d+-\d+:\d+\|architecture-[a-z0-9-]+\|[^|]+$/;
const dayPattern=/^\d{4}-\d{2}-\d{2}$/;

export function normalizeRecallOutcomes(input){
 const outcomes={};
 if(!input||typeof input!=='object'||Array.isArray(input))return outcomes;
 for(const [id,outcome] of Object.entries(input).sort(([a],[b])=>a.localeCompare(b))){
  if(id.length>140||!episodePattern.test(id)||!Number.isFinite(Date.parse(id.split('|')[2])))continue;
  const {day,correct,count,streak}=outcome??{};
  if(typeof day!=='string'||!dayPattern.test(day)||typeof correct!=='boolean'||!Number.isSafeInteger(count)||count<1)continue;
  const date=new Date(day+'T12:00:00Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==day)continue;
  if(correct&&streak!==undefined&&streak!==1&&(streak!==2||count<2))continue;
  const knownStreak=correct?(streak===1?1:streak===2&&count>=2?2:undefined):0;
  outcomes[id]={day,correct,count,...(knownStreak===undefined?{}:{streak:knownStreak})};
 }
 return outcomes;
}

export function mergeRecallOutcomes(local,remote){
 const merged=normalizeRecallOutcomes(remote);
 for(const [id,outcome] of Object.entries(normalizeRecallOutcomes(local))){
  const current=merged[id];
  // An outcome belongs to one attempt. Never add streaks or counts from different devices.
  // The committed outcome wins if both devices practiced the same episode on the same day.
  if(!current||outcome.day>current.day)merged[id]=outcome;
 }
 return normalizeRecallOutcomes(merged);
}

export async function syncRecallOutcomes(db,owner,readLocal,isCurrent){
 for(let attempt=0;attempt<3;attempt++){
  if(!isCurrent())return null;
  const {data:remote,error}=await db.from(table).select('outcomes,revision').eq('user_id',owner).maybeSingle();
  if(!isCurrent())return null;
  if(error)throw error;
  const outcomes=mergeRecallOutcomes(readLocal(),remote?.outcomes);
  if(JSON.stringify(outcomes)===JSON.stringify(normalizeRecallOutcomes(remote?.outcomes)))return outcomes;
  const result=remote
   ? await db.from(table).update({outcomes,revision:remote.revision+1})
    .eq('user_id',owner).eq('revision',remote.revision).select('revision').maybeSingle()
   : await db.from(table).insert({user_id:owner,outcomes}).select('revision').single();
  if(!isCurrent())return null;
  if(result.error&&result.error.code!=='23505')throw result.error;
  if(result.data)return outcomes;
 }
 throw Error('Concurrent recall synchronization');
}
