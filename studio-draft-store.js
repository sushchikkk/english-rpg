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
export function createStudioSubmissionTracker(storage){
 const pending=new Map(),settled=new Map();
 return {
  start(key,state,mark){
   if(pending.has(key))return null;
   let baseRaw=null,baseRead=false;
   try{baseRaw=storage.getItem(key);baseRead=true;}catch{}
   const op={key,state:JSON.parse(JSON.stringify(state)),mark,baseRaw,baseRead};
   pending.set(key,op);return op;
  },
  pending(key){return pending.has(key);},
  restore(key){return pending.get(key)?.state??settled.get(key)??null;},
  clearSettled(key){settled.delete(key);},
  finish(op,ok){
   if(pending.get(op.key)!==op)return null;
   const submitted=op.state;
   let latest={...submitted};
   try{
    const raw=storage.getItem(op.key);
    if(op.baseRead&&raw!==null&&raw!==op.baseRaw){
     const newer=JSON.parse(raw);
     if(newer&&typeof newer==='object'&&!Array.isArray(newer))latest={...newer};
    }
   }catch{}
   if(ok&&latest.signature===submitted.signature&&latest.lastSaved===submitted.lastSaved)latest.lastSaved=op.mark;
   let persisted=true;
   try{storage.setItem(op.key,JSON.stringify(latest));settled.delete(op.key);}
   catch{persisted=false;settled.set(op.key,latest);}
   pending.delete(op.key);
   return {state:latest,persisted};
  }
 };
}
