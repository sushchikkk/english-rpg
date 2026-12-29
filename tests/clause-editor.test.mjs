import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {clauseEditingScenarios,normalizeClauseEdit,checkClauseEditing,mountClauseEditor} from '../clause-editor.js';

test('all six original connected editing scenarios have six controlled corrections',()=>{
 assert.equal(clauseEditingScenarios.length,6);assert.equal(new Set(clauseEditingScenarios.map(s=>s.id)).size,6);
 assert.equal(clauseEditingScenarios.flatMap(s=>s.edits).length,36);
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

test('local editing drafts survive exercise changes and reload, but never cross account boundaries',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 let controller=mountClauseEditor(host,{storage});
 const q=key=>host.querySelector('[data-ced-'+key+']'),fields=()=>[...host.querySelectorAll('textarea')],s=clauseEditingScenarios[0];
 function type(i,value){fields()[i].value=value;fields()[i].dispatchEvent(new dom.window.Event('input'));}
 function select(id){q('choice').value=id;q('choice').dispatchEvent(new dom.window.Event('change'));}
 controller.setAccount('one');type(0,'first personal draft');assert.match(q('draft').textContent,/1\/6/);
 const detached=fields()[0];select(clauseEditingScenarios[1].id);type(1,'second draft');
 detached.value='stale';detached.dispatchEvent(new dom.window.Event('input'));
 select(s.id);assert.equal(fields()[0].value,'first personal draft');
 controller.setAccount('two');assert.ok(fields().every(f=>!f.value));type(0,'other account');
 controller.reset();assert.ok(fields().every(f=>!f.value));controller.setAccount('one');
 assert.equal(fields()[0].value,'first personal draft');
 controller=mountClauseEditor(host,{storage});controller.setAccount('one');assert.equal(fields()[0].value,'first personal draft');
 q('reset').click();assert.ok(fields().every(f=>!f.value));
 select(clauseEditingScenarios[1].id);assert.equal(fields()[1].value,'second draft');
 controller.setAccount('two');assert.equal(fields()[0].value,'other account');
 // Outdated exercise data must not be restored.
 const key='english-rpg-clause-draft:v1:two:'+s.id;
 storage.setItem(key,JSON.stringify({signature:'old',values:s.edits.map(()=> 'outdated')}));
 controller.reset();controller.setAccount('two');assert.ok(fields().every(f=>!f.value));
 dom.window.close();
});
test('failed local storage has an honest warning, and active retry saves only matching answers',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-ced-'+key+']'),fields=()=>[...host.querySelectorAll('textarea')],s=clauseEditingScenarios[0];
 let controller=mountClauseEditor(host,{storage:{getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}}});
 controller.setAccount('one');assert.match(q('draft').textContent,/недоступно/);
 fields()[0].value='unsaved';fields()[0].dispatchEvent(new dom.window.Event('input'));assert.match(q('draft').textContent,/Скопируй/);
 controller=mountClauseEditor(host,{storage});controller.setAccount('one');
 fields().forEach((input,i)=>{input.value=i===1?'wrong':s.edits[i].model;input.dispatchEvent(new dom.window.Event('input'));});
 q('check').click();q('retry').click();
 controller=mountClauseEditor(host,{storage});controller.setAccount('one');
 assert.equal(fields()[0].value,s.edits[0].model);assert.equal(fields()[1].value,'');assert.match(q('draft').textContent,/5\/6/);assert.equal(q('feedback').textContent,'');
 dom.window.close();
});

test('new connected rehearsal editing distinguishes active subjects and completed passive actions',()=>{
 const scenario=clauseEditingScenarios.find(s=>s.id==='rehearsal-report');assert.ok(scenario);
 const models=scenario.edits.map(e=>e.model);assert.ok(checkClauseEditing(scenario,models).every(e=>e.match));
 assert.match(models[0],/Walking into the rehearsal room, Nina/);
 assert.match(models[1],/Having been checked/);assert.match(scenario.edits[1].why,/пассивный/);
 const wrong=models.slice();wrong[0]=scenario.edits[0].source;wrong[1]=scenario.edits[1].source;assert.equal(checkClauseEditing(scenario,wrong).filter(e=>e.match).length,4);
});

test('editor restores selected scenario and checked feedback without leaking across accounts',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-ced-'+key+']'),fields=()=>[...host.querySelectorAll('textarea')],s=clauseEditingScenarios.at(-1);
 let ctl=mountClauseEditor(host,{storage});ctl.setAccount('alpha');
 q('choice').value=s.id;q('choice').dispatchEvent(new dom.window.Event('change'));fields().forEach((f,i)=>f.value=s.edits[i].model);q('check').click();assert.match(q('feedback').textContent,/6 \/ 6/);
 ctl=mountClauseEditor(host,{storage});ctl.setAccount('alpha');assert.equal(q('choice').value,s.id);assert.match(q('feedback').textContent,/6 \/ 6/);
 ctl.setAccount('beta');assert.equal(q('choice').value,clauseEditingScenarios[0].id);assert.ok(fields().every(f=>!f.value));assert.equal(q('feedback').textContent,'');
 ctl.setAccount('alpha');assert.equal(q('choice').value,s.id);assert.match(q('feedback').textContent,/6 \/ 6/);
 const key='english-rpg-clause-draft:v1:alpha:'+s.id,data=JSON.parse(storage.getItem(key));data.checkedSignature='old model';storage.setItem(key,JSON.stringify(data));
 ctl=mountClauseEditor(host,{storage});ctl.setAccount('alpha');assert.equal(fields()[0].value,s.edits[0].model);assert.equal(q('feedback').textContent,'');
 q('check').click();fields()[0].value='changed';fields()[0].dispatchEvent(new dom.window.Event('input'));ctl=mountClauseEditor(host,{storage});ctl.setAccount('alpha');assert.equal(fields()[0].value,'changed');assert.equal(q('feedback').textContent,'');
 dom.window.close();
});

test('museum labels practise both earlier active and passive participles and defining boundaries',()=>{
 const s=clauseEditingScenarios.at(-1),models=s.edits.map(e=>e.model);assert.equal(s.id,'museum-object-labels');assert.match(models[0],/^Having found/);assert.match(models[1],/^Having been stored/);
 assert.ok(checkClauseEditing(s,models).every(e=>e.match));models[0]=s.edits[0].source;models[1]=s.edits[1].source;models[2]=s.edits[2].source;
 assert.equal(checkClauseEditing(s,models).filter(e=>e.match).length,3);
});
