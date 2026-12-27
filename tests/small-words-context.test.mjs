import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {smallWordContexts,checkSmallWordContext,mountSmallWordContexts} from '../small-words-context.js';
test('each original contextual story has eight answerable gaps and a complete model',()=>{
 assert.equal(smallWordContexts.length,7);
 assert.equal(smallWordContexts.flatMap(c=>c.gaps).length,56);assert.equal(new Set(smallWordContexts.map(c=>c.id)).size,7);
 for(const c of smallWordContexts){assert.equal(c.parts.length,c.gaps.length+1);assert.equal(c.gaps.length,8);assert.ok(checkSmallWordContext(c,c.gaps.map(g=>g.answer)).every(r=>r.match));assert.equal(checkSmallWordContext(c,c.gaps.map(()=>'')),null);}
 assert.ok(checkSmallWordContext(smallWordContexts[0],[' ON ','to','an','the','at','for','-','to']).every(r=>r.match));
 assert.ok(!checkSmallWordContext(smallWordContexts[0],['at','to','an','the','at','for','-','to'])[0].match);
});
test('context widget checks complete answers, clears stale feedback, and resets private drafts',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div');const controller=mountSmallWordContexts(host);
 const q=s=>host.querySelector(s),fields=()=>[...host.querySelectorAll('input')],btn=q('[data-swc-check]'),feedback=q('[data-swc-feedback]');
 assert.equal(fields().length,8);assert.equal(feedback.textContent,'');btn.click();assert.match(feedback.textContent,/Заполни/);
 const c=smallWordContexts[0];fields().forEach((f,i)=>{f.value=c.gaps[i].answer;});btn.click();assert.match(feedback.textContent,/8 \/ 8/);assert.match(feedback.querySelector('details').textContent,/went home/);
 fields()[0].value='in';fields()[0].dispatchEvent(new dom.window.Event('input'));assert.equal(feedback.textContent,'');btn.click();assert.match(feedback.textContent,/7 \/ 8/);
 q('[data-swc-choice]').value='repair-room';q('[data-swc-choice]').dispatchEvent(new dom.window.Event('change'));assert.ok(fields().every(f=>!f.value));assert.equal(feedback.textContent,'');
 q('[data-swc-choice]').value='first-week';q('[data-swc-choice]').dispatchEvent(new dom.window.Event('change'));const advanced=smallWordContexts.find(x=>x.id==='first-week');assert.ok(!feedback.textContent.includes('getting used to'));fields().forEach((f,i)=>f.value=advanced.gaps[i].answer);btn.click();assert.match(feedback.querySelector('details').textContent,/getting used to working/);
 fields()[0].value='since';controller.reset();assert.equal(q('[data-swc-choice]').value,'missed-train');assert.ok(fields().every(f=>!f.value));dom.window.close();
});
