import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {orderBank,makeOrderRound,matchesOrder} from '../order-builder.js';
import {createOpenWorld} from '../open-world-engine.js';

test('Sentence Builder offers 48 unique contextual tasks, exact tokens and rotation before repetition',()=>{
 assert.equal(orderBank.length,48);assert.equal(new Set(orderBank.map(q=>q.id)).size,48);
 assert.equal(new Set(orderBank.map(q=>q.prompt)).size,48);
 let history=[],first=[];
 const sortedWords=s=>s.toLowerCase().replace(/[,.?!]/g,'').split(' ').sort();
 for(let i=0;i<6;i++){
  const round=makeOrderRound(history,()=>0.42);assert.equal(round.length,8);
  assert.ok(round.every(q=>!history.includes(q.id)));
  for(const q of round){
   assert.deepEqual(q.tokens.map(t=>t.word).sort(),q.answer.split(' ').sort());
   assert.equal(new Set(q.tokens.map(t=>t.id)).size,q.tokens.length);
   assert.ok(q.tokens.some((t,k)=>t.id!==k));assert.ok(q.explanation.length>20);
   assert.ok(matchesOrder(q,q.answer));
   for(const alt of q.alternatives){assert.deepEqual(sortedWords(alt),sortedWords(q.answer));assert.ok(matchesOrder(q,alt));}
   assert.equal(matchesOrder(q,q.answer.split(' ').slice(0,-1).join(' ')),false);
  }
  const ids=round.map(q=>q.id);if(!i)first=ids;history=ids.concat(history);
 }
 assert.deepEqual(new Set(makeOrderRound(history,()=>0.2).map(q=>q.id)),new Set(first));
 assert.ok(orderBank.every(q=>q.tokens===undefined));
});

test('real Sentence Builder requires all tokens, supports undo and saves only answered question IDs',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 const q=orderBank[0],writes=[],records=[{metadata:{kind:'world_game',question_ids:orderBank.slice(1).map(x=>x.id)}}];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>records,getWords:()=>[],db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  ow.openPage('training');const start=()=>$('owGames').querySelector('[data-start-game=order]').click();start();
  assert.equal($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
  assert.ok(!$('owGames').textContent.includes(q.explanation));
  const selectWord=word=>{const b=[...$('owGames').querySelectorAll('[data-add-token]')].find(x=>x.textContent===word);assert.ok(b);b.click();};
  const words=q.answer.split(' ');selectWord(words[0]);$('owGameCheck').click();
  assert.match($('owGameMessage').textContent,/все слова/);assert.ok(!$('owGames').textContent.includes(q.explanation));
  $('owGames').querySelector('[data-remove-token]').click();assert.equal($('owGames').querySelectorAll('[data-remove-token]').length,0);
  words.forEach(selectWord);assert.equal($('owGames').querySelectorAll('[data-add-token]').length,0);
  $('owGameCheck').click();assert.match($('owGames').textContent,/Совпало/);assert.ok($('owGames').textContent.includes(q.explanation));
  $('owGameQuit').click();assert.match($('owGames').textContent,/1 из 8 ответов/);
  $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.equal(writes.length,1);assert.equal(writes[0].row.skill,'grammar');assert.equal(writes[0].row.metadata.verified,false);assert.equal(writes[0].row.metadata.partial,true);assert.deepEqual(writes[0].row.metadata.question_ids,[q.id]);
  $('owGameEnd').click();start();assert.notEqual($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
 }finally{dom.window.close();}
});
