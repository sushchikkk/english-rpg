import test from 'node:test';
import assert from 'node:assert/strict';
import {createStudioDraftStore} from '../studio-draft-store.js';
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
