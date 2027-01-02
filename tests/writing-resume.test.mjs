import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createWritingWorkshop,writingStateLabel,writingSnapshot,writingQuests,writingPacket,countWritingWords} from '../writing-workshop.js';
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
 assert.equal(missions.length,15);
 assert.deepEqual(missions.map(q=>q.level),['A0–A1','A2','B1','B2','C1','C2+','A2–B1','A2–B1','A2–B1','A2–B1','B2–C1','A2–B1','B1','C1','C2+']);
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

test('writing submission stays single-flight for the original account across sign-out and return',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='one';const host=document.getElementById('workshop'),$=id=>document.getElementById(id),requests=[];
 const saveRecord=(...args)=>new Promise(resolve=>requests.push({uid,args,resolve}));
 const input=(id,text)=>{$(id).value=text;$(id).dispatchEvent(new dom.window.Event('input'));};
 const switchTo=(id,panel)=>{uid=id;panel.setAccount(id);};
 try{
  const panel=createWritingWorkshop({host,getUser:()=>uid?{id:uid}:null,saveRecord,goJournal:()=>{}});
  panel.setAccount(uid);input('writingDraft','Original draft from account one.');$('writingReview').click();input('writingRevision','Private revised version from account one.');
  const stale=$('writingSave');const first=stale.onclick();assert.equal(requests.length,1);assert.equal($('writingRevision').readOnly,true);assert.match($('writingStatus').textContent,/Сохраняю/);
  switchTo(null,panel);assert.equal($('writingDraft'),null);switchTo('two',panel);assert.equal($('writingDraft').value,'');
  input('writingDraft','Unrelated private draft from account two.');await stale.onclick();assert.equal(requests.length,1);
  switchTo('one',panel);assert.equal($('writingRevision').value,'Private revised version from account one.');assert.equal($('writingSave').disabled,true);assert.equal($('writingQuest').disabled,true);assert.match($('writingStatus').textContent,/Сохраняю/);
  await $('writingSave').onclick();assert.equal(requests.length,1);
  requests[0].resolve(true);await first;assert.equal($('writingSave').disabled,true);assert.match($('writingSave').textContent,/Эта версия в журнале/);
  const saved=JSON.parse(localStorage.getItem('rpg-writing-v1:one:platform-three'));assert.equal(saved.lastSaved,writingSnapshot(saved));
  switchTo('two',panel);assert.equal($('writingDraft').value,'Unrelated private draft from account two.');assert.equal($('writingSave').disabled,false);
  const second=$('writingSave').onclick();switchTo('one',panel);assert.equal($('writingSave').disabled,true);
  requests[1].resolve(true);await second;assert.equal($('writingRevision').value,'Private revised version from account one.');
  switchTo('two',panel);assert.match($('writingSave').textContent,/Эта версия в журнале/);assert.equal($('writingSave').disabled,true);assert.equal(requests.length,2);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('writing save with blocked browser storage restores only its submitted version and permits retry after failure',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;
 const backing=dom.window.localStorage;let blocked=true;
 globalThis.localStorage={getItem:key=>backing.getItem(key),setItem:(key,value)=>{if(blocked&&!key.endsWith(':submission'))throw Error('QuotaExceeded');backing.setItem(key,value);},removeItem:key=>backing.removeItem(key)};
 const $=id=>document.getElementById(id),host=$('workshop'),requests=[];let uid='one';
 const panel=createWritingWorkshop({host,getUser:()=>uid?{id:uid}:null,saveRecord:(...args)=>new Promise(resolve=>requests.push({args,resolve})),goJournal:()=>{}});
 const switchTo=id=>{uid=id;panel.setAccount(id);};
 try{
  switchTo('one');$('writingDraft').value='Only submitted text belongs to user one.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  const first=$('writingSave').onclick();switchTo('two');assert.equal($('writingDraft').value,'');requests[0].resolve(false);await first;assert.equal($('writingDraft').value,'');
  switchTo('one');assert.equal($('writingDraft').value,'Only submitted text belongs to user one.');assert.equal($('writingSave').disabled,false);
  const retry=$('writingSave').onclick();switchTo('two');requests[1].resolve(true);await retry;assert.equal($('writingDraft').value,'');
  switchTo('one');assert.equal($('writingDraft').value,'Only submitted text belongs to user one.');assert.match($('writingSave').textContent,/Сначала проверь журнал/);assert.match($('writingStorage').textContent,/Отправленная версия доступна/);
  await $('writingSave').onclick();assert.equal(requests.length,2);blocked=false;$('writingAlreadySaved').click();
  $('writingDraft').value='New editable version.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));assert.equal($('writingSave').disabled,false);
  const persisted=JSON.parse(backing.getItem('rpg-writing-v1:one:platform-three'));assert.equal(persisted.draft,'New editable version.');assert.notEqual(persisted.lastSaved,writingSnapshot(persisted));
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('writing acknowledgement preserves a newer durable draft from another tab',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='one',finish;const $=id=>document.getElementById(id);
 try{
  const panel=createWritingWorkshop({host:$('workshop'),getUser:()=>({id:uid}),saveRecord:()=>new Promise(resolve=>finish=resolve),goJournal:()=>{}});
  panel.setAccount(uid);$('writingDraft').value='First submitted version.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  const write=$('writingSave').onclick(),key='rpg-writing-v1:one:platform-three';
  uid='two';panel.setAccount(uid);
  const old=JSON.parse(localStorage.getItem(key));const next={...old,draft:'A later edit in another tab.'};localStorage.setItem(key,JSON.stringify(next));
  finish(true);await write;assert.equal($('writingDraft').value,'');
  uid='one';panel.setAccount(uid);assert.equal($('writingDraft').value,next.draft);assert.equal($('writingSave').disabled,false);
  const stored=JSON.parse(localStorage.getItem(key));assert.equal(stored.lastSaved,writingSnapshot(old));assert.notEqual(stored.lastSaved,writingSnapshot(stored));
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});


test('focused writing quests supply substantial linked texts and transfer grammar focus to review',()=>{
 const ids=['focus-small-words-city','focus-verb-patterns-habit','focus-cohesion-mystery'];
 const focus=ids.map(id=>writingQuests.find(q=>q.id===id));
 for(const q of focus){assert.ok(q);assert.ok(q.min>=150&&q.max<=250);assert.equal(q.plan.length,3);assert.equal(q.checks.length,5);const packet=writingPacket(q,{draft:'Synthetic response.',stage:'draft'});assert.ok(packet.includes('Specific focus: '+q.coachingFocus));assert.match(packet,/Do not assign XP/);}
 assert.match(focus[0].coachingFocus,/articles/);
 assert.match(focus[1].coachingFocus,/gerund\/infinitive/);
 assert.match(focus[2].coachingFocus,/semicolon is optional/);
 assert.doesNotMatch(writingPacket(writingQuests[0],{draft:'Synthetic response.',stage:'draft'}),/Specific focus/);
});


test('independent writing lab hides its worked response until a full draft and revision, without changing text or XP',()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 const host=document.getElementById('workshop'),$=id=>document.getElementById(id);let writes=0,uid='lab-one';
 const create=()=>createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>{writes++;return true},goJournal:()=>{}});
 try{
  const quest=writingQuests.find(q=>q.id==='model-borrowed-camera');assert.ok(quest);assert.ok(countWritingWords(quest.model)>=quest.min&&countWritingWords(quest.model)<=quest.max);
  let panel=create();panel.setAccount(uid);$('writingQuest').value=quest.id;$('writingQuest').dispatchEvent(new dom.window.Event('change'));
  assert.equal($('writingModelToggle'),null);assert.ok(!host.textContent.includes(quest.model));
  const synthetic='A synthetic test sentence. '.repeat(40);
  $('writingDraft').value=synthetic;$('writingDraft').dispatchEvent(new dom.window.Event('input'));$('writingReview').click();
  assert.ok($('writingModelToggle'));assert.equal($('writingModelToggle').disabled,false);assert.equal($('writingModel').textContent,'');
  $('writingModelToggle').click();assert.equal($('writingModel').hidden,false);assert.ok($('writingModel').textContent.includes(quest.model));assert.equal($('writingRevision').value,synthetic);assert.equal(writes,0);
  $('writingModelToggle').click();assert.equal($('writingModel').textContent,'');assert.equal($('writingModel').hidden,true);
  panel=create();panel.setAccount(uid);assert.equal($('writingRevision').value,synthetic);assert.equal($('writingModel').textContent,'');assert.equal(writes,0);
  uid='lab-two';panel.setAccount(uid);assert.equal($('writingDraft').value,'');assert.equal($('writingModelToggle'),null);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('independent writing models meet the word range and mixing tenses model preserves the timeline',()=>{
 for(const id of ['model-cinema-evening','model-borrowed-camera','model-community-exhibit']){
  const quest=writingQuests.find(q=>q.id===id);assert.ok(quest);assert.ok(countWritingWords(quest.model)>=quest.min&&countWritingWords(quest.model)<=quest.max);
 }
 const quest=writingQuests.find(q=>q.id==='model-borrowed-camera');
 assert.match(quest.model,/had left the memory card/);assert.match(quest.model,/While my friend was buying coffee/);assert.match(quest.model,/twenty past ten/);assert.match(quest.model,/Since then, I have started/);assert.match(quest.coachingFocus,/Accept simpler natural alternatives/);
});

test('verb-pattern lab model teaches meaning contrasts through a substantial connected response',()=>{
 const q=writingQuests.find(q=>q.id==='model-community-exhibit');assert.equal(q.level,'B1–B2');assert.equal(q.checks.length,5);assert.equal(q.plan.length,3);
 assert.match(q.model,/stopped checking/);assert.match(q.model,/stopped to measure/);assert.match(q.model,/remember helping/);assert.match(q.model,/remember to ask/);
 assert.match(writingPacket(q,{draft:'Synthetic essay.',stage:'draft'}),/contrast stop doing \/ stop to do/);
 assert.ok(!writingPacket(q,{draft:'Synthetic essay.',stage:'draft'}).includes(q.model));
});

test('record shop writing lab teaches indirect questions and preserves uncertainty without leaking the model',()=>{
 const quest=writingQuests.find(q=>q.id==='model-record-shop-message');assert.ok(quest);assert.equal(quest.level,'B1–B2');assert.equal(quest.plan.length,3);assert.equal(quest.checks.length,5);
 assert.ok(countWritingWords(quest.model)>=quest.min&&countWritingWords(quest.model)<=quest.max);
 assert.match(quest.model,/asked her when the next shipment was due/);assert.match(quest.model,/asked whether I could reserve/);assert.match(quest.model,/could not confirm the date/);assert.match(quest.model,/I have not reserved a copy yet/);
 const packet=writingPacket(quest,{draft:'Synthetic reply.',stage:'draft'});assert.match(packet,/indirect question word order/);assert.ok(!packet.includes(quest.model));assert.ok(!packet.includes(quest.modelNotes[0]));
});

test('vintage repair writing lab teaches meaning contrasts without revealing the model in the draft packet',()=>{
 const quest=writingQuests.find(q=>q.id==='model-vintage-repair');assert.ok(quest);assert.equal(quest.level,'B1–B2');
 assert.equal(quest.plan.length,3);assert.equal(quest.checks.length,5);
 assert.ok(countWritingWords(quest.model)>=quest.min&&countWritingWords(quest.model)<=quest.max);
 for(const pattern of [/tried rubbing/,/tried to remove/,/meant to take/,/mean replacing/,/regret pulling/])assert.match(quest.model,pattern);
 const packet=writingPacket(quest,{draft:'Synthetic reply.',stage:'draft'});assert.match(packet,/try to do \/ try doing/);assert.ok(!packet.includes(quest.model));assert.ok(!packet.includes(quest.modelNotes[0]));
});

test('writing navigator counts browser drafts and resumes another quest without losing text or crossing accounts',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='one';const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 const panel=createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>true,goJournal:()=>{}});
 const input=text=>{$('writingDraft').value=text;$('writingDraft').dispatchEvent(new dom.window.Event('input'));};
 try{
  panel.setAccount(uid);assert.match($('writingOverview').textContent,new RegExp(writingQuests.length+' новых'));
  assert.equal($('writingResumeDraft').disabled,true);input('My original private draft.');
  assert.match($('writingOverview').textContent,/1 черновиков/);
  const origin=$('writingQuest').value;$('writingNextNew').click();
  assert.notEqual($('writingQuest').value,origin);
  assert.equal(writingQuests.find(q=>q.id===$('writingQuest').value).level,writingQuests.find(q=>q.id===origin).level);
  assert.equal($('writingDraft').value,'');input('My other story.');
  $('writingResumeDraft').click();assert.equal($('writingQuest').value,origin);
  assert.equal($('writingDraft').value,'My original private draft.');
  await $('writingSave').onclick();assert.match($('writingOverview').textContent,/1 в журнале/);
  uid='two';panel.setAccount(uid);assert.equal($('writingDraft').value,'');assert.equal($('writingResumeDraft').disabled,true);
  assert.match($('writingOverview').textContent,new RegExp(writingQuests.length+' новых'));
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('revision comparison is descriptive, updates live, and never leaks across accounts or alters saved text',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'});
 const oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='comparison-owner',writes=0;
 const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 const input=(id,text)=>{$(id).value=text;$(id).dispatchEvent(new dom.window.Event('input'));};
 try{
  const c=createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>{writes++;return true;},goJournal:()=>{}});
  c.setAccount(uid);assert.equal($('writingComparison'),null);
  const original='I bought a book.\nIt was interesting.';
  input('writingDraft',original);$('writingReview').click();
  assert.match($('writingComparisonStatus').textContent,/7 → 7 слов \(0\).*совпадает/);
  assert.equal($('writingComparison').open,false);
  $('writingComparison').open=true;$('writingComparison').dispatchEvent(new dom.window.Event('toggle'));
  assert.equal($('writingCompareOriginal').textContent,original);assert.equal($('writingCompareRevision').textContent,original);
  input('writingRevision','I bought a book yesterday.\nIt was interesting.');
  assert.match($('writingComparisonStatus').textContent,/7 → 8 слов \(\+1\).*не оценка/);
  assert.match($('writingCompareRevision').textContent,/yesterday/);assert.equal($('writingCompareOriginal').textContent,original);
  input('writingRevision','');assert.match($('writingComparisonStatus').textContent,/пока пустая/);
  input('writingRevision','<img src=x> revised.');
  assert.equal($('writingCompareRevision').querySelector('img'),null);
  $('writingComparison').open=false;$('writingComparison').dispatchEvent(new dom.window.Event('toggle'));
  assert.equal($('writingCompareOriginal').textContent,'');assert.equal($('writingDraft').value,original);
  assert.equal(writes,0);
  uid='other';c.setAccount(uid);assert.equal($('writingComparison'),null);assert.equal($('writingDraft').value,'');
  uid='comparison-owner';c.setAccount(uid);assert.equal($('writingDraft').value,original);assert.equal($('writingRevision').value,'<img src=x> revised.');
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('collectors market writing mission contrasts a realistic future condition with imagined resources',()=>{
 const quest=writingQuests.find(q=>q.id==='model-collectors-market-conditions');
 assert.equal(quest.level,'B1–B2');
 assert.equal(quest.plan.length,3);assert.equal(quest.checks.length,5);
 assert.ok(countWritingWords(quest.model)>=quest.min&&countWritingWords(quest.model)<=quest.max);
 assert.match(quest.model,/If the weather changes, I will check/);
 assert.match(quest.model,/If I had a car, we could visit/);
 assert.match(quest.model,/If we had a bigger budget, I would/);
 assert.match(quest.model,/not confirmed/);
 const packet=writingPacket(quest,{draft:'Synthetic reply.',stage:'draft'});
 assert.match(packet,/realistic open future condition/);
 assert.match(packet,/Do not assign XP/);
 assert.ok(!packet.includes(quest.model));assert.ok(!packet.includes(quest.modelNotes[0]));
});

test('arcade story models meaningful participle clauses without dangling subjects or early model disclosure',()=>{
 const quest=writingQuests.find(q=>q.id==='model-arcade-restoration-clauses');
 assert.equal(quest.level,'B1–B2');assert.equal(quest.plan.length,3);assert.equal(quest.checks.length,5);
 assert.ok(countWritingWords(quest.model)>=quest.min&&countWritingWords(quest.model)<=quest.max);
 assert.match(quest.model,/Walking towards the entrance, I noticed/);
 assert.match(quest.model,/Having spent several weeks restoring the machines, the volunteers/);
 assert.match(quest.model,/Having been warned not to touch a damaged cabinet, I stayed away/);
 assert.match(quest.model,/Having completed a short safety briefing, I helped/);
 assert.match(quest.model,/damaged cabinet was still being tested/);
 const packet=writingPacket(quest,{draft:'Synthetic reply.',stage:'draft'});
 assert.match(packet,/dangling modifier/);assert.match(packet,/Do not assign XP/);
 assert.ok(!packet.includes(quest.model));assert.ok(!packet.includes(quest.modelNotes[0]));
});

test('writing feedback notes preserve two manual corrections per quest and account without exporting or awarding credit',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'});
 const oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='one',records=[];const host=document.getElementById('workshop'),$=id=>document.getElementById(id);
 const create=()=>createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async(...args)=>{records.push(args);return true;},goJournal:()=>{}});
 const input=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new dom.window.Event('input'));};
 try{
  let panel=create();panel.setAccount(uid);assert.equal($('writingFeedbackNotes'),null);
  input('writingDraft','Synthetic text for my first draft.');$('writingReview').click();
  await $('writingSave').onclick();assert.equal(records.length,1);assert.equal($('writingSave').disabled,true);
  input('writingFeedback1','PRIVATE NOTE: did went → did go');
  input('writingFeedback2','Second private note');
  assert.equal($('writingSave').disabled,true);assert.equal(records.length,1);
  $('writingCopy').click();assert.doesNotMatch($('writingPacket').value,/PRIVATE NOTE|Second private note/);
  panel.openQuest('midnight-exhibition');input('writingDraft','Another imaginary text.');$('writingReview').click();assert.equal($('writingFeedback1').value,'');
  panel.openQuest('platform-three');assert.equal($('writingFeedback1').value,'PRIVATE NOTE: did went → did go');
  assert.equal($('writingFeedbackNotes').open,true);assert.equal($('writingFeedback2').value,'Second private note');
  panel=create();panel.setAccount(uid);assert.equal($('writingFeedback2').value,'Second private note');
  uid='two';panel.setAccount(uid);input('writingDraft','Different account.');$('writingReview').click();assert.equal($('writingFeedback1').value,'');
  uid='one';panel.setAccount(uid);assert.equal($('writingFeedback1').value,'PRIVATE NOTE: did went → did go');
  input('writingFeedback1','');input('writingFeedback2','x'.repeat(2500));assert.equal($('writingFeedback2').value.length,2000);
  panel=create();panel.setAccount(uid);assert.equal($('writingFeedback1').value,'');assert.equal($('writingFeedback2').value.length,2000);
  input('writingRevision','My corrected synthetic text.');await $('writingSave').onclick();assert.equal(records.length,2);
  assert.doesNotMatch(records[1][2],/PRIVATE NOTE|Second private note|x{100}/);assert.equal(records[1][3].verified,false);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('radio briefing writing mission teaches accurate reported speech without forcing mechanical backshift',()=>{
 const q=writingQuests.find(x=>x.id==='model-community-radio-briefing');
 assert.equal(q.level,'B1–B2');assert.equal(q.plan.length,3);assert.equal(q.checks.length,5);
 assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
 assert.match(q.model,/said that they had already booked/);
 assert.match(q.model,/told us that the second microphone was still being repaired/);
 assert.match(q.model,/asked whether she could bring/);
 assert.match(q.model,/told everyone not to publish/);
 assert.match(q.model,/booking is still valid/);
 assert.match(q.model,/nobody has given her an answer yet/);
 const packet=writingPacket(q,{draft:'Synthetic reply.',stage:'draft'});assert.match(packet,/sensible backshift or retention/);
 assert.ok(!packet.includes(q.model));assert.ok(!packet.includes(q.modelNotes[0]));assert.match(packet,/Do not assign XP/);
});

test('writing submission marker blocks a reload retry until the learner checks the journal',async()=>{
 const dom=new JSDOM('<div id="first"></div><div id="reload"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 let uid='one',finish,writes=0;
 const firstHost=document.getElementById('first'),host=document.getElementById('reload'),$=id=>host.querySelector('#'+id);
 const first=createWritingWorkshop({host:firstHost,getUser:()=>({id:uid}),saveRecord:()=>new Promise(resolve=>{writes++;finish=resolve;}),goJournal:()=>{}});
 const reload=()=>createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>{writes++;return true;},goJournal:()=>{}});
 try{
  first.setAccount(uid);const draft=firstHost.querySelector('#writingDraft');draft.value='A version submitted before reload.';draft.dispatchEvent(new dom.window.Event('input'));
  const sending=firstHost.querySelector('#writingSave').onclick();
  const marker='rpg-writing-v1:one:platform-three:submission';
  assert.ok(JSON.parse(localStorage.getItem(marker)).mark);
  first.setAccount(null);const panel=reload();panel.setAccount(uid);
  assert.equal($('writingDraft').value,draft.value);assert.equal($('writingSave').disabled,true);assert.equal($('writingRecovery').hidden,false);
  await $('writingSave').onclick();assert.equal(writes,1);
  uid='two';panel.setAccount(uid);assert.equal($('writingRecovery').hidden,true);assert.equal($('writingDraft').value,'');
  uid='one';panel.setAccount(uid);assert.equal($('writingRecovery').hidden,false);
  // A verified absent record permits a new explicit send but does not send automatically.
  finish(false);await sending;assert.equal(writes,1);
  // Simulate the marker surviving a lost acknowledgement instead of the known failure.
  localStorage.setItem(marker,JSON.stringify({id:'interrupted',mark:writingSnapshot({draft:draft.value,stage:'draft'})}));
  const again=reload();again.setAccount(uid);assert.equal($('writingSave').disabled,true);
  $('writingRetryChecked').click();assert.equal(writes,1);assert.equal($('writingSave').disabled,false);
  await $('writingSave').onclick();assert.equal(writes,2);assert.equal(localStorage.getItem(marker),null);assert.equal($('writingSave').disabled,true);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('confirmed prior writing submission preserves a newer draft without a second insert',()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 const host=document.getElementById('workshop'),$=id=>document.getElementById(id);let writes=0;
 try{
  const key='rpg-writing-v1:one:platform-three',before={draft:'Original submitted text.',stage:'draft'},after={draft:'Newer unsent text.',stage:'draft'};
  localStorage.setItem(key,JSON.stringify(after));localStorage.setItem(key+':submission',JSON.stringify({id:'old',mark:writingSnapshot(before)}));
  const panel=createWritingWorkshop({host,getUser:()=>({id:'one'}),saveRecord:async()=>{writes++;return true;},goJournal:()=>{}});
  panel.setAccount('one');assert.equal($('writingSave').disabled,true);assert.equal($('writingSubmittedDraft').textContent,before.draft);assert.match($('writingSubmittedChanged').textContent,/отличается/);$('writingAlreadySaved').click();
  assert.equal(writes,0);assert.equal($('writingDraft').value,after.draft);assert.equal($('writingSave').disabled,false);
  assert.equal(JSON.parse(localStorage.getItem(key)).lastSaved,writingSnapshot(before));assert.equal(localStorage.getItem(key+':submission'),null);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('volunteer email practices auxiliaries and subject questions without inventing the shift details',()=>{
 const q=writingQuests.find(x=>x.id==='model-volunteer-shift-questions');
 assert.equal(q.source.length,2);assert.equal(q.level,'A2–B1');assert.equal(q.checks.length,5);
 assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
 assert.match(q.model,/does not say when the volunteers should arrive/);
 assert.match(q.model,/What time do you want the volunteers to arrive/);
 assert.match(q.model,/Has any training been arranged/);
 assert.match(q.model,/who will open the building/);
 assert.match(q.model,/closing time has not changed/);
 const packet=writingPacket(q,{draft:'Synthetic reply.',stage:'draft'});assert.match(packet,/auxiliary selection/);assert.match(packet,/Do not assign XP/);assert.ok(!packet.includes(q.model));assert.ok(!packet.includes(q.modelNotes[0]));
});

test('collectors fair stock quest teaches quantities and clear referents without spending imaginary money',()=>{
 const q=writingQuests.find(x=>x.id==='model-collectors-fair-stock');
 assert.equal(q.level,'A2–B1');assert.equal(q.source.length,2);assert.equal(q.checks.length,5);
 assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
 assert.match(q.source[1].text,/€30.*€12.*€6.*€18/);
 assert.match(q.model,/cost eighteen euros.*leave us twelve euros/);
 assert.match(q.model,/There are no protective sleeves/);
 assert.match(q.model,/little wrapping paper/);
 assert.match(q.model,/Mia has her own badges/);
 assert.match(q.model,/Leon has some spare boxes of his own/);
 assert.match(q.model,/Nothing has been bought yet/);
 const packet=writingPacket(q,{draft:'Synthetic reply.',stage:'draft'});
 assert.match(packet,/countable versus uncountable nouns/);assert.match(packet,/Do not assign XP/);
 assert.ok(!packet.includes(q.model));assert.ok(!packet.includes(q.modelNotes[0]));
});

test('advanced syntax correction preserves source facts and models meaningful emphasis',()=>{
 const q=writingQuests.find(x=>x.id==='model-exhibition-evidence');
 assert.equal(q.level,'B2–C1');assert.equal(q.source.length,2);assert.equal(q.checks.length,5);
 assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
 assert.match(q.model,/Not until noon did an electrician confirm/);
 assert.match(q.model,/It was the missing film licence.*that had caused/);
 assert.match(q.model,/What remains uncertain is when the film will actually be shown/);
 assert.match(q.model,/no replacement time has been announced/);
 const packet=writingPacket(q,{draft:'Synthetic reply.',stage:'draft'});
 assert.match(packet,/subject–auxiliary inversion/);assert.match(packet,/Do not assign XP/);
 assert.ok(!packet.includes(q.model));assert.ok(!packet.includes(q.modelNotes[0]));
});

test('career writing labs use original fictional sources, hide models and preserve a separate draft',()=>{
 const first=writingQuests.find(q=>q.id==='model-trainee-information'),second=writingQuests.find(q=>q.id==='model-shipping-delay');
 for(const q of [first,second]){
  assert.equal(q.source.length,2);
  assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
  const packet=writingPacket(q,{draft:'Synthetic reply.',stage:'draft'});
  assert.match(packet,/Do not assign XP/);
  assert.ok(!packet.includes(q.model));assert.ok(!packet.includes(q.modelNotes[0]));
 }
 assert.match(first.model,/how many hours trainees usually work/);
 assert.match(first.model,/no start date has been agreed yet/);
 assert.match(second.model,/If we can arrange transport/);
 assert.match(second.model,/cannot confirm a delivery time yet/);
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 const host=document.getElementById('workshop'),$=id=>document.getElementById(id);let writes=0;
 try{
  const panel=createWritingWorkshop({host,getUser:()=>({id:'synthetic'}),saveRecord:async()=>{writes++;return true},goJournal:()=>{}});
  panel.setAccount('synthetic');assert.ok(panel.openQuest(first.id));
  assert.equal($('writingModelToggle'),null);assert.ok(!host.textContent.includes(first.model));
  $('writingDraft').value='A fictional draft.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  $('writingReview').click();assert.ok($('writingModelToggle').disabled);
  assert.ok(panel.openQuest(second.id));assert.equal($('writingDraft').value,'');
  assert.ok(panel.openQuest(first.id));assert.equal($('writingDraft').value,'A fictional draft.');
  assert.equal(writes,0);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('an uncertain writing insert response keeps a recovery marker across reload',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
 const host=document.getElementById('workshop'),$=id=>host.querySelector('#'+id);let writes=0;
 const mount=()=>createWritingWorkshop({host,getUser:()=>({id:'one'}),saveRecord:async(...args)=>{writes++;args[4].uncertain=true;return false;},goJournal:()=>{}});
 try{
  const panel=mount();panel.setAccount('one');$('writingDraft').value='A submitted version with an uncertain response.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  await $('writingSave').onclick();assert.equal($('writingSave').disabled,true);assert.equal($('writingRecovery').hidden,false);
  assert.ok(localStorage.getItem('rpg-writing-v1:one:platform-three:submission'));
  const reload=mount();reload.setAccount('one');assert.equal($('writingSave').disabled,true);await $('writingSave').onclick();assert.equal(writes,1);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('writing refuses an unreadable or unwritable marker and requires a fresh journal for recovery',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;const backing=dom.window.localStorage;
 let readBlocked=false,writeBlocked=true,ready=false,writes=0;
 globalThis.localStorage={getItem:key=>{if(readBlocked&&key.endsWith(':submission'))throw Error('blocked');return backing.getItem(key);},setItem:(key,val)=>{if(writeBlocked&&key.endsWith(':submission'))throw Error('quota');backing.setItem(key,val);},removeItem:key=>backing.removeItem(key)};
 const host=document.getElementById('workshop'),$=id=>host.querySelector('#'+id),marker='rpg-writing-v1:one:platform-three:submission';
 try{
  const panel=createWritingWorkshop({host,getUser:()=>({id:'one'}),saveRecord:async(...args)=>{writes++;args[4].uncertain=true;return false;},goJournal:()=>{},canRecover:()=>ready});
  panel.setAccount('one');$('writingDraft').value='A fictional draft still in the editor.';$('writingDraft').dispatchEvent(new dom.window.Event('input'));
  await $('writingSave').onclick();assert.equal(writes,0);assert.match($('writingStatus').textContent,/Текст не отправлен/);
  writeBlocked=false;readBlocked=true;await $('writingSave').onclick();assert.equal(writes,0);
  readBlocked=false;await $('writingSave').onclick();assert.equal(writes,1);assert.ok(backing.getItem(marker));
  $('writingRetryChecked').click();assert.ok(backing.getItem(marker));assert.match($('writingStatus').textContent,/Повторить загрузку/);
  ready=true;$('writingRetryChecked').click();assert.equal(backing.getItem(marker),null);assert.equal($('writingSave').disabled,false);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('writing reload restores the only durable submitted version and preserves it when recovery storage fails',async()=>{
 const dom=new JSDOM('<div id="workshop"></div>',{url:'https://example.test'}),oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document=dom.window.document;const backing=dom.window.localStorage;
 const key='rpg-writing-v1:one:platform-three',marker=key+':submission',before={draft:'Original fictional story.',revision:'Revised fictional story.',stage:'revision'};
 let blocked=true,uid='one',writes=0;
 globalThis.localStorage={getItem:k=>backing.getItem(k),setItem:(k,value)=>{if(blocked&&k===key)throw Error('quota');backing.setItem(k,value);},removeItem:k=>backing.removeItem(k)};
 const host=document.getElementById('workshop'),$=id=>host.querySelector('#'+id);
 try{
  backing.setItem(marker,JSON.stringify({id:'interrupted',mark:writingSnapshot(before)}));
  const panel=createWritingWorkshop({host,getUser:()=>({id:uid}),saveRecord:async()=>{writes++;return true;},goJournal:()=>{}});
  panel.setAccount(uid);assert.equal($('writingDraft').value,before.draft);assert.equal($('writingRevision').value,before.revision);assert.equal($('writingSubmittedRevision').textContent,before.revision);
  $('writingRetryChecked').click();assert.ok(backing.getItem(marker));assert.match($('writingStatus').textContent,/Отметка отправки осталась/);assert.equal(writes,0);
  blocked=false;$('writingRetryChecked').click();assert.equal(backing.getItem(marker),null);assert.equal(JSON.parse(backing.getItem(key)).revision,before.revision);assert.equal($('writingRecovery').hidden,true);
  uid='two';panel.setAccount(uid);assert.equal($('writingDraft').value,'');assert.equal($('writingSubmittedRevision').textContent,'');assert.equal($('writingRecovery').hidden,true);
  // A deliberately emptied newer draft is not silently replaced by the previous submission.
  uid='one';backing.setItem(key,JSON.stringify({draft:'',stage:'draft'}));backing.setItem(marker,JSON.stringify({id:'another',mark:writingSnapshot(before)}));panel.setAccount(uid);
  assert.equal($('writingDraft').value,'');assert.equal($('writingSubmittedDraft').textContent,before.draft);assert.equal($('writingSubmittedRevision').textContent,before.revision);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage;dom.window.close();}
});

test('advanced evidence and audience writing labs preserve evidence limits and hide model answers',()=>{
 const pilot=writingQuests.find(q=>q.id==='model-pilot-evaluation'),archive=writingQuests.find(q=>q.id==='model-archive-correction-audiences');
 assert.equal(pilot.level,'C1');assert.equal(archive.level,'C2+');
 for(const q of [pilot,archive]){
  assert.equal(q.source.length,2);assert.equal(q.plan.length,3);assert.equal(q.checks.length,5);
  assert.ok(countWritingWords(q.model)>=q.min&&countWritingWords(q.model)<=q.max);
  const packet=writingPacket(q,{draft:'Synthetic reply.',stage:'draft'});
  assert.match(packet,/Do not assign XP/);assert.match(packet,/fictional source material/);
  assert.ok(!packet.includes(q.model));for(const note of q.modelNotes)assert.ok(!packet.includes(note));
 }
 assert.match(pilot.source[0].text,/40 to 30/);assert.match(pilot.model,/total number of handovers was not recorded/);
 assert.match(pilot.model,/eight of the twelve workers/);assert.match(pilot.model,/twelve of thirty-two invited workers responded/);
 assert.match(pilot.model,/retaining the manual fallback/);
 const [publicCorrection,memo]=archive.model.replace(/^Public correction\n\n/,'').split('\n\nInternal editorial memo\n\n');
 assert.ok(countWritingWords(publicCorrection)>=85&&countWritingWords(publicCorrection)<=110);
 assert.ok(countWritingWords(memo)>=195&&countWritingWords(memo)<=250);
 assert.match(publicCorrection,/market opened in May/);assert.match(publicCorrection,/not, however, established when the photograph was taken/);
 assert.match(memo,/records do not establish when the sign/);assert.match(memo,/separately labelled historical record/);
});
