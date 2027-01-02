import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {verbContrastQuestions,makeVerbContrastRound,mountVerbContrasts} from '../verb-pattern-contrasts.js';
test('meaning contrasts cover both forms for each verb and mixed rounds are balanced',()=>{
 assert.equal(verbContrastQuestions.length,16);
 assert.equal(new Set(verbContrastQuestions.map(q=>q.id)).size,16);
 for(const q of verbContrastQuestions){
  assert.ok(q.sentence.includes('___')&&q.meaning&&q.explanation);
  assert.equal(q.choices.length,2);
  assert.equal(q.answer,q.choices[q.pattern==='gerund'?0:1]);
 }
 const all=makeVerbContrastRound(16,()=>0.5);assert.equal(new Set(all.map(q=>q.id)).size,16);
 const round=makeVerbContrastRound(8,()=>0.5);
 assert.equal(round.length,8);assert.equal(new Set(round.map(q=>q.verb)).size,8);
 assert.equal(round.filter(q=>q.pattern==='gerund').length,4);
 assert.equal(round.filter(q=>q.pattern==='infinitive').length,4);
});
test('meaning quiz reveals feedback only after selection and retry does not overwrite first result',()=>{
 const dom=new JSDOM('<div></div>',{url:'https://example.test'}),host=dom.window.document.querySelector('div');
 const panel=mountVerbContrasts(host,{random:()=>0.5}),q=k=>host.querySelector('[data-vct="'+k+'"]');
 panel.setAccount('a');q('start').click();assert.equal(q('check').disabled,true);assert.equal(q('feedback'),null);
 const round=makeVerbContrastRound(8,()=>0.5);
 for(let i=0;i<round.length;i++){
  const item=round[i],choice=i===2?item.choices.find(c=>c!==item.answer):item.answer;
  assert.equal(q('heading').textContent,item.sentence);
  host.querySelectorAll('input').forEach(input=>{if(input.value===choice)input.click();});
  assert.equal(q('check').disabled,false);const old=q('check');old.click();
  assert.ok(q('feedback').textContent.includes(item.explanation));assert.ok([...host.querySelectorAll('input')].every(x=>x.disabled));old.click();
  q('next').click();
 }
 assert.match(q('heading').textContent,/7 \/ 8/);
 q('retry').click();assert.equal(q('heading').textContent,round[2].sentence);
 [...host.querySelectorAll('input')].find(x=>x.value===round[2].answer).click();q('check').click();q('next').click();
 assert.match(q('heading').textContent,/1 \/ 1/);assert.match(host.textContent,/Первый раунд: 7 \/ 8/);
 panel.setAccount('b');assert.ok(q('start'));assert.equal(q('heading'),null);assert.doesNotMatch(host.textContent,/Первый раунд/);
 panel.setAccount(null);assert.equal(q('start'),null);dom.window.close();
});
