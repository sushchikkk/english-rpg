import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createWritingWorkshop,writingStateLabel,writingSnapshot} from '../writing-workshop.js';
test('writing quest status is local practice, not evidence of mastery',()=>{
 const state={draft:'Original',revision:'Revision',stage:'revision',lastSaved:''};
 assert.equal(writingStateLabel(state),'Редактура');
 state.lastSaved=writingSnapshot(state);assert.equal(writingStateLabel(state),'В журнале');
 state.revision+=' edit';assert.equal(writingStateLabel(state),'Редактура');
 assert.equal(writingStateLabel({...state,stage:'draft'}),'Черновик');
});
test('writing workshop remembers the selected quest and statuses separately for each account',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'});
 const oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='one';const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 const create=()=>createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>true,goJournal:()=>{}});
 try{
  let panel=create();panel.setAccount(uid);assert.equal($('writingQuest').value,'platform-three');
  const label=id=>[...$('writingQuest').options].find(o=>o.value===id).textContent;
  const change=id=>{$('writingQuest').value=id;$('writingQuest').dispatchEvent(new dom.window.Event('change'));};
  const input=(id,text)=>{$(id).value=text;$(id).dispatchEvent(new dom.window.Event('input'));};
  input('writingDraft','First private story');assert.match(label('platform-three'),/Черновик/);
  change('midnight-exhibition');input('writingDraft','Second private story');$('writingReview').click();
  input('writingRevision','Second private revision');assert.match(label('midnight-exhibition'),/Редактура/);
  await $('writingSave').onclick();assert.match(label('midnight-exhibition'),/В журнале/);
  panel.setAccount(uid);assert.equal($('writingQuest').value,'midnight-exhibition');
  panel=create();panel.setAccount(uid);assert.equal($('writingQuest').value,'midnight-exhibition');assert.equal($('writingRevision').value,'Second private revision');assert.match(label('platform-three'),/Черновик/);
  uid='two';panel.setAccount(uid);assert.equal($('writingQuest').value,'platform-three');assert.equal($('writingDraft').value,'');assert.match(label('midnight-exhibition'),/Не начато/);
  uid='one';panel.setAccount(uid);assert.equal($('writingQuest').value,'midnight-exhibition');assert.equal($('writingRevision').value,'Second private revision');
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});
