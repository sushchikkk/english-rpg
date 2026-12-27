import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {clauseEditingScenarios,normalizeClauseEdit,checkClauseEditing,mountClauseEditor} from '../clause-editor.js';

test('all four original connected editing scenarios have six controlled corrections',()=>{
 assert.equal(clauseEditingScenarios.length,4);assert.equal(new Set(clauseEditingScenarios.map(s=>s.id)).size,4);
 assert.equal(clauseEditingScenarios.flatMap(s=>s.edits).length,24);
 const prompts=new Set();
 for(const s of clauseEditingScenarios){
  assert.equal(s.edits.length,6);
  for(const edit of s.edits){assert.ok(edit.source!==edit.model);assert.ok(edit.why.length>25);assert.ok(!prompts.has(edit.source));prompts.add(edit.source);}
  assert.equal(checkClauseEditing(s,[]),null);
  assert.equal(checkClauseEditing(s,s.edits.map(()=>'')),null);
  assert.ok(checkClauseEditing(s,s.edits.map(e=>e.model)).every(x=>x.match));
 }
});
test('normalization preserves clause boundaries and accepts explicit alternatives',()=>{
 const s=clauseEditingScenarios[1],values=s.edits.map(e=>e.model);
 values[0]='The workshop is free, the tools are shared by everyone.';
 assert.equal(checkClauseEditing(s,values)[0].match,false);
 values[0]='THE WORKSHOP IS FREE ;  the tools are shared by everyone.';
 assert.equal(checkClauseEditing(s,values)[0].match,true);
 values[1]=s.edits[1].alternatives[0];assert.equal(checkClauseEditing(s,values)[1].match,true);
 values[3]='Visitors, who bring electrical equipment, must speak to a volunteer first.';
 assert.equal(checkClauseEditing(s,values)[3].match,false);
 assert.equal(normalizeClauseEdit(' My brother’s phone! '),normalizeClauseEdit("My brother's phone!"));
 assert.notEqual(normalizeClauseEdit('The cause: a leak.'),normalizeClauseEdit('The cause; a leak.'));
});
test('editing widget gates feedback, retries only mismatches and resets account-private work',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),controller=mountClauseEditor(host);
 const q=key=>host.querySelector('[data-ced-'+key+']'),fields=()=>[...host.querySelectorAll('textarea')],s=clauseEditingScenarios[0];
 assert.equal(fields().length,6);assert.ok(!host.textContent.includes(s.edits[0].model));q('check').click();assert.match(q('feedback').textContent,/все шесть/);assert.ok(!q('feedback').textContent.includes(s.edits[0].model));
 fields().forEach((input,i)=>input.value=s.edits[i].model);fields()[1].value='Incorrect boundary <img src=x onerror=alert(1)>';
 q('check').click();assert.match(q('feedback').textContent,/5 \/ 6/);assert.equal(q('feedback').querySelector('img'),null);assert.match(q('feedback').textContent,/Incorrect boundary/);assert.ok(q('feedback').textContent.includes(s.edits[0].model));
 q('retry').click();assert.equal(fields()[1].value,'');assert.equal(fields()[0].value,s.edits[0].model);assert.equal(q('feedback').textContent,'');assert.equal(q('retry').disabled,true);
 fields()[1].value=s.edits[1].model;q('check').click();assert.match(q('feedback').textContent,/6 \/ 6/);assert.equal(q('retry').disabled,true);
 fields()[0].dispatchEvent(new dom.window.Event('input'));assert.equal(q('feedback').textContent,'');
 q('choice').value='gallery-incident';q('choice').dispatchEvent(new dom.window.Event('change'));assert.ok(fields().every(f=>!f.value));
 fields()[0].value='private text';controller.reset();assert.equal(q('choice').value,'station-message');assert.ok(fields().every(f=>!f.value));assert.equal(q('feedback').textContent,'');dom.window.close();
});
