import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {clozeBank,makeClozeRound} from '../grammar-cloze.js';
import {createOpenWorld} from '../open-world-engine.js';

test('48 unique gap-fill questions have one blank, distinct choices and topic-balanced new rounds',()=>{
 assert.equal(clozeBank.length,48);assert.equal(new Set(clozeBank.map(q=>q.id)).size,48);
 assert.equal(new Set(clozeBank.map(q=>q.prompt)).size,48);
 let history=[];
 for(let i=0;i<6;i++){
  const round=makeClozeRound(history,8,()=>0.42);
  assert.equal(round.length,8);assert.equal(new Set(round.map(q=>q.topic)).size,8);
  assert.ok(round.every(q=>!history.includes(q.id)));
  for(const q of round){assert.equal(q.prompt.match(/___/g).length,1);assert.equal(new Set(q.choices).size,3);assert.ok(q.choices.includes(q.answer));assert.ok(q.explanation.length>20);}
  history=round.map(x=>x.id).concat(history);
 }
 assert.equal(new Set(history).size,48);
 assert.deepEqual(new Set(makeClozeRound(history,8,()=>0.42).map(q=>q.id)),new Set(history.slice(-8)));
 const round=makeClozeRound(history.slice(0,40),10,()=>0.2);assert.equal(round.filter(q=>!history.slice(0,40).includes(q.id)).length,8);
});
test('Grammar Forge and Duel share recent choices, reveal context after answer and save actual IDs without XP',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 const q=clozeBank[0],writes=[],records=[{metadata:{kind:'world_game',question_ids:clozeBank.slice(1).map(x=>x.id)}}];
 const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const ow=createOpenWorld({$,e,getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>records,getWords:()=>[],db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  ow.openPage('training');const start=type=>$('owGames').querySelector('[data-start-game='+type+']').click();start('cloze');
  const prompt=$('owGames').querySelector('.ow-card h2').textContent;
  const question=clozeBank.find(x=>x.prompt===prompt);assert.ok(question);
  assert.ok(!$('owGames').textContent.includes(question.explanation));assert.ok(!$('owGames').textContent.includes(question.topic));
  $('owGameCheck').click();assert.match($('owGameMessage').textContent,/Сначала/);
  const choice=[...$('owGames').querySelectorAll('input[name=gameChoice]')].find(x=>x.value===question.answer);
  choice.click();$('owGameCheck').click();
  assert.ok($('owGames').textContent.includes(question.prompt.replace('___',question.answer)));
  assert.ok($('owGames').textContent.includes(question.topic));assert.ok($('owGames').textContent.includes(question.explanation));
  $('owGameQuit').click();$('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.equal(writes.length,1);assert.equal(writes[0].row.metadata.verified,false);assert.equal(writes[0].row.metadata.partial,true);assert.equal(writes[0].row.metadata.answered,1);assert.deepEqual(writes[0].row.metadata.question_ids,[question.id]);assert.equal(writes[0].table,'rpg_learning_records');
  $('owGameEnd').click();start('duel');assert.match($('owDuelTimer').textContent,/120 сек/);
  const prompt2=$('owGames').querySelector('.ow-card h2').textContent;assert.notEqual(prompt2,prompt);assert.ok(clozeBank.some(q=>q.prompt===prompt2));
  $('owGameQuit').click();assert.ok($('owGames').querySelector('[data-start-game=cloze]'));
 }finally{dom.window.close();}
});
