import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountProductionAssessment} from '../production-assessment.js';
import {productionAssessmentTasks} from '../production-assessment-tasks.js';
import {filterProductionEvidence,productionEvidence} from '../production-evidence.js';
import {formatPracticeReview} from '../practice-review-export.js';

test('assessment notes and writing enter separate journal views and export only the selected evidence',()=>{
 assert.equal(productionAssessmentTasks.length,4);
 const makeRow=task=>({title:task.title,user_id:'private-id',content:'Synthetic assessment work.',correction:'Private previous comment',
  created_at:'2026-03-02T11:00:00Z',metadata:{kind:task.skill+'_assessment',task_id:task.id}});
 const rows=productionAssessmentTasks.map(makeRow);
 const now=Date.parse('2026-03-05T13:00:00Z');
 for(const skill of ['speaking','writing']){
  const summary=productionEvidence(rows,skill,'all',now);
  assert.equal(filterProductionEvidence(summary,{kind:skill+'_assessment'}).entries.length,2);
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
 let finish;
 const panel=mountProductionAssessment(host,{escape:x=>x,storage:{getItem:()=>null,setItem:()=>{throw Error('quota');}},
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
  assert.match(find('draft').textContent,/Хранилище недоступно/);
  panel.setAccount('two');assert.equal(find('text').value,'');
 }finally{dom.window.close();}
});
