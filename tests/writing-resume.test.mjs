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

test('source-based missions span six levels and include source context in the coaching packet',()=>{
 const missions=writingQuests.filter(q=>q.source?.length);
 assert.equal(missions.length,6);
 assert.deepEqual(missions.map(q=>q.level),['A0–A1','A2','B1','B2','C1','C2+']);
 for(const q of missions){
  assert.ok(q.source.every(x=>x.title&&x.text.length>100));
  const packet=writingPacket(q,{draft:'My response',stage:'draft'});
  for(const item of q.source){assert.ok(packet.includes(item.title));assert.ok(packet.includes(item.text));}
  assert.match(packet,/accurately used the supplied source material/);
  assert.match(packet,/Do not assign XP/);
  assert.ok(packet.includes(q.prompt));
 }
 assert.doesNotMatch(writingPacket(writingQuests[0],{draft:'My response',stage:'draft'}),/supplied source material/);
});

test('source materials render for selected quest, survive revision, and do not leak across quests',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'});
 const oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='source-owner',record=null;
 const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 try{
  const panel=createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async(...args)=>{record=args;return true;},goJournal:()=>{}});
  panel.setAccount(uid);assert.ok($('writingSource').hidden);
  $('writingQuest').value='source-platform-change';$('writingQuest').dispatchEvent(new dom.window.Event('change'));
  assert.equal($('writingSource').hidden,false);assert.equal($('writingSource').querySelectorAll('h4').length,2);
  assert.match($('writingSource').textContent,/platform 6/);
  $('writingDraft').value='My response to the announcement.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  $('writingReview').click();assert.match($('writingSource').textContent,/platform 6/);
  await $('writingSave').onclick();assert.equal(record[3].verified,false);assert.match(record[2],/platform 6/);
  $('writingQuest').value='platform-three';$('writingQuest').dispatchEvent(new dom.window.Event('change'));assert.ok($('writingSource').hidden);assert.equal($('writingSource').textContent,'');
  uid='other';panel.setAccount(uid);assert.ok($('writingSource').hidden);assert.equal($('writingDraft').value,'');
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('time quests present fictional timelines without answers, preserve drafts and include chronology in coaching',async()=>{
 const quests=writingQuests.filter(q=>q.timeline?.length);
 assert.deepEqual(quests.map(q=>q.id),['timeline-lost-library-pass','timeline-market-opening','timeline-studio-documentary']);
 for(const q of quests){assert.ok(q.timeline.length>=4);assert.ok(q.timeline.every(([time,note])=>time&&note));assert.equal(q.plan.length,3);assert.equal(q.checks.length,5);const packet=writingPacket(q,{draft:'My draft',stage:'draft'});assert.match(packet,/Fictional timeline/);assert.match(packet,/different natural tense/);assert.match(packet,/Do not assign XP/);for(const [time,note] of q.timeline){assert.ok(packet.includes(time));assert.ok(packet.includes(note));}}
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='time-owner',record=null;const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 try{
  const panel=createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async(...args)=>{record=args;return true;},goJournal:()=>{}});
  panel.setAccount(uid);assert.ok($('writingTimeline').hidden);
  const select=id=>{$('writingQuest').value=id;$('writingQuest').dispatchEvent(new dom.window.Event('change'));};
  select('timeline-market-opening');assert.equal($('writingTimeline').hidden,false);assert.equal($('writingTimeline').querySelectorAll('li').length,5);assert.match($('writingTimeline').textContent,/Tomorrow, 08:00/);assert.equal($('writingChecks'),null);
  $('writingDraft').value='My own draft.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  $('writingReview').click();assert.ok($('writingChecks'));assert.equal($('writingTimeline').querySelectorAll('li').length,5);
  await $('writingSave').onclick();assert.equal(record[3].verified,false);assert.equal(record[3].quest_id,'timeline-market-opening');assert.match(record[2],/Tomorrow, 10:00/);
  select('timeline-studio-documentary');assert.equal($('writingDraft').value,'');assert.doesNotMatch($('writingTimeline').textContent,/Power cut/);
  select('timeline-market-opening');assert.equal($('writingDraft').value,'My own draft.');
  select('platform-three');assert.ok($('writingTimeline').hidden);assert.equal($('writingTimeline').textContent,'');
  uid='other';panel.setAccount(uid);select('timeline-market-opening');assert.equal($('writingDraft').value,'');
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('blocked storage keeps latest draft and revision while switching quests, without leaking between accounts',()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;
 const backing=dom.window.localStorage;
 let blocked=false;
 globalThis.localStorage={
  getItem:key=>backing.getItem(key),
  setItem:(key,value)=>{if(blocked)throw new Error('QuotaExceeded');backing.setItem(key,value);}
 };
 let uid='one';const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 const select=id=>{$('writingQuest').value=id;$('writingQuest').dispatchEvent(new dom.window.Event('change'));};
 const input=(id,text)=>{$(id).value=text;$(id).dispatchEvent(new dom.window.Event('input'));};
 try{
  const panel=createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>true,goJournal:()=>{}});
  panel.setAccount(uid);input('writingDraft','Original saved version');
  blocked=true;input('writingDraft','New unsaved draft');$('writingReview').click();input('writingRevision','New unsaved revision');
  assert.match($('writingStorage').textContent,/только до выхода из аккаунта или перезагрузки/);
  select('midnight-exhibition');input('writingDraft','Second unsaved draft');
  select('platform-three');assert.equal($('writingDraft').value,'New unsaved draft');assert.equal($('writingRevision').value,'New unsaved revision');
  assert.match($('writingStorage').textContent,/только до выхода/);
  // When writes work again, the recovered version becomes durable.
  blocked=false;input('writingRevision','Recovered revision');
  assert.match($('writingStorage').textContent,/хранится локально/);
  assert.equal(JSON.parse(backing.getItem('rpg-writing-v1:one:platform-three')).revision,'Recovered revision');
  select('midnight-exhibition');assert.equal($('writingDraft').value,'Second unsaved draft');
  uid='two';panel.setAccount(uid);select('midnight-exhibition');assert.equal($('writingDraft').value,'');
  uid='one';panel.setAccount(uid);select('platform-three');assert.equal($('writingRevision').value,'Recovered revision');
  select('midnight-exhibition');assert.equal($('writingDraft').value,'');
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});
