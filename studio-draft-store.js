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
