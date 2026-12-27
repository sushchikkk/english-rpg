import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {architectureExercises,checkArchitectureAnswer,architectureFocus} from '../sentence-architecture.js';
import {transformBank} from '../sentence-transform.js';
import {mountTargetedPractice} from '../targeted-practice.js';

test('lesson practice differentiates relative commas from wording errors',()=>{
 const relative=architectureFocus('campaign-2-4','My sister, ___ lives abroad, is visiting.');
 assert.ok(relative);
 assert.deepEqual(checkArchitectureAnswer(relative,'My uncle, who lives in Leeds, collects stamps'),{correct:true,punctuation:false});
 for(const answer of ['My uncle who lives in Leeds collects stamps','My uncle, who lives in Leeds collects stamps.','My uncle who lives, in Leeds, collects stamps.'])assert.deepEqual(checkArchitectureAnswer(relative,answer),{correct:false,punctuation:true});
 assert.deepEqual(checkArchitectureAnswer(relative,'My uncle, who lives in Leeds, collect stamps.'),{correct:false,punctuation:false});
 for(const q of [...architectureExercises,...transformBank]){
  assert.equal(checkArchitectureAnswer(q,q.answer).correct,true,q.id);
  for(const answer of q.alternatives??[])assert.equal(checkArchitectureAnswer(q,answer).correct,true,q.id);
 }
});

test('targeted practice starts at linked prompt, clears stale feedback, moves to next and wraps',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');
 const relative=architectureExercises.find(q=>q.id==='architecture-relative-nondefining');
 const next=transformBank[1];
 const $=s=>host.querySelector(s);
 try{
  mountTargetedPractice(host,[next,relative],{startIndex:1});
  const submit=()=>$('form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
  const type=value=>{$('input').value=value;$('input').dispatchEvent(new dom.window.Event('input'));};
  assert.equal($('label').textContent,relative.prompt);
  assert.match($('[data-targeted-count]').textContent,/2 \/ 2/);
  submit();assert.match($('[role=status]').textContent,/Сначала напиши/);
  type(relative.answer.replaceAll(',',''));submit();assert.match($('[role=status]').textContent,/Слова совпали, проверь знаки/);
  type(relative.answer);assert.equal($('[role=status]').textContent,'');submit();assert.match($('[role=status]').textContent,/^Совпало/);
  $('[type=button]').click();assert.equal($('label').textContent,next.prompt);assert.match($('[data-targeted-count]').textContent,/1 \/ 2/);assert.equal($('[role=status]').textContent,'');assert.equal($('input').value,'');
  type('The shop doesn’t close at six.');submit();assert.match($('[role=status]').textContent,/^Совпало/);
 }finally{dom.window.close();}
});


test('multiple error cards have distinct accessible labels',()=>{
 const dom=new JSDOM('<div></div><div></div>');
 const [a,b]=dom.window.document.querySelectorAll('div');
 try{
  mountTargetedPractice(a,[architectureExercises[0]]);mountTargetedPractice(b,[architectureExercises[1]]);
  assert.notEqual(a.querySelector('input').id,b.querySelector('input').id);
  for(const panel of [a,b])assert.equal(panel.querySelector('label').control,panel.querySelector('input'));
 }finally{dom.window.close();}
});
