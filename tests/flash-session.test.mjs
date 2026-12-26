import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flashCheckpoint,flashCheckpointKey,reviewFingerprint,restoreFlashCheckpoint,flashDirectionPool} from '../flash-session.js';
const words=[{id:1,word:'one',translation:'один'},{id:2,word:'two',translation:'два'},{id:3,word:'three',translation:'три'}];
const now=Date.parse('2026-01-01T10:00:00Z');
const due={due_at:'2025-12-30T00:00:00Z',last_reviewed_at:'2025-12-20T00:00:00Z',repetitions:2};
test('resume an interrupted deck in order without revealing the answer or restoring ratings as progress',()=>{
 const progress=new Map([[2,due]]),baseline=new Map(words.map(w=>[w.id,reviewFingerprint(progress.get(w.id))]));
 const data=flashCheckpoint({pending:words.slice(1),baseline,ratings:['good'],scope:'filtered',mode:'mixed',limit:5});
 const restored=restoreFlashCheckpoint(data,words,progress,now);
 assert.deepEqual(restored.pending.map(w=>w.id),[2,3]);assert.deepEqual(restored.ratings,['good']);assert.equal(restored.skipped,0);
 assert.equal(restoreFlashCheckpoint({...data,pending:[data.pending[0],data.pending[0]]},words,progress,now),null);
 assert.notEqual(flashCheckpointKey('one'),flashCheckpointKey('two'));
});
test('a late successful save or changed remote schedule cannot replay an old pending review',()=>{
 const progress=new Map([[2,due]]),baseline=new Map(words.map(w=>[w.id,reviewFingerprint(progress.get(w.id))]));
 const data=flashCheckpoint({pending:words,baseline,ratings:[],scope:'all',mode:'mixed',limit:5});
 progress.set(1,{due_at:'2026-01-02T00:00:00Z',last_reviewed_at:'2026-01-01T09:00:00Z',repetitions:1});
 progress.set(2,{...due,last_reviewed_at:'2026-01-01T09:00:00Z'}); // even if still due, changed review state
 const restored=restoreFlashCheckpoint(data,words,progress,now);
 assert.deepEqual(restored.pending.map(w=>w.id),[3]);assert.deepEqual(restored.ratings,[]);assert.equal(restored.skipped,2);
 const resumed=flashCheckpoint({...restored,pending:restored.pending});assert.equal(restoreFlashCheckpoint(resumed,words,progress,now).skipped,2);
});
test('invalid, oversized or unavailable cards do not reopen as valid reviews',()=>{
 const baseline=new Map([[1,null],[2,null]]),data=flashCheckpoint({pending:words.slice(0,2),baseline,ratings:[],scope:'all',mode:'new',limit:5});
 assert.equal(restoreFlashCheckpoint({...data,version:2},words,new Map(),now),null);
 assert.equal(restoreFlashCheckpoint({...data,ratings:['invalid']},words,new Map(),now),null);
 assert.equal(restoreFlashCheckpoint({...data,limit:99},words,new Map(),now),null);
 const restored=restoreFlashCheckpoint(data,[{...words[0],translation:''}],new Map(),now);
 assert.deepEqual(restored.pending,[]);assert.equal(restored.skipped,2);
});

test('reverse directions preserve only translated cards and old checkpoints default to English first',()=>{
 const pool=[...words,{id:4,word:'four',definition_en:'the number'}];
 assert.deepEqual(flashDirectionPool(pool,'ru-en').map(w=>w.id),[1,2,3]);
 const progress=new Map([[4,due]]),baseline=new Map(pool.map(w=>[w.id,reviewFingerprint(progress.get(w.id))]));
 const data=flashCheckpoint({pending:pool,baseline,ratings:[],scope:'all',mode:'mixed',direction:'ru-en',limit:5});
 const restored=restoreFlashCheckpoint(data,pool,progress,now);
 assert.equal(restored.direction,'ru-en');assert.equal(restored.skipped,1);assert.deepEqual(restored.pending.map(w=>w.id),[1,2,3]);
 assert.equal(restoreFlashCheckpoint({...data,direction:'unknown'},pool,progress,now),null);
 const legacy={...data};delete legacy.direction;
 assert.equal(restoreFlashCheckpoint(legacy,pool,progress,now).direction,'en-ru');
});
