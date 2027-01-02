import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountProductionAssessment} from '../production-assessment.js';
import {productionAssessmentTasks} from '../production-assessment-tasks.js';
import {filterProductionEvidence,productionEvidence} from '../production-evidence.js';
import {formatPracticeReview} from '../practice-review-export.js';

test('assessment notes and writing enter separate journal views and export only the selected evidence',()=>{
 assert.equal(productionAssessmentTasks.length,6);
 const makeRow=task=>({title:task.title,user_id:'private-id',content:'Synthetic assessment work.',correction:'Private previous comment',
  created_at:'2026-03-02T11:00:00Z',metadata:{kind:task.skill+'_assessment',task_id:task.id}});
 const rows=productionAssessmentTasks.map(makeRow);
 const now=Date.parse('2026-03-05T13:00:00Z');
 for(const skill of ['speaking','writing']){
  const summary=productionEvidence(rows,skill,'all',now);
  assert.equal(filterProductionEvidence(summary,{kind:skill+'_assessment'}).entries.length,3);
  const row=summary.entries[0].row;
  const packet=formatPracticeReview(row,skill);
  assert.match(packet,/Критерии для обсуждения/);
  assert.ok(packet.includes(productionAssessmentTasks.find(task=>task.id===row.metadata.task_id).prompt));
  assert.ok(!packet.includes(row.user_id)&&!packet.includes(row.correction));
  if(skill==='speaking')assert.match(packet,/критерии устной речи применяй только при прослушивании/i);
 }
});

test('assessment drafts stay per account and failed writes are retryable without duplicate saves',async()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),saved=[];
 let fails=true,finish;
 const panel=mountProductionAssessment(host,{escape:value=>value,storage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)},
  saveRecord:(...args)=>{saved.push(args);return new Promise(resolve=>{finish=()=>resolve(!fails);});},goHistory:()=>{}});
 const find=key=>host.querySelector('[data-pa-'+key+']');
 const input=value=>{find('text').value=value;find('text').dispatchEvent(new dom.window.Event('input'));};
 try{
  panel.setAccount('one');input('My synthetic attempt.');
  const first=find('save').onclick();assert.equal(find('text').readOnly,true);assert.equal(find('choice').disabled,true);
  await find('save').onclick();assert.equal(saved.length,1);
  finish();await first;assert.equal(find('text').value,'My synthetic attempt.');
  fails=false;
  const retry=find('save').onclick();finish();await retry;
  assert.equal(find('save').disabled,true);assert.equal(saved[1][0],'grammar');assert.equal(saved[1][3].kind,'writing_assessment');
  panel.setAccount('two');assert.equal(find('text').value,'');
  panel.setAccount('one');assert.equal(find('text').value,'My synthetic attempt.');assert.equal(find('save').disabled,true);
 }finally{dom.window.close();}
});

test('a late successful journal write acknowledges the original account only, even after an account switch',async()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),resolvers=[],writes=[];
 const panel=mountProductionAssessment(host,{escape:x=>x,storage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
  saveRecord:(...args)=>{writes.push(args);return new Promise(resolve=>resolvers.push(resolve));},goHistory:()=>{}});
 const find=key=>host.querySelector('[data-pa-'+key+']');
 const input=value=>{find('text').value=value;find('text').dispatchEvent(new dom.window.Event('input'));};
 try{
  panel.setAccount('one');input('My first independent writing attempt.');
  const first=find('save').onclick();
  panel.setAccount('two');input('A separate learner draft.');
  resolvers[0](true);await first;
  assert.equal(find('text').value,'A separate learner draft.');
  assert.equal(find('save').disabled,false);
  assert.doesNotMatch(find('status').textContent,/Сохранено/);
  panel.setAccount('one');
  assert.equal(find('text').value,'My first independent writing attempt.');
  assert.equal(find('save').disabled,true);
  await find('save').onclick();
  assert.equal(writes.length,1);
  input('A revised writing attempt.');
  const revised=find('save').onclick();
  panel.setAccount('two');panel.setAccount('one');
  assert.equal(find('save').disabled,true);
  assert.equal(find('text').readOnly,true);
  await find('save').onclick();assert.equal(writes.length,2);
  resolvers[1](true);await revised;
  assert.equal(find('save').disabled,true);
  assert.equal(find('text').readOnly,false);
  assert.match(find('status').textContent,/Сохранено/);
 }finally{dom.window.close();}
});

test('pending submitted text can only be restored for the original account when storage is blocked',async()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 let finish;const markers=new Map();
 // Only the durable submission marker is writable; ordinary draft storage fails.
 const panel=mountProductionAssessment(host,{escape:x=>x,storage:{getItem:k=>markers.get(k)??null,setItem:(k,v)=>{if(!k.startsWith('rpg-studio-pending-v1:'))throw Error('quota');markers.set(k,v);}},
  saveRecord:()=>new Promise(resolve=>{finish=resolve;}),goHistory:()=>{}});
 const find=key=>host.querySelector('[data-pa-'+key+']');
 try{
  panel.setAccount('one');find('text').value='My own submitted notes.';find('text').dispatchEvent(new dom.window.Event('input'));
  const saving=find('save').onclick();
  panel.setAccount('two');assert.equal(find('text').value,'');
  panel.setAccount('one');assert.equal(find('text').value,'My own submitted notes.');
  assert.equal(find('save').disabled,true);
  finish(true);await saving;
  assert.equal(find('text').value,'My own submitted notes.');
  assert.equal(find('save').disabled,true);
  assert.match(find('draft').textContent,/Отправка ожидает проверки истории/);
  assert.equal(find('recovery').hidden,false);
  panel.setAccount('two');assert.equal(find('text').value,'');
 }finally{dom.window.close();}
});

