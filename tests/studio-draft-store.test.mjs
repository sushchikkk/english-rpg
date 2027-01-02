import test from 'node:test';
import assert from 'node:assert/strict';
import {createStudioDraftStore,createStudioSubmissionTracker,studioPendingKey} from '../studio-draft-store.js';
test('failed writes supersede previously persisted values; successful retry removes fallback',()=>{
 const disk=new Map([['first','old']]);let block=false;
 const storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(block)throw Error('blocked');disk.set(k,v);}};
 const store=createStudioDraftStore(storage);
 assert.equal(store.getItem('first'),'old');block=true;
 assert.equal(store.setItem('first','new'),false);assert.equal(store.persisted('first'),false);assert.equal(store.getItem('first'),'new');
 assert.equal(store.setItem('second','different'),false);assert.equal(store.getItem('second'),'different');assert.equal(disk.get('first'),'old');
 const nextAccount=createStudioDraftStore(storage);assert.equal(nextAccount.getItem('second'),null);assert.equal(nextAccount.getItem('first'),'old');
 block=false;assert.equal(store.setItem('first','newest'),true);assert.equal(store.getItem('first'),'newest');assert.equal(store.persisted('first'),true);assert.equal(disk.get('first'),'newest');assert.equal(store.persisted('second'),false);
});
test('blocked reads and writes signal non-persistence without throwing',()=>{
 const store=createStudioDraftStore({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
 assert.equal(store.getItem('text'),null);assert.equal(store.persisted('text'),false);
 assert.equal(store.setItem('text','only in memory'),false);assert.equal(store.getItem('text'),'only in memory');
 assert.equal(store.persisted('text'),false);assert.equal(store.getItem('another'),null);
});
test('studio markers distinguish an unreadable draft from a known empty draft',async()=>{
 const {localStudioStatus,studioPracticeKey}=await import('../studio-selection.js');
 const item={name:'One',text:'Hi there.'},store=createStudioDraftStore({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
 assert.equal(localStudioStatus(store,'listening','uid',item),'Статус недоступен');
 store.setItem(studioPracticeKey('listening','uid',item),JSON.stringify({attempt:'Hi',checked:false,reference:item.text}));
 assert.equal(localStudioStatus(store,'listening','uid',item),'Черновик');
});

test('pending submissions stay scoped to the original key, acknowledge only that draft, and retry after failure',()=>{
 const disk=new Map();let blocked=false;
 const store={getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error('blocked');disk.set(k,v);}};
 const tracker=createStudioSubmissionTracker(store),one='a:exercise',other='b:exercise',state={signature:'questions',retell:'Private submission',lastSaved:''};
 const op=tracker.start(one,state,'mark-one');assert.ok(op);assert.equal(tracker.start(one,state,'duplicate'),null);assert.equal(tracker.pending(one),true);assert.equal(tracker.pending(other),false);assert.equal(tracker.restore(other),null);
 blocked=true;const failed=tracker.finish(op,false);assert.equal(failed.persisted,false);assert.equal(tracker.restore(one).retell,state.retell);assert.equal(tracker.restore(one).lastSaved,'');assert.equal(tracker.pending(one),false);
 assert.equal(tracker.uncertain(one),true);assert.equal(tracker.start(one,state,'mark-one'),null);
 blocked=false;assert.ok(tracker.resolve(one,state,false));const retry=tracker.start(one,state,'mark-one');assert.ok(retry);tracker.finish(retry,true);assert.equal(JSON.parse(disk.get(one)).lastSaved,'mark-one');assert.equal(tracker.restore(other),null);assert.equal(tracker.restore(one),null);
});
test('successful delayed acknowledgement preserves a newer durable version and never overwrites newer acknowledgement',()=>{
 const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},tracker=createStudioSubmissionTracker(storage);
 const old={signature:'questions',retell:'Old',lastSaved:''},key='one:reading';disk.set(key,JSON.stringify(old));
 const first=tracker.start(key,old,'old-mark');disk.set(key,JSON.stringify({...old,retell:'New'}));const end=tracker.finish(first,true);assert.equal(end.state.retell,'New');assert.equal(end.state.lastSaved,'old-mark');
 const second=tracker.start(key,end.state,'new-mark');disk.set(key,JSON.stringify({...end.state,retell:'Newer',lastSaved:'newer-tab-mark'}));const secondEnd=tracker.finish(second,true);assert.equal(secondEnd.state.retell,'Newer');assert.equal(secondEnd.state.lastSaved,'newer-tab-mark');
});

test('reload recovers an unresolved submission without sending; confirmed prior version leaves newer edits intact',()=>{
 const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},key='rpg-reading-v1:one:lesson',old={signature:'questions',retell:'Old',lastSaved:''};
 disk.set(key,JSON.stringify(old));
 const first=createStudioSubmissionTracker(storage),op=first.start(key,old,'old-mark');assert.ok(op);
 const newer={...old,retell:'New'};disk.set(key,JSON.stringify(newer));
 const reload=createStudioSubmissionTracker(storage);assert.equal(reload.uncertain(key),true);assert.equal(reload.pending(key),false);assert.equal(reload.uncertain('rpg-reading-v1:two:lesson'),false);assert.equal(reload.restore(key).retell,'New');assert.equal(reload.start(key,newer,'new-mark'),null);
 const resolution=reload.resolve(key,newer,true);assert.equal(resolution.state.retell,'New');assert.equal(resolution.state.lastSaved,'old-mark');assert.equal(reload.uncertain(key),false);assert.equal(reload.restore(key),null);
 assert.ok(reload.start(key,resolution.state,'new-mark'));
});
test('recovery cannot unlock until the draft and marker are saved; explicit absence permits manual retry',()=>{
 const disk=new Map();let blocked=false;const storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error('blocked');disk.set(k,v);}},key='rpg-speaking-v1:one:lesson',state={notes:'My notes',lastSaved:''};
 createStudioSubmissionTracker(storage).start(key,state,'mark');
 const reload=createStudioSubmissionTracker(storage);assert.equal(reload.restore(key).notes,state.notes);
 blocked=true;assert.equal(reload.resolve(key,state,false),null);assert.equal(reload.uncertain(key),true);assert.equal(reload.start(key,state,'mark'),null);
 blocked=false;assert.ok(reload.resolve(key,state,false));assert.equal(JSON.parse(disk.get(key)).lastSaved,'');assert.equal(disk.get(studioPendingKey(key)),'null');assert.ok(reload.start(key,state,'mark'));
});
test('completed submission leaves no unresolved marker in a fresh tracker',()=>{
 const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},key='dictation',state={signature:'text',attempt:'Text',lastSaved:''},tracker=createStudioSubmissionTracker(storage);
 const op=tracker.start(key,state,'mark');tracker.finish(op,true);const reload=createStudioSubmissionTracker(storage);
 assert.equal(reload.uncertain(key),false);assert.equal(JSON.parse(disk.get(key)).lastSaved,'mark');
});

