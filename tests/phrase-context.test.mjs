import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {phraseContexts,mountPhraseContexts} from '../phrase-context.js';
import {checkSmallWordContext} from '../small-words-context.js';
test('connected phrase tasks have eight targeted answers and cues each',()=>{
 assert.equal(phraseContexts.length,2);
 for(const c of phraseContexts){assert.equal(c.parts.length,9);assert.equal(c.gaps.length,8);assert.ok(c.gaps.every(g=>g.cue&&g.why));assert.ok(checkSmallWordContext(c,c.gaps.map(g=>g.answer)).every(r=>r.match));}
});
test('vocabulary context practice saves per account, retries misses and reveals models only after complete answer',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test/'}),host=dom.window.document.querySelector('div'),storage=dom.window.localStorage;
 const q=key=>host.querySelector('[data-swc-'+key+']'),fields=()=>[...q('text').querySelectorAll('input')],c=phraseContexts[0];
 const controller=mountPhraseContexts(host,{storage});controller.setAccount('one');
 assert.match(fields()[0].getAttribute('aria-label'),/с нетерпением/);
 assert.equal(q('feedback').textContent,'');q('check').click();assert.match(q('feedback').textContent,/Заполни все/);
 c.gaps.forEach((g,i)=>{fields()[i].value=i===0?'look forward':g.answer;fields()[i].dispatchEvent(new dom.window.Event('input'));});
 q('check').click();assert.match(q('feedback').textContent,/7 \/ 8/);assert.match(q('feedback').textContent,/looking forward to/);
 q('retry').click();assert.equal(fields()[0].value,'');assert.equal(fields()[1].value,c.gaps[1].answer);
 controller.setAccount('other');assert.ok(fields().every(f=>!f.value));controller.setAccount('one');assert.equal(fields()[1].value,c.gaps[1].answer);
 assert.ok(storage.getItem('english-rpg:phrase-context-drafts:v1:one:'+c.id));assert.equal(storage.getItem('english-rpg:small-word-drafts:v1:one:'+c.id),null);
 dom.window.close();
});