test('older assessment drafts remain readable and durable recovery prevents automatic or accidental resubmission',async()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),writes=[];
 const storage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
 const firstTask=productionAssessmentTasks[0],key='english-rpg:assessment:v1:one:'+firstTask.id,marker='rpg-studio-pending-v1:'+key;
 const old={text:'Previously saved legacy draft',saved:'Previously saved legacy draft'};
 stored.set(key,JSON.stringify(old));
 let panel=mountProductionAssessment(host,{escape:x=>x,storage,saveRecord:async(...args)=>{writes.push(args);return true;},goHistory:()=>{}});
 const find=key=>host.querySelector('[data-pa-'+key+']');
 const input=value=>{find('text').value=value;find('text').dispatchEvent(new dom.window.Event('input'));};
 try{
  panel.setAccount('one');assert.equal(find('text').value,old.text);assert.equal(find('save').disabled,true);
  input('Submitted newer assessment text.');
  const submitted=JSON.parse(stored.get(key));
  // Browser was interrupted after persisting the marker, before the server acknowledgement.
  stored.set(marker,JSON.stringify({key,state:submitted,mark:submitted.text,baseRead:true,baseRaw:stored.get(key)}));
  panel=mountProductionAssessment(host,{escape:x=>x,storage,saveRecord:async(...args)=>{writes.push(args);return true;},goHistory:()=>{}});
  panel.setAccount('two');assert.equal(find('recovery').hidden,true);assert.equal(find('text').value,'');
  panel.setAccount('one');assert.equal(find('recovery').hidden,false);assert.equal(find('save').disabled,true);await find('save').onclick();
  input('A third, unsent revision.');assert.equal(find('save').disabled,true);
  find('present').click();assert.equal(find('recovery').hidden,true);assert.equal(find('text').value,'A third, unsent revision.');assert.equal(find('save').disabled,false);
  assert.equal(JSON.parse(stored.get(key)).lastSaved,submitted.text);assert.equal(writes.length,0);
  // A later uncertain attempt can be released only after an explicit absence check.
  const newer=JSON.parse(stored.get(key));
  stored.set(marker,JSON.stringify({key,state:newer,mark:newer.text,baseRead:true,baseRaw:stored.get(key)}));
  panel.setAccount(null);panel.setAccount('one');assert.equal(find('save').disabled,true);
  find('absent').click();assert.equal(find('recovery').hidden,true);assert.equal(find('save').disabled,false);
  assert.equal(writes.length,0);await find('save').onclick();assert.equal(writes.length,1);assert.equal(writes[0][2],newer.text);assert.equal(find('save').disabled,true);
 }finally{dom.window.close();}
});

test('assessment acknowledgement keeps a newer local draft instead of overwriting it',async()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),key='english-rpg:assessment:v1:one:'+productionAssessmentTasks[0].id;
 let finish;const storage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
 const panel=mountProductionAssessment(host,{escape:x=>x,storage,saveRecord:()=>new Promise(resolve=>{finish=resolve;}),goHistory:()=>{}});
 const find=key=>host.querySelector('[data-pa-'+key+']');
 try{
  panel.setAccount('one');find('text').value='Initial written assessment.';find('text').dispatchEvent(new dom.window.Event('input'));
  const saving=find('save').onclick(),prior=JSON.parse(stored.get(key));
  stored.set(key,JSON.stringify({...prior,text:'Newer unsent draft in another browser tab.'}));finish(true);await saving;
  assert.equal(find('text').value,'Newer unsent draft in another browser tab.');
  assert.equal(find('save').disabled,false);assert.equal(JSON.parse(stored.get(key)).lastSaved,prior.text);
 }finally{dom.window.close();}
});

test('assessment refuses a cloud save when its protective marker cannot be persisted',async()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),writes=[];
 let blocked=true;
 const panel=mountProductionAssessment(host,{escape:x=>x,storage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>{if(blocked&&k.startsWith('rpg-studio-pending-v1:'))throw Error('quota');stored.set(k,v);}},saveRecord:async(...args)=>{writes.push(args);return true;},goHistory:()=>{}});
 const find=key=>host.querySelector('[data-pa-'+key+']');
 try{
  panel.setAccount('one');find('text').value='Keep this response';find('text').dispatchEvent(new dom.window.Event('input'));
  await find('save').onclick();assert.equal(writes.length,0);assert.match(find('status').textContent,/Работа не отправлена/);assert.equal(find('text').value,'Keep this response');assert.equal(find('save').disabled,false);
  blocked=false;await find('save').onclick();assert.equal(writes.length,1);assert.equal(find('save').disabled,true);
 }finally{dom.window.close();}
});
