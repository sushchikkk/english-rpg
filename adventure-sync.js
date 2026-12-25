const table = 'rpg_daily_plans';
const fields = 'minutes,checked,note,revision';

export async function readAdventure(db, scope) {
 const {data,error} = await db.from(table).select(fields)
  .eq('user_id',scope.owner).eq('day',scope.day).maybeSingle();
 if(error)throw error;
 return data;
}

export async function readAdventureMonth(db, owner, start, end) {
 const {data,error}=await db.from(table).select('day,minutes,checked')
  .eq('user_id',owner).gte('day',start).lt('day',end).order('day');
 if(error)throw error;
 return data??[];
}

export function sameAdventure(a,b) {
 return !!a && !!b && a.minutes===b.minutes && a.note===b.note
  && a.checked.length===b.checked.length && a.checked.every(mark=>b.checked.includes(mark));
}

export async function saveAdventure(db, scope, snapshot, expectedRevision, isCurrent=()=>true) {
 const remote=await readAdventure(db,scope);
 if(!isCurrent())return {cancelled:true};
 // A retry after a lost response can adopt the committed revision.
 if(sameAdventure(remote,snapshot))return {revision:remote.revision};
 if((remote?.revision??null)!==expectedRevision)return {conflict:true};

 if(!remote){
  const {data,error}=await db.from(table)
   .insert({...snapshot,user_id:scope.owner,day:scope.day}).select('revision').single();
  if(error?.code==='23505')return {conflict:true};
  if(error)throw error;
  return {revision:data.revision};
 }

 const {data,error}=await db.from(table).update({...snapshot,revision:expectedRevision+1})
  .eq('user_id',scope.owner).eq('day',scope.day).eq('revision',expectedRevision)
  .select('revision').maybeSingle();
 if(error)throw error;
 return data ? {revision:data.revision} : {conflict:true};
}