test('submission cannot begin with an unreadable or unsavable pending marker',()=>{
 const disk=new Map();let blockedRead=false,blockedWrite=false;
 const key='one:reading',marker=studioPendingKey(key),state={signature:'questions',retell:'Private draft',lastSaved:''};
 const storage={getItem:k=>{if(k===marker&&blockedRead)throw Error('read blocked');return disk.get(k)??null;},setItem:(k,v)=>{if(k===marker&&blockedWrite)throw Error('write blocked');disk.set(k,v);}};
 const tracker=createStudioSubmissionTracker(storage);
 blockedWrite=true;assert.equal(tracker.start(key,state,'mark'),null);assert.equal(tracker.pending(key),false);assert.equal(disk.has(marker),false);
 blockedWrite=false;blockedRead=true;assert.equal(tracker.start(key,state,'mark'),null);assert.equal(tracker.pending(key),false);
 blockedRead=false;assert.ok(tracker.start(key,state,'mark'));assert.equal(tracker.pending(key),true);
 const reloaded=createStudioSubmissionTracker(storage);blockedRead=true;assert.equal(reloaded.start(key,state,'duplicate'),null);
 blockedRead=false;assert.equal(reloaded.uncertain(key),true);assert.equal(JSON.parse(disk.get(marker)).mark,'mark');
});

test('unknown response keeps submitted version unresolved even if marker reads temporarily fail',()=>{
 const disk=new Map();let blocked=false;
 const storage={getItem:k=>{if(blocked)throw Error('offline');return disk.get(k)??null;},setItem:(k,v)=>disk.set(k,v)},key='one:reading',state={signature:'questions',retell:'Draft',lastSaved:''};
 const tracker=createStudioSubmissionTracker(storage),op=tracker.start(key,state,'mark');
 blocked=true;const result=tracker.finish(op,false,true);assert.equal(result.state.lastSaved,'');assert.equal(tracker.uncertain(key),true);assert.equal(tracker.start(key,state,'duplicate'),null);
 blocked=false;const reload=createStudioSubmissionTracker(storage);assert.equal(reload.uncertain(key),true);assert.equal(reload.start(key,state,'duplicate'),null);
 assert.ok(reload.resolve(key,state,true));assert.equal(JSON.parse(disk.get(key)).lastSaved,'mark');
});


test('submitted recovery snapshot is detached, account-scoped and unchanged by newer editor drafts',()=>{
 const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},key='rpg-speaking-v1:one:lesson',old={notes:'Old private note',turnNotes:{Prompt:'Old answer'},lastSaved:''};
 const original=createStudioSubmissionTracker(storage);disk.set(key,JSON.stringify(old));const op=original.start(key,old,'mark');assert.ok(op);assert.equal(original.submitted(key),null);
 const newer={...old,notes:'New note'};disk.set(key,JSON.stringify(newer));const reload=createStudioSubmissionTracker(storage);
 assert.equal(reload.restore(key).notes,'New note');assert.equal(reload.submitted(key).notes,'Old private note');assert.equal(reload.submitted('rpg-speaking-v1:two:lesson'),null);
 const copy=reload.submitted(key);copy.turnNotes.Prompt='Modified copy';assert.equal(reload.submitted(key).turnNotes.Prompt,'Old answer');
 assert.ok(reload.resolve(key,newer,true));assert.equal(reload.submitted(key),null);assert.equal(JSON.parse(disk.get(key)).notes,'New note');
});
