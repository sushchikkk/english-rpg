import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mockAssessmentOverview,mountMockAssessment} from '../mock-assessment.js';

const now=Date.parse('2026-03-05T13:00:00Z'),at=now-86400000;
const placement={at,bands:[{band:'A2',grammar:{correct:2,total:2},vocabulary:{correct:1,total:2}}]};
const reading={at,bands:[{band:'A2',correct:3,total:4},{band:'B2',correct:1,total:4}]};
const writing={user_id:'one',created_at:new Date(at).toISOString(),content:'Synthetic response.',
 metadata:{kind:'writing_assessment',task_id:'writing-room-change',band:'A2'}};
const notes={...writing,content:'Notes.',correction:'Synthetic comment.',
 metadata:{kind:'speaking_assessment',task_id:'speaking-late-visit',band:'A2'}};

test('mock route keeps band results separate and uses only account-matching submitted work',()=>{
 const state={owner:'one',band:'A2',now,placement,reading,listening:{...reading,at:now+1},records:[
  writing,notes,{...writing,user_id:'another',correction:'Another learner’s comment.'}
 ]};
 const route=mockAssessmentOverview(state);
 assert.equal(route.completed,4);
 assert.equal(route.results.language.vocabulary.correct,1);
 assert.equal(route.results.reading.correct,3);
 assert.equal(route.results.listening,null);
 assert.deepEqual(route.results.writing,{at,commented:false});
 assert.deepEqual(route.results.speaking,{at,commented:true});
 assert.equal(mockAssessmentOverview({...state,band:'B2'}).completed,1);
 assert.equal(mockAssessmentOverview({...state,owner:'another'}).results.speaking,null);
 assert.equal(mockAssessmentOverview({...state,records:null}).productionReady,false);
});

test('mock route opens the chosen band and resets displayed journal data across accounts',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),opened=[];
 const panel=mountMockAssessment(host,{getDiagnostics:()=>({placement,reading}),openStep:(...args)=>opened.push(args)});
 try{
  panel.setAccount('one');panel.update([writing,notes]);
  assert.match(host.textContent,/4 из 5/);
  assert.match(host.textContent,/Заметки сохранены/);
  const select=host.querySelector('[data-mock-band]');
  select.value='B2';select.dispatchEvent(new dom.window.Event('change'));
  host.querySelector('[data-mock-step="writing"]').click();
  assert.deepEqual(opened,[['writing','B2']]);
  assert.doesNotMatch(host.textContent,/Заметки сохранены/);
  panel.setAccount('two');assert.equal(select.value,'A2');
  assert.doesNotMatch(host.textContent,/Заметки сохранены/);
 }finally{dom.window.close();}
});

test('B1 route requests B1 evidence and opens B1 independent production prompts',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),opened=[],requested=[];
 const b1={at,bands:[{band:'B1',correct:7,total:8}]};
 const panel=mountMockAssessment(host,{getDiagnostics:band=>{requested.push(band);return band==='B1'?{reading:b1,listening:b1}:{};},openStep:(...args)=>opened.push(args)});
 try{
  panel.setAccount('one');const select=host.querySelector('[data-mock-band]');select.value='B1';select.dispatchEvent(new dom.window.Event('change'));
  assert.equal(requested.at(-1),'B1');assert.match(host.textContent,/2 из 5/);
  host.querySelector('[data-mock-step="writing"]').click();host.querySelector('[data-mock-step="speaking"]').click();
  assert.deepEqual(opened,[['writing','B1'],['speaking','B1']]);
 }finally{dom.window.close();}
});
