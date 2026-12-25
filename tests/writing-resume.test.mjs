import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createWritingWorkshop,writingStateLabel,writingSnapshot,writingQuests,writingPacket} from '../writing-workshop.js';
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
  const groups=[...$('writingQuest').querySelectorAll('optgroup')];assert.equal(groups.length,new Set(writingQuests.map(q=>q.level)).size);for(const group of groups){assert.ok(group.children.length);assert.ok([...group.children].every(option=>writingQuests.find(q=>q.id===option.value)?.level===group.label));}
  const label=id=>[...$('writingQuest').options].find(o=>o.value===id).textContent;
  const change=id=>{$('writingQuest').value=id;$('writingQuest').dispatchEvent(new dom.window.Event('change'));};
  const input=(id,text)=>{$(id).value=text;$(id).dispatchEvent(new dom.window.Event('input'));};
  input('writingDraft','First private story');assert.match(label('platform-three'),/Черновик/);
  change('midnight-exhibition');input('writingDraft','Second private story');$('writingReview').click();
  input('writingRevision','Second private revision');assert.match(label('midnight-exhibition'),/Редактура/);
  await $('writingSave').onclick();assert.match(label('midnight-exhibition'),/В журнале/);
  panel.setAccount(uid);assert.equal($('writingQuest').value,'midnight-exhibition');
  panel=create();panel.setAccount(uid);assert.equal($('writingQuest').value,'midnight-exhibition');assert.equal($('writingRevision').value,'Second private revision');assert.match(label('platform-three'),/Черновик/);
  change('city-memory');input('writingDraft','New private draft');assert.match(label('city-memory'),/Черновик/);change('midnight-exhibition');
  uid='two';panel.setAccount(uid);assert.equal($('writingQuest').value,'platform-three');assert.equal($('writingDraft').value,'');assert.match(label('midnight-exhibition'),/Не начато/);assert.match(label('city-memory'),/Не начато/);
  uid='one';panel.setAccount(uid);assert.equal($('writingQuest').value,'midnight-exhibition');assert.equal($('writingRevision').value,'Second private revision');change('city-memory');assert.equal($('writingDraft').value,'New private draft');
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('new writing quests supply individual prompts and honest coaching instructions',()=>{
 const ids=['new-neighbour','rainy-day-plan','second-hand-discovery','missed-rehearsal','library-game-budget','festival-aftercare','city-memory'];
 for(const id of ids){
  const q=writingQuests.find(x=>x.id===id);assert.ok(q);assert.ok(q.prompt.length>100);assert.equal(q.plan.length,3);assert.equal(q.checks.length,5);
  const packet=writingPacket(q,{draft:'My draft.',stage:'draft'});assert.match(packet,/do not invent errors/);assert.match(packet,/stylistic preference/);assert.match(packet,/Do not assign XP/);
  assert.ok(packet.includes(q.prompt));
 }
});
