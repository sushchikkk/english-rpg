// One mounted studio/account owns one store. The fallback is never shared between accounts,
// never sent to the server and never represented as persistent storage.
export function createStudioDraftStore(storage){
 const unsaved=new Map(),unavailable=new Set();
 return {
  getItem(key){
   // A failed write is newer than any on-disk value, even if reads become possible again.
   if(unsaved.has(key))return unsaved.get(key);
   try{const value=storage.getItem(key);unavailable.delete(key);return value;}
   catch{unavailable.add(key);return null;}
  },
  setItem(key,value){
   const text=String(value);
   try{storage.setItem(key,text);unsaved.delete(key);unavailable.delete(key);return true;}
   catch{unsaved.set(key,text);unavailable.add(key);return false;}
  },
  persisted(key){return !unavailable.has(key)&&!unsaved.has(key);}
 };
}

// A pending journal write owns a specific account/exercise key, even when its
// editor is unmounted. Only submitted drafts receive the cross-mount fallback.
export const studioPendingKey=key=>'rpg-studio-pending-v1:'+key;
export function createStudioSubmissionTracker(storage){
 const pending=new Map(),settled=new Map(),unresolved=new Map();
 function readMarker(key){
  if(unresolved.has(key))return unresolved.get(key);
  try{const marker=JSON.parse(storage.getItem(studioPendingKey(key))||'null');
   return marker&&marker.key===key&&typeof marker.mark==='string'&&marker.state&&typeof marker.state==='object'&&!Array.isArray(marker.state)?marker:null;
  }catch{return null;}
 }
 function clearMarker(key){try{storage.setItem(studioPendingKey(key),'null');unresolved.delete(key);return true;}catch{return false;}}
 function latestState(op){
  let latest={...op.state};
  try{const raw=storage.getItem(op.key);
   if(op.baseRead&&raw!==null&&raw!==op.baseRaw){const newer=JSON.parse(raw);if(newer&&typeof newer==='object'&&!Array.isArray(newer))latest={...newer};}
  }catch{}
  return latest;
 }
 function acknowledge(op,latest,ok){if(ok&&latest.signature===op.state.signature&&latest.lastSaved===op.state.lastSaved)latest.lastSaved=op.mark;return latest;}
 function persist(key,state){
  try{storage.setItem(key,JSON.stringify(state));settled.delete(key);return true;}
  catch{settled.set(key,state);return false;}
 }
 return {
  start(key,state,mark){
   if(pending.has(key)||unresolved.has(key))return null;
   // An unreadable marker is not evidence that no earlier write is pending.
   // Require readable storage before sending a new cloud request.
   try{if(JSON.parse(storage.getItem(studioPendingKey(key))||'null')!==null)return null;}catch{return null;}
   let baseRaw=null,baseRead=false;
   try{baseRaw=storage.getItem(key);baseRead=true;}catch{}
   const op={key,state:JSON.parse(JSON.stringify(state)),mark,baseRaw,baseRead};
   // Save the submitted version before the network request. No cloud changes here.
   try{storage.setItem(studioPendingKey(key),JSON.stringify(op));}catch{return null;}
   pending.set(key,op);return op;
  },
  pending(key){return pending.has(key);},
  restore(key){const marker=readMarker(key);return pending.get(key)?.state??settled.get(key)??(marker?latestState(marker):null);},
  uncertain(key){return !pending.has(key)&&!!readMarker(key);},
  // Recovery must display the original submitted draft, not the current editor
  // or a newer draft from another tab. Return a detached private snapshot.
  submitted(key){
   if(pending.has(key))return null;
   const marker=readMarker(key);return marker?JSON.parse(JSON.stringify(marker.state)):null;
  },
  resolve(key,state,confirmed){
   if(pending.has(key))return null;
   const op=readMarker(key);if(!op)return null;
   const latest=acknowledge(op,{...state},confirmed);
   // Never unlock a recovered submission until its latest draft is durable.
   if(!persist(key,latest)||!clearMarker(key))return null;
   return {state:latest,persisted:true};
  },
  clearSettled(key){settled.delete(key);},
  finish(op,ok,uncertain=false){
   if(pending.get(op.key)!==op)return null;
   const latest=acknowledge(op,latestState(op),ok);
   const persisted=persist(op.key,latest);
   // A lost acknowledgement can follow a committed insert. Never clear that marker.
   if(uncertain)unresolved.set(op.key,op);
   else if(persisted||!ok)clearMarker(op.key);
   pending.delete(op.key);
   return {state:latest,persisted};
  }
 };
}
