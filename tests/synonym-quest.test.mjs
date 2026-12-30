import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {synonymBank,makeSynonymRound} from '../synonym-quest.js';
import {createOpenWorld} from '../open-world-engine.js';

test('40 contextual meanings offer three distinct options and rotate before repetition',()=>{
 assert.equal(synonymBank.length,40);
 assert.equal(new Set(synonymBank.map(x=>x.prompt)).size,40);
 let history=[],first=[];
 for(let i=0;i<5;i++){
  const round=makeSynonymRound(history,()=>0.42);
  assert.equal(round.length,8);
  assert.ok(round.every(q=>!history.includes(q.id)));
  for(const q of round){assert.match(q.prompt,/\[[^\]]+\]/);assert.equal(new Set(q.choices).size,3);assert.ok(q.choices.includes(q.answer));assert.ok(q.explanation.length>20);}
  const ids=round.map(q=>q.id);if(!i)first=ids;history=ids.concat(history);
 }
 assert.deepEqual(new Set(makeSynonymRound(history,()=>0.2).map(q=>q.id)),new Set(first));
 assert.ok(synonymBank.every(q=>q.choices===undefined),'shuffle must not mutate the source bank');
});

test('real Synonym Quest uses context, hides explanation until check, saves only answered question IDs',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 const q=synonymBank[0],writes=[],records=[{metadata:{kind:'world_game',question_ids:synonymBank.slice(1).map(x=>x.id)}}];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>records,getWords:()=>[],db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  ow.openPage('training');const start=()=>$('owGames').querySelector('[data-start-game=synonym]').click();start();
  assert.equal($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
  assert.ok(!$('owGames').textContent.includes(q.explanation));
  const choice=[...$('owGames').querySelectorAll('input[name=gameChoice]')].find(x=>x.value===q.answer);choice.click();$('owGameCheck').click();
  assert.ok($('owGames').textContent.includes(q.explanation));assert.match($('owGames').textContent,/Совпало/);
  $('owGameQuit').click();assert.match($('owGames').textContent,/1 из 8 ответов/);
  $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.equal(writes.length,1);assert.equal(writes[0].row.skill,'vocabulary');assert.equal(writes[0].row.metadata.verified,false);assert.equal(writes[0].row.metadata.partial,true);assert.deepEqual(writes[0].row.metadata.question_ids,[q.id]);
  $('owGameEnd').click();start();assert.notEqual($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
 }finally{dom.window.close();}
});
