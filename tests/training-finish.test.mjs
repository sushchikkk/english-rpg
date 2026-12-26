import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createOpenWorld} from '../open-world-engine.js';
import {mixedGrammarBank} from '../mixed-grammar.js';
import {mixedLessonEvidence} from '../mastery-evidence.js';

function setup(){
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 let user={id:'a'},release;
 const writes=[];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>user,getLessons:()=>[],getRecords:()=>[],getWords:()=>[{word:'apple',translation:'яблоко'},{word:'pear',translation:'груша'},{word:'plum',translation:'слива'}],db:{from:table=>({insert:row=>new Promise(resolve=>{writes.push({table,row});release=resolve;})})},loadHub:async()=>{}});
 ow.openPage('training');
 const start=type=>$('owGames').querySelector('[data-start-game="'+type+'"]').click();
 const answer=ok=>{
  const prompt=$('owGames').querySelector('.ow-card h2').textContent;
  const q=mixedGrammarBank.find(q=>q.prompt===prompt);
  assert.ok(q);
  const choice=[...$('owGames').querySelectorAll('input[name=gameChoice]')].find(x=>(x.value===q.answer)===ok);
  choice.click();$('owGameCheck').click();return q;
 };
 const finish=async(error=null)=>{release({error});await new Promise(r=>setTimeout(r,0));};
 return {dom,$,ow,writes,start,answer,finish,switchUser:()=>{user={id:'b'};ow.reset();ow.openPage('training');}};
}
test('partial Mixed Challenge keeps checked answers, saves only actual attempts, and can retry errors',async()=>{
 const s=setup();try{
  s.start('mixed');
  const first=s.answer(true);s.$('owGameCheck').click();const second=s.answer(false);
  s.$('owGameQuit').click();
  assert.match(s.$('owGames').textContent,/1 \/ 2/);
  assert.match(s.$('owGames').textContent,/2 из 10 ответов/);
  assert.match(s.$('owRetryMixed').textContent,/без сохранения/);
  s.$('owGameSave').click();s.$('owGameSave').click();assert.equal(s.writes.length,1);
  assert.equal(s.$('owRetryMixed').disabled,true);
  await s.finish({message:'offline'});
  assert.match(s.$('owGameStatus').textContent,/offline/);
  s.$('owGameSave').click();await s.finish();
  assert.equal(s.$('owGameSave').disabled,true);
  const {table,row}=s.writes[1];
  assert.equal(table,'rpg_learning_records');
  assert.equal(row.metadata.score,1);assert.equal(row.metadata.total,2);assert.equal(row.metadata.planned_total,10);
  assert.equal(row.metadata.partial,true);assert.equal(row.metadata.verified,false);assert.deepEqual(row.metadata.question_ids,[first.id,second.id]);
  assert.equal(mixedLessonEvidence([{created_at:new Date().toISOString(),metadata:row.metadata}]).size,0);
  s.$('owRetryMixed').click();assert.equal(s.$('owGames').querySelector('.ow-card h2').textContent,second.prompt);
  s.answer(true);s.$('owGameCheck').click();assert.match(s.$('owGames').textContent,/1 \/ 1/);
  s.$('owGameSave').click();await s.finish();assert.equal(s.writes[2].row.metadata.round_mode,'retry');
 }finally{s.dom.window.close();}
});
test('unanswered exit does not save, and pending results cannot bleed across accounts',async()=>{
 const s=setup();try{
  s.start('mixed');s.$('owGameQuit').click();assert.ok(s.$('owGames').querySelector('[data-start-game=mixed]'));assert.equal(s.writes.length,0);
  s.start('mixed');s.answer(true);s.$('owGameQuit').click();s.$('owGameSave').click();
  s.switchUser();await s.finish();
  assert.ok(s.$('owGames').querySelector('[data-start-game=mixed]'));assert.equal(s.writes[0].row.user_id,'a');
 }finally{s.dom.window.close();}
});

test('matching can finish early after a found pair, with the actual number of pairs saved',async()=>{
 const s=setup();try{
  s.start('match');
  const h=s.$('owGames'),left=h.querySelector('[data-match-left="0"]');
  left.click();h.querySelector('[data-match-right="1"]').click();
  h.querySelector('[data-match-right="0"]').click();
  s.$('owGameQuit').click();
  assert.match(h.textContent,/0 \/ 1/);
  assert.match(h.textContent,/1 из 3 ответов/);
  s.$('owGameSave').click();await s.finish();
  assert.equal(s.writes[0].row.metadata.score,0);
  assert.equal(s.writes[0].row.metadata.total,1);
  assert.equal(s.writes[0].row.metadata.partial,true);
 }finally{s.dom.window.close();}
});
