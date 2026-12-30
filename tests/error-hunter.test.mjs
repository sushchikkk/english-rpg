import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {errorBank,makeErrorRound} from '../error-hunter.js';
import {matchesTransform} from '../sentence-transform.js';
import {createOpenWorld} from '../open-world-engine.js';

test('40 distinct error repairs rotate before repetition and accept only listed model variants',()=>{
 assert.equal(errorBank.length,40);
 assert.equal(new Set(errorBank.map(q=>q.prompt)).size,40);
 let history=[],first=[];
 for(let i=0;i<5;i++){
  const round=makeErrorRound(history,()=>0.4);
  assert.equal(round.length,8);
  assert.ok(round.every(q=>!history.includes(q.id)));
  for(const q of round){
   assert.ok(matchesTransform(q,q.answer));
   assert.ok(!matchesTransform(q,q.prompt),q.id);
   for(const v of q.alternatives)assert.ok(matchesTransform(q,v),q.id);
  }
  const ids=round.map(q=>q.id);
  if(!i)first=ids;
  history=ids.concat(history);
 }
 assert.deepEqual(new Set(makeErrorRound(history,()=>0.1).map(q=>q.id)),new Set(first));
 assert.ok(matchesTransform(errorBank[10],"She doesn't like the new jacket."));
});

test('Error Hunter real UI shows explanation only after checking, saves answered ID and accepts variant',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 const writes=[],q=errorBank[3],records=[{metadata:{kind:'world_game',question_ids:errorBank.filter(x=>x!==q).map(x=>x.id)}}];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>records,getWords:()=>[],db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
  ow.openPage('training');
  $('owGames').querySelector('[data-start-game=correct]').click();
  assert.equal($('owGames').querySelector('.ow-card h2').textContent,q.prompt);
  assert.ok(!$('owGames').textContent.includes(q.explanation));
  $('owGameInput').value=q.alternatives[0];
  $('owGameInput').dispatchEvent(new dom.window.Event('input'));
  $('owGameCheck').click();
  assert.match($('owGames').textContent,/Совпало/);
  assert.ok($('owGames').textContent.includes(q.explanation));
  $('owGameQuit').click();
  assert.match($('owGames').textContent,/1 из 8 ответов/);
  $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
  assert.equal(writes.length,1);
  assert.equal(writes[0].row.metadata.verified,false);
  assert.deepEqual(writes[0].row.metadata.question_ids,[q.id]);
  assert.equal(writes[0].row.metadata.partial,true);
 }finally{dom.window.close();}
});
