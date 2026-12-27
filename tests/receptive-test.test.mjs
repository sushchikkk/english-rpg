import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {receptivePassages} from '../receptive-test-content.js';
import {mountReceptiveTest,scoreReceptive} from '../receptive-test.js';

test('reading and listening score their own complete sets of eight answers',()=>{
 for(const [kind,passages] of Object.entries(receptivePassages)){
  assert.deepEqual(passages.map(passage=>passage.band),['A2','B2']);
  const answers=passages.map(passage=>passage.questions.map((_,i)=>i===0?-1:0));
  assert.equal(scoreReceptive(kind,answers).total,8);
  assert.equal(scoreReceptive(kind,answers).correct,6);
  assert.equal(scoreReceptive(kind,[[0],answers[1]]),null);
 }
 assert.equal(scoreReceptive('toString',[]),null);
});

test('listening gates questions and transcripts until audio and submission, and scopes attempt history',()=>{
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),stored=new Map(),finishes=[],opened=[];
 let cancels=0;
 const controller=mountReceptiveTest(host,{
  escape:value=>value,storage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)},
  speak:(_text,_rate,_lang,finish)=>{finishes.push(finish);return true;},cancel:()=>{cancels++;},
  goPractice:kind=>opened.push(kind),random:()=>0.99999,now:()=>Date.parse('2026-03-05T12:00:00Z')
 });
 const find=key=>host.querySelector('[data-rt-'+key+']');
 const fill=()=>[...host.querySelectorAll('fieldset')].forEach(field=>field.querySelector('input[value="0"]').click());
 try{
  controller.setAccount('one');
  host.querySelector('[data-rt-start="listening"]').click();
  const script=receptivePassages.listening[0].text;
  assert.ok(!host.textContent.includes(script));
  assert.ok([...host.querySelectorAll('fieldset')].every(field=>field.disabled));
  find('play').click();controller.leave();finishes[0](true);
  assert.equal(cancels,1);assert.equal(find('next').disabled,true);
  find('play').click();finishes[1](true);find('play').click();finishes[2](true);
  assert.equal(find('play').disabled,true);assert.match(find('audio-status').textContent,/2\/2/);
  fill();find('next').click();
  assert.equal(stored.size,0);
  assert.equal(find('next').disabled,true);
  find('play').click();finishes[3](true);fill();find('next').click();
  assert.match(find('result').textContent,/8\/8/);
  assert.ok(host.textContent.includes(script));
  assert.equal(JSON.parse([...stored.values()][0])[0].kind,'listening');
  find('practice').click();assert.deepEqual(opened,['listening']);
  controller.setAccount('two');assert.doesNotMatch(find('history').textContent,/История тестов/);
  controller.setAccount('one');assert.match(find('history').textContent,/Аудирование · 8\/8/);
 }finally{dom.window.close();}
});
